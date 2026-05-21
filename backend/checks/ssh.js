const { Client } = require('ssh2');

async function executeSSHCommand(host, username, password, command) {
    return new Promise((resolve, reject) => {
        const conn = new Client();
        let output = '';

        conn.on('ready', () => {
            conn.exec(command, (err, stream) => {
                if (err) {
                    conn.end();
                    reject(err);
                    return;
                }

                stream.on('close', () => {
                    conn.end();
                    resolve(output.trim());
                });

                stream.on('data', (data) => {
                    output += data.toString();
                });

                stream.stderr.on('data', (data) => {
                    console.error('SSH STDERR:', data.toString());
                });
            });
        });

        conn.on('error', (err) => {
            reject(err);
        });

        conn.connect({
            host: host,
            username: username,
            password: password,
            readyTimeout: 5000
        });
    });
}

async function checkSSHPort(ip) {
    return new Promise((resolve) => {
        const { Client } = require('ssh2');
        const conn = new Client();
        
        conn.on('ready', () => {
            conn.end();
            resolve(true);
        });
        
        conn.on('error', () => {
            resolve(false);
        });
        
        conn.connect({
            host: ip,
            username: 'test',
            readyTimeout: 3000
        });
    });
}

module.exports = { executeSSHCommand, checkSSHPort };