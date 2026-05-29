# AGENTS.md

## Cursor Cloud specific instructions

### Project overview

Glow & Grace is a full-stack skincare e-commerce app (Flask + MySQL + vanilla JS). A single Flask process on port 5000 serves both the REST API (`/api/*`) and static frontend files from `frontend/`.

### Services

| Service | Command | Port |
|---------|---------|------|
| Flask dev server | `cd backend && python3 app.py` | 5000 |
| MySQL | `sudo service mysql start` | 3306 |

### Running the app

1. Start MySQL: `sudo service mysql start`
2. Start Flask: `cd /workspace/backend && python3 app.py`
3. Open http://localhost:5000

### Key caveats

- MySQL must be running before starting Flask; the app will crash on startup if it cannot connect.
- The `.env` file at the project root configures `SECRET_KEY` and `DATABASE_URL`. Copy `.env.example` if missing. The default `DATABASE_URL` is `mysql+pymysql://root:rootpass@localhost/skincare_shop`.
- Python packages install to `~/.local` (user install). Ensure `~/.local/bin` is on `PATH` for the `flask` CLI.
- The database schema is in `database/schema.sql`. Run `sudo mysql -u root -prootpass < database/schema.sql` to initialize. The schema uses `CREATE ... IF NOT EXISTS` so it is idempotent.
- Seed admin user with `cd backend && python3 seed_admin.py` (creates `admin@glowgrace.com` / `admin123`).
- There is no build step for the frontend; it is vanilla HTML/CSS/JS served directly by Flask.
- There are no automated tests or lint configuration in this repository.
