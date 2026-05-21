const { executeSSHCommand } = require('./ssh');

async function checkRAM(machine) {
    try {
        const command = `free -m | grep Mem | awk '{print $2, $3, $4}'`;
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
        console.error(`Erreur RAM sur ${machine.hostname}:`, error.message);
        return null;
    }
}

module.exports = { checkRAM };