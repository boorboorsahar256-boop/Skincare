# Glow & Grace — Skincare Online Shop

A full-stack skincare e-commerce website built for a web development course project.

📄 **Full technical report:** [PROJECT_REPORT.md](PROJECT_REPORT.md) — architecture, database, API, auth, user flows, and security (for presentations and coursework).

**Stack:** Python (Flask) · MySQL · HTML · CSS · JavaScript

## Features

- User registration and login (passwords hashed, stored in MySQL)
- REST API backend in Python
- Product catalog with category filter and search
- Shopping cart (session-based)
- Checkout and order history (requires login)

## Project structure

```
Skincare/
├── backend/          # Flask API
├── frontend/         # HTML, CSS, JavaScript
├── database/         # MySQL schema + seed data
├── requirements.txt
└── README.md
```

## Setup

### 1. MySQL database

Install MySQL (or use XAMPP/WAMP), then run:

```bash
mysql -u root -p < database/schema.sql
```

This creates the `skincare_shop` database, tables, and sample products.

### 2. Python environment

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

pip install -r ../requirements.txt
```

### 3. Environment variables

Copy `.env.example` to `.env` in the project root and set your MySQL password:

```
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost/skincare_shop
SECRET_KEY=your-random-secret-key
```

### 4. Run the app

From the `backend` folder:

```bash
python app.py
```

Open **http://localhost:5000** in your browser.

**First page:** Choose **Shop** (customer) or **Admin** (staff).

### Admin setup

```bash
python backend/seed_admin.py
```

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@glowgrace.com` | `admin123` |

Admin panel: http://localhost:5000/admin/login.html

### Skin type filtering

Customers pick a skin type on the shop page (oily, dry, combination, sensitive, normal). Products are tagged in the database and filtered via `?skin_type=` API parameter.

### Database upgrade (existing installs)

If you already ran the old schema:

```bash
mysql -u root -p skincare_shop < database/migration_skin_admin.sql
python backend/seed_admin.py
```

## API endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/register` | Create account |
| POST | `/api/login` | Sign in |
| POST | `/api/logout` | Sign out |
| GET | `/api/me` | Current user |
| GET | `/api/products` | List products (`?category=&search=`) |
| GET | `/api/products/:id` | Product detail |
| GET | `/api/cart` | View cart |
| POST | `/api/cart` | Add to cart |
| PUT | `/api/cart/:id` | Update quantity |
| DELETE | `/api/cart/:id` | Remove item |
| POST | `/api/checkout` | Place order (login required) |
| GET | `/api/history` | Order history (login required) |

## Course requirements checklist

- [x] Register and login with SQL database
- [x] Backend APIs in Python (Flask)
- [x] Frontend navigation in HTML, CSS, JavaScript
