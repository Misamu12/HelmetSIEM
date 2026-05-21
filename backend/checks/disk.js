const { executeSSHCommand } = require('./ssh');

async function checkDisk(machine) {
    try {
        const command = `df -BG / | tail -1 | awk '{print $2, $3, $4}' | sed 's/G//g'`;
        const output = await executeSSHCommand(machine.ip, machine.ssh_username, machine.ssh_password, command);
        
        if (!output) return null;
        
        const [total, used, free] = output.split(' ').map(Number);
        
        return {
            total: total,
            used: used,
            free: free,
            usagePercent: (used / total) * 100
        };
    } catch (error) {
        console.error(`Erreur disque sur ${machine.hostname}:`, error.message);
        return null;
    }
}

module.exports = { checkDisk };