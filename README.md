# HelmetSIEM

HelmetSIEM est une petite plateforme de supervision composee de trois briques:

- un `backend` Node.js/Express qui expose l'API, gere l'authentification, stocke les mesures et declenche les alertes
- un `frontend` React/Vite pour visualiser les machines, les alertes et les metriques
- un `agent-python` qui envoie regulierement les metriques systeme au backend

## Demarrage rapide avec Docker

Prerequis:

- Docker
- Docker Compose

Lancer tout le projet:

```bash
docker compose up --build
```

Services exposes:

- frontend: `http://localhost:3000`
- backend API: `http://localhost:5000`
- verification backend: `http://localhost:5000/health`
- MySQL: `localhost:3306`

Compte par defaut:

- utilisateur: `admin`
- mot de passe: `admin123`

Arreter les conteneurs:

```bash
docker compose down
```

Supprimer aussi les donnees MySQL:

```bash
docker compose down -v
```

## Demarrage manuel sans Docker

### 1. Base de donnees

Demarrer un serveur MySQL puis creer une base `monitoring`.

Variables backend attendues:

- `DB_HOST`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `JWT_SECRET`
- `JWT_EXPIRE`
- `PORT`

Le backend applique automatiquement le schema contenu dans [backend/database/db.sql](/home/pikachu/Documents/SECURITE/HelmetSIEM/backend/database/db.sql:1) au demarrage.

### 2. Backend

```bash
cd backend
npm install
npm start
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 3000
```

### 4. Agent Python

```bash
cd agent-python
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
SERVER_URL=http://localhost:5000/api/agent/metrics MACHINE_ID=1 python agent.py
```

## Structure utile

```text
HelmetSIEM/
├── agent-python/
│   ├── agent.py
│   ├── Dockerfile
│   └── requirements.txt
├── backend/
│   ├── api/
│   ├── alerts/
│   ├── checks/
│   ├── database/
│   ├── middleware/
│   ├── utils/
│   ├── Dockerfile
│   └── index.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── Dockerfile
└── docker-compose.yml
```

## Notes de fonctionnement

- Le backend attend que MySQL soit disponible avant de demarrer.
- Le schema SQL cree un compte admin par defaut et une machine `agent-local` avec l'identifiant `1` pour l'agent Python Docker.
- L'agent envoie CPU, RAM et disque toutes les 30 secondes.
- Le scheduler backend continue de verifier les machines configurees en base.

## Verification rapide

Apres demarrage:

1. Ouvrir `http://localhost:3000`
2. Se connecter avec `admin / admin123`
3. Verifier que la machine `agent-local` remonte des metriques
4. Consulter les alertes et les graphiques dans le dashboard
