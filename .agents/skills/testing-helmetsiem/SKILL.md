---
name: testing-helmetsiem
description: Run and test the HelmetSIEM SIEM stack (Node backend, Vite/React frontend, Python agent, MySQL) end-to-end. Use when verifying deployment, login, or dashboard/metrics changes.
---

# Testing HelmetSIEM

HelmetSIEM is a monorepo of 3 apps: `backend` (Node/Express + socket.io), `frontend` (Vite/React), `agent-python` (psutil metrics sender). It needs MySQL.

## Run the full stack locally

```bash
docker compose up --build -d
```

This builds all 3 service Dockerfiles and starts MySQL (the `mysql` service lives in `docker-compose.yml`). Wait for `monitoring-mysql` to be healthy. Services:
- frontend: http://localhost:3000
- backend API: http://localhost:5000 (health: `/health`)
- MySQL: localhost:3306

The backend auto-applies `backend/database/db.sql` on boot (creates `admin` user + `agent-local` machine id=1). Check progress with `docker logs monitoring-backend`. The agent logs `Métriques envoyées - CPU: ...` once it posts.

## Default login
`admin` / `admin123` (shown on the login page). After login you land on "Centre de supervision".

## Golden-path test
1. Open http://localhost:3000, log in with admin/admin123 → dashboard loads, `agent-local` shows `Opérationnel` and a live `CPU observé` value. This proves backend↔MySQL↔agent↔frontend all work.
2. The dashboard tiles + machine card show live agent CPU; this is the reliable place to confirm live data.

## Config wiring (VITE_API_URL)
The frontend API base URL comes from `import.meta.env.VITE_API_URL` (fallback `http://localhost:5000`) in `frontend/src/config.ts`. To prove it is actually read (not hardcoded), run the dev server with a distinct value and inspect the Vite-transformed module:
```bash
cd frontend && VITE_API_URL=http://distinct-backend.example:9999 npx vite --port 3100 &
curl -s http://localhost:3100/src/config.ts   # should contain 9999
```
Note: with the default compose, the fallback equals the configured value (both localhost:5000), so a plain local login does NOT distinguish working vs hardcoded — use the distinct-value check above.

## Known issues / gotchas
- **Detailed metrics charts may be empty** ("Aucune donnée disponible"). As of this writing this is a PRE-EXISTING backend bug: `GET /api/metrics/:machineId?limit=N` in `backend/api/routes.js` binds `LIMIT ?` through `db.execute()` (prepared statement), which MySQL 8 rejects with `Incorrect arguments to mysqld_stmt_execute`. Likely fix: use `db.query` for that statement or inline a sanitized integer limit. Live dashboard CPU still works regardless. Verify whether it's still broken before reporting.
- `backend/node_modules` is committed to the repo (incl. native `cpu-features`). Per-service `.dockerignore` excludes it from Docker builds so containers do a clean `npm install`.
- On Railway: 3 separate services, each with Root Directory = `backend`/`frontend`/`agent-python`; each has a `railway.json` forcing the Dockerfile builder. Add a MySQL plugin and wire `DB_*`, `VITE_API_URL`, `SERVER_URL` env vars.

## Useful checks (shell)
```bash
curl -s http://localhost:5000/health
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login -H 'Content-Type: application/json' -d '{"username":"admin","password":"admin123"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['token'])")
curl -s http://localhost:5000/api/machines -H "Authorization: Bearer $TOKEN"
curl -s http://localhost:5000/api/metrics/1/latest -H "Authorization: Bearer $TOKEN"   # works
curl -s 'http://localhost:5000/api/metrics/1?limit=30' -H "Authorization: Bearer $TOKEN"  # currently errors (see above)
```

## Devin Secrets Needed
None for local testing (default admin/admin123 + local MySQL with dev password `root`). Railway deployment requires the user's Railway account.
