const db = require('../database/db');

const thresholds = {
    cpu: { warning: 70, critical: 90 },
    ram: { warning: 75, critical: 90 },
    disk: { warning: 80, critical: 95 }
};

async function checkAndCreateAlert(machineId, metricType, value, metadata = {}) {
    const threshold = thresholds[metricType];
    if (!threshold) return null;
    
    let severity = null;
    let message = '';
    
    if (value >= threshold.critical) {
        severity = 'critical';
        message = `${metricType.toUpperCase()} critique: ${value.toFixed(1)}% sur ${metadata.hostname || 'machine'}`;
    } else if (value >= threshold.warning) {
        severity = 'warning';
        message = `${metricType.toUpperCase()} élevé: ${value.toFixed(1)}% sur ${metadata.hostname || 'machine'}`;
    }
    
    if (severity) {
        // Vérifier si une alerte similaire existe déjà non résolue
        const [existing] = await db.execute(
            'SELECT id FROM alerts WHERE machine_id = ? AND type = ? AND resolved = FALSE',
            [machineId, metricType]
        );
        
        if (existing.length === 0) {
            const [result] = await db.execute(
                'INSERT INTO alerts (machine_id, type, severity, message) VALUES (?, ?, ?, ?)',
                [machineId, metricType, severity, message]
            );
            console.log(`🚨 ALERTE ${severity.toUpperCase()}: ${message}`);
            return result;
        }
    }
    
    return null;
}

async function resolveAlert(machineId, type) {
    const [result] = await db.execute(
        'UPDATE alerts SET resolved = TRUE, resolved_at = NOW() WHERE machine_id = ? AND type = ? AND resolved = FALSE',
        [machineId, type]
    );
    return result;
}

async function getActiveAlerts() {
    const [rows] = await db.execute(
        `SELECT a.*, m.hostname, m.ip 
         FROM alerts a 
         JOIN machines m ON a.machine_id = m.id 
         WHERE a.resolved = FALSE 
         ORDER BY a.created_at DESC`
    );
    return rows;
}

module.exports = { checkAndCreateAlert, resolveAlert, getActiveAlerts };