# AGENTS.md

## Cursor Cloud specific instructions

### Architecture
Glow & Grace is a Flask-based skincare e-commerce app with a MySQL database and vanilla HTML/CSS/JS frontend (no build step). Flask serves both the API (`/api/*`) and static frontend files on port 5000.

### Prerequisites (system-level, already installed by update script)
- **MySQL 8.x** — the update script installs it and starts the server
- **Python 3.12+** — pre-installed on the VM
- **pip packages** — installed by the update script from `requirements.txt`

### Starting MySQL
MySQL may not auto-start in the Cloud Agent VM. Start it manually:
```bash
sudo mkdir -p /var/run/mysqld && sudo chown mysql:mysql /var/run/mysqld
sudo mysqld --user=mysql --datadir=/var/lib/mysql --socket=/var/run/mysqld/mysqld.sock --pid-file=/var/run/mysqld/mysqld.pid &
sleep 3
sudo mysqladmin -u root --socket=/var/run/mysqld/mysqld.sock ping
```

### Database setup (one-time after fresh install)
```bash
sudo mysql --socket=/var/run/mysqld/mysqld.sock -u root < database/schema.sql
python3 backend/seed_admin.py
```
Admin credentials: `admin@glowgrace.com` / `admin123`

### Running the dev server
```bash
cd /workspace && python3 backend/app.py
```
Access the app at `http://localhost:5000`. Flask runs in debug mode with hot reload.

### Environment variables
Copy `.env.example` to `.env` at the repo root. The default `DATABASE_URL` uses the MySQL root user with no password via the local Unix socket: `mysql+pymysql://root:@localhost/skincare_shop`.

### Lint / Tests
This project has no automated test suite or linter configuration. Syntax checking can be done with `python3 -m py_compile <file>`.

### Gotchas
- `python` is not on PATH — always use `python3`.
- The MySQL dpkg post-install may fail in containerized VMs; the workaround is to start `mysqld` manually (see above).
- The `.env` file is gitignored; each agent session must ensure it exists.
- Flask serves the frontend from `/workspace/frontend/` as static files; there is no separate frontend dev server.
