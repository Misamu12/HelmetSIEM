const fs = require('fs');
const path = require('path');
const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const db = require('./database/db');
const routes = require('./api/routes');
const { startScheduler, setIO } = require('./scheduler');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.CORS_ORIGIN || '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE']
    }
});

app.use(cors({
    origin: process.env.CORS_ORIGIN || '*'
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});

app.use('/api', routes);

app.use((error, _req, res, _next) => {
    console.error('Erreur API:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
});

setIO(io);

async function waitForDatabase(maxAttempts = 20) {
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
            await db.execute('SELECT 1');
            return;
        } catch (error) {
            console.error(`Connexion MySQL impossible (tentative ${attempt}/${maxAttempts})`);
            await new Promise((resolve) => setTimeout(resolve, 3000));
        }
    }

    throw new Error('Impossible de se connecter a MySQL');
}

async function ensureSchema() {
    const schemaPath = path.join(__dirname, 'database', 'db.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    const statements = schema
        .split(/;\s*\n/)
        .map((statement) => statement.trim())
        .filter(Boolean);

    for (const statement of statements) {
        await db.query(statement);
    }
}

async function bootstrap() {
    await waitForDatabase();
    await ensureSchema();
    await startScheduler();

    const port = Number(process.env.PORT || 5000);
    server.listen(port, '0.0.0.0', () => {
        console.log(`Backend demarre sur le port ${port}`);
    });
}

bootstrap().catch((error) => {
    console.error('Echec du demarrage:', error);
    process.exit(1);
});
