# AGENTS.md

## Cursor Cloud specific instructions

### Architecture

Glow & Grace is a Flask + MySQL skincare e-commerce app. A single Flask process (`backend/app.py`) on port 5000 serves both the REST API (`/api/*`) and the static frontend (`frontend/`).

### Starting services

1. **MySQL** must be running before the Flask app starts:
   ```
   sudo mkdir -p /var/run/mysqld && sudo chown mysql:mysql /var/run/mysqld
   sudo mysqld --user=mysql --datadir=/var/lib/mysql --socket=/var/run/mysqld/mysqld.sock --pid-file=/var/run/mysqld/mysqld.pid &
   sleep 3
   ```
2. **Database setup** (only needed on first run or after schema changes):
   ```
   sudo mysql -u root -prootpass < database/schema.sql
   python3 backend/seed_admin.py
   ```
3. **Flask app**: `python3 backend/app.py` (runs on `localhost:5000` with debug/hot-reload).

### Configuration

- Copy `.env.example` to `.env` and set `DATABASE_URL=mysql+pymysql://root:rootpass@localhost/skincare_shop`.
- The MySQL root password is set to `rootpass` via `ALTER USER` during initial setup.

### Key caveats

- MySQL in this container environment requires manual startup (`sudo mysqld ...`) because `systemctl` is unavailable. The `--user=mysql` flag and `/var/run/mysqld` directory must exist beforehand.
- There are no automated tests, linter configs, or CI pipelines in this repo. Validation is done via manual API/UI testing.
- The admin dashboard is at `/admin/dashboard.html` (login: `admin@glowgrace.com` / `admin123` after running `seed_admin.py`).
- Flask hot-reload works in debug mode, but if you add new Python dependencies to `requirements.txt`, you must `pip install -r requirements.txt` and restart the Flask process.

### Useful API endpoints for testing

- `POST /api/register` — register a user
- `POST /api/login` — login (sets session cookie)
- `GET /api/products` — list all products
- `POST /api/cart` — add item to cart
- `POST /api/checkout` — place an order (requires login)
- `GET /api/history` — view order history (requires login)
