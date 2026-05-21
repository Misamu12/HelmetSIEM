const cron = require('node-cron');
const db = require('../database/db');
const { checkCPU } = require('../checks/cpu');
const { checkRAM } = require('../checks/ram');
const { checkDisk } = require('../checks/disk');
const { checkWeb } = require('../checks/web');
const { checkSSHPort } = require('../checks/ssh');
const { checkAndCreateAlert, resolveAlert } = require('../alerts/alertManager');

let io = null;

function setIO(socketIO) {
    io = socketIO;
}

async function checkMachine(machine) {
    console.log(`🔍 Vérification de ${machine.hostname} (${machine.ip})`);
    
    let metrics = {
        machine_id: machine.id,
        cpu_usage: null,
        ram_total: null,
        ram_used: null,
        ram_free: null,
        disk_total: null,
        disk_used: null,
        disk_free: null
    };
    
    // Vérification SSH
    const sshStatus = await checkSSHPort(machine.ip);
    
    if (!sshStatus && machine.use_agent === false) {
        await db.execute('UPDATE machines SET status = ? WHERE id = ?', ['down', machine.id]);
        await checkAndCreateAlert(machine.id, 'service', 100, { 
            hostname: machine.hostname,
            metricType: 'ssh'
        });
        return;
    }
    
    // Collecte des métriques
    if (sshStatus && !machine.use_agent) {
        const cpu = await checkCPU(machine);
        if (cpu !== null) {
            metrics.cpu_usage = cpu;
            await checkAndCreateAlert(machine.id, 'cpu', cpu, { hostname: machine.hostname });
        }
        
        const ram = await checkRAM(machine);
        if (ram !== null) {
            metrics.ram_total = ram.total;
            metrics.ram_used = ram.used;
            metrics.ram_free = ram.free;
            await checkAndCreateAlert(machine.id, 'ram', ram.usagePercent, { hostname: machine.hostname });
        }
        
        const disk = await checkDisk(machine);
        if (disk !== null) {
            metrics.disk_total = disk.total;
            metrics.disk_used = disk.used;
            metrics.disk_free = disk.free;
            await checkAndCreateAlert(machine.id, 'disk', disk.usagePercent, { hostname: machine.hostname });
        }
        
        // Mise à jour du statut
        let status = 'up';
        if ((cpu && cpu > 90) || (ram && ram.usagePercent > 90) || (disk && disk.usagePercent > 95)) {
            status = 'warning';
        }
        await db.execute('UPDATE machines SET status = ?, last_check = NOW() WHERE id = ?', [status, machine.id]);
        
        // Insertion des métriques
        const [result] = await db.execute(
            `INSERT INTO metrics (machine_id, cpu_usage, ram_total, ram_used, ram_free, disk_total, disk_used, disk_free) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [metrics.machine_id, metrics.cpu_usage, metrics.ram_total, metrics.ram_used, 
             metrics.ram_free, metrics.disk_total, metrics.disk_used, metrics.disk_free]
        );
        
        // Envoi temps réel via Socket.IO
        if (io) {
            io.emit('new_metrics', {
                machine_id: machine.id,
                hostname: machine.hostname,
                metrics: metrics,
                timestamp: new Date()
            });
        }
    }
}

async function startScheduler() {
    console.log('Scheduler démarré - Vérification toutes les 30 secondes');
    
    cron.schedule('*/30 * * * * *', async () => {
        console.log('Cycle de vérification...');
        
        const [machines] = await db.execute('SELECT * FROM machines');
        
        for (const machine of machines) {
            await checkMachine(machine);
        }
    });
}

module.exports = { startScheduler, setIO };