const { executeSSHCommand } = require('./ssh');

async function checkCPU(machine) {
    try {
        const command = `top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1`;
        let output = await executeSSHCommand(machine.ip, machine.ssh_username, machine.ssh_password, command);
        
        if (!output) {
            const command2 = `grep 'cpu ' /proc/stat | awk '{usage=($2+$4)*100/($2+$4+$5)} END {print usage}'`;
            output = await executeSSHCommand(machine.ip, machine.ssh_username, machine.ssh_password, command2);
        }
        
        const cpuUsage = parseFloat(output);
        return isNaN(cpuUsage) ? 0 : cpuUsage;
    } catch (error) {
        console.error(`Erreur CPU sur ${machine.hostname}:`, error.message);
        return null;
    }
}

module.exports = { checkCPU };