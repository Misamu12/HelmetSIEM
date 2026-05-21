const express = require('express');
const db = require('../database/db');
const { authenticateToken, isAdmin } = require('../middleware/auth');
const { getActiveAlerts } = require('../alerts/alertManager');
const { hashPassword, verifyPassword, signToken } = require('../utils/auth');
const router = express.Router();

// ============ AUTHENTIFICATION ============
router.post('/auth/login', async (req, res) => {
    const { username, password } = req.body;
    
    try {
        const [users] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);
        
        if (users.length === 0) {
            return res.status(401).json({ error: 'Identifiants incorrects' });
        }
        
        const user = users[0];
        const validPassword = await verifyPassword(password, user.password);
        
        if (!validPassword) {
            return res.status(401).json({ error: 'Identifiants incorrects' });
        }
        
        const token = signToken(
            { id: user.id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE }
        );
        
        res.json({ 
            token, 
            user: { id: user.id, username: user.username, role: user.role } 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/auth/register', authenticateToken, isAdmin, async (req, res) => {
    const { username, password, role } = req.body;
    
    try {
        const hashedPassword = await hashPassword(password);
        const [result] = await db.execute(
            'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
            [username, hashedPassword, role || 'user']
        );
        res.json({ id: result.insertId, username, role });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============ MACHINES ============
router.get('/machines', authenticateToken, async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT m.*, 
             (SELECT cpu_usage FROM metrics WHERE machine_id = m.id ORDER BY created_at DESC LIMIT 1) as last_cpu,
             (SELECT created_at FROM metrics WHERE machine_id = m.id ORDER BY created_at DESC LIMIT 1) as last_update
             FROM machines m`
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/machines', authenticateToken, isAdmin, async (req, res) => {
    const { hostname, ip, os, ssh_username, ssh_password, use_agent } = req.body;
    
    try {
        const [result] = await db.execute(
            'INSERT INTO machines (hostname, ip, os, ssh_username, ssh_password, use_agent) VALUES (?, ?, ?, ?, ?, ?)',
            [hostname, ip, os, ssh_username, ssh_password, use_agent || false]
        );
        res.json({ id: result.insertId, hostname, ip });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/machines/:id', authenticateToken, isAdmin, async (req, res) => {
    const { hostname, ip, os, ssh_username, ssh_password, use_agent } = req.body;
    
    try {
        await db.execute(
            'UPDATE machines SET hostname = ?, ip = ?, os = ?, ssh_username = ?, ssh_password = ?, use_agent = ? WHERE id = ?',
            [hostname, ip, os, ssh_username, ssh_password, use_agent, req.params.id]
        );
        res.json({ message: 'Machine mise à jour' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/machines/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        await db.execute('DELETE FROM machines WHERE id = ?', [req.params.id]);
        res.json({ message: 'Machine supprimée' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============ MÉTRIQUES ============
router.get('/metrics/:machineId', authenticateToken, async (req, res) => {
    const { machineId } = req.params;
    const { limit = 50 } = req.query;
    
    try {
        const [rows] = await db.execute(
            `SELECT * FROM metrics WHERE machine_id = ? ORDER BY created_at DESC LIMIT ?`,
            [machineId, parseInt(limit)]
        );
        res.json(rows.reverse());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/metrics/:machineId/latest', authenticateToken, async (req, res) => {
    const { machineId } = req.params;
    
    try {
        const [rows] = await db.execute(
            `SELECT * FROM metrics WHERE machine_id = ? ORDER BY created_at DESC LIMIT 1`,
            [machineId]
        );
        res.json(rows[0] || null);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============ ALERTES ============
router.get('/alerts', authenticateToken, async (req, res) => {
    const { active = 'false' } = req.query;
    
    try {
        let query;
        if (active === 'true') {
            const alerts = await getActiveAlerts();
            return res.json(alerts);
        }
        
        const [rows] = await db.execute(
            `SELECT a.*, m.hostname, m.ip 
             FROM alerts a 
             JOIN machines m ON a.machine_id = m.id 
             ORDER BY a.created_at DESC 
             LIMIT 100`
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/alerts/:id/resolve', authenticateToken, async (req, res) => {
    try {
        await db.execute(
            'UPDATE alerts SET resolved = TRUE, resolved_at = NOW() WHERE id = ?',
            [req.params.id]
        );
        res.json({ message: 'Alerte résolue' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============ STATISTIQUES ============
router.get('/stats', authenticateToken, async (req, res) => {
    try {
        const [machineStats] = await db.execute(
            `SELECT status, COUNT(*) as count FROM machines GROUP BY status`
        );
        
        const [alertStats] = await db.execute(
            `SELECT severity, COUNT(*) as count FROM alerts WHERE resolved = FALSE GROUP BY severity`
        );
        
        const [avgMetrics] = await db.execute(
            `SELECT 
                AVG(cpu_usage) as avg_cpu,
                AVG(ram_used / ram_total * 100) as avg_ram,
                AVG(disk_used / disk_total * 100) as avg_disk
             FROM metrics 
             WHERE created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)`
        );
        
        res.json({
            machines: machineStats,
            activeAlerts: alertStats,
            averages: avgMetrics[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============ AGENT ENDPOINT ============
router.post('/agent/metrics', async (req, res) => {
    const { machine_id, metrics } = req.body;
    
    try {
        await db.execute(
            `INSERT INTO metrics (machine_id, cpu_usage, ram_total, ram_used, ram_free, disk_total, disk_used, disk_free) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [machine_id, metrics.cpu, metrics.ram_total, metrics.ram_used, 
             metrics.ram_free, metrics.disk_total, metrics.disk_used, metrics.disk_free]
        );
        
        await db.execute('UPDATE machines SET last_check = NOW(), status = ? WHERE id = ?', ['up', machine_id]);
        
        res.json({ status: 'ok' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
