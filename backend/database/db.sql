-- Utilisateurs pour l'authentification
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertion admin par défaut (mot de passe: admin123)
INSERT INTO users (username, password, role)
SELECT 'admin', 'scrypt$4da06a14be04d9a24dc7bb106c53d9c9$053583945a8b62a43544391ffcfb60d08faa28233943b66a505bd39dedb9d538bcaa618ad6193184f355d78b5082c12f6ef766ae5424f37c1d675db4c3f42571', 'admin'
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE username = 'admin'
);

-- Machines à superviser
CREATE TABLE IF NOT EXISTS machines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hostname VARCHAR(100) NOT NULL,
    ip VARCHAR(45) NOT NULL,
    os VARCHAR(50),
    ssh_username VARCHAR(50),
    ssh_password VARCHAR(255),
    use_agent BOOLEAN DEFAULT FALSE,
    status ENUM('up', 'down', 'warning') DEFAULT 'up',
    last_check TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO machines (id, hostname, ip, os, use_agent, status)
SELECT 1, 'agent-local', 'agent-python', 'Docker Agent', TRUE, 'up'
WHERE NOT EXISTS (
    SELECT 1 FROM machines WHERE id = 1
);

-- Métriques système
CREATE TABLE IF NOT EXISTS metrics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    machine_id INT,
    cpu_usage FLOAT,
    ram_total BIGINT,
    ram_used BIGINT,
    ram_free BIGINT,
    disk_total BIGINT,
    disk_used BIGINT,
    disk_free BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE CASCADE,
    INDEX idx_machine_time (machine_id, created_at)
);

-- Alertes
CREATE TABLE IF NOT EXISTS alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    machine_id INT,
    type VARCHAR(50),
    severity ENUM('info', 'warning', 'critical') DEFAULT 'warning',
    message TEXT,
    resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE CASCADE
);

-- Logs des vérifications
CREATE TABLE IF NOT EXISTS check_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    machine_id INT,
    check_type VARCHAR(50),
    success BOOLEAN,
    response_time INT,
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
