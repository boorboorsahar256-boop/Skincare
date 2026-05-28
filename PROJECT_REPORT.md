# Glow & Grace — Skincare Online Shop
## Full Project Technical Report

**Course:** Web Development  
**Project type:** Full-stack e-commerce web application  
**Author:** [Your Name]  
**Date:** May 2026  

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Project Objectives & Course Requirements](#2-project-objectives--course-requirements)
3. [Technology Stack](#3-technology-stack)
4. [System Architecture](#4-system-architecture)
5. [Project File Structure](#5-project-file-structure)
6. [Database Design](#6-database-design)
7. [Backend (Python / Flask)](#7-backend-python--flask)
8. [Frontend (HTML / CSS / JavaScript)](#8-frontend-html--css--javascript)
9. [REST API Reference](#9-rest-api-reference)
10. [Authentication & Sessions](#10-authentication--sessions)
11. [User Flows (Step-by-Step)](#11-user-flows-step-by-step)
12. [Data Flow Examples](#12-data-flow-examples)
13. [Security Considerations](#13-security-considerations)
14. [Configuration & Running the Project](#14-configuration--running-the-project)
15. [Limitations & Future Improvements](#15-limitations--future-improvements)
16. [Conclusion](#16-conclusion)

---

## 1. Executive Summary

**Glow & Grace** is a skincare e-commerce website built as a web development course project. It allows users to browse skincare products, add items to a shopping cart, register an account, log in, and complete purchases. Order history is stored permanently in a MySQL database.

The application follows a **three-tier architecture**:

| Tier | Technology | Role |
|------|------------|------|
| Presentation | HTML, CSS, JavaScript | User interface in the browser |
| Application | Python (Flask) | REST API, business logic, sessions |
| Data | MySQL | Persistent storage for users, products, orders |

The Flask server serves both the API (`/api/...`) and the static frontend files from a single origin (`http://localhost:5000`), which simplifies development and avoids cross-origin cookie issues.

---

## 2. Project Objectives & Course Requirements

### 2.1 Learning objectives

- Build a complete web application from database to UI
- Connect a frontend to a backend via HTTP APIs
- Implement secure user registration and login with SQL
- Practice CRUD-style operations on relational data

### 2.2 Mapping to course requirements

| Course requirement | How this project satisfies it |
|------------------|-------------------------------|
| **Register and login with SQL database** | `users` table in MySQL; passwords hashed with Werkzeug; `POST /api/register`, `POST /api/login`; session stores `user_id` |
| **Backend exposing APIs** | Flask REST API under `/api` with JSON request/response bodies |
| **Frontend navigation** | Multi-page HTML site: home, product detail, cart, login, register, orders; JavaScript `fetch()` calls the API |

---

## 3. Technology Stack

### 3.1 Backend

| Component | Package / tool | Purpose |
|-----------|----------------|---------|
| Web framework | Flask 3.x | HTTP server, routing, sessions |
| ORM | Flask-SQLAlchemy | Map Python classes to MySQL tables |
| MySQL driver | PyMySQL | Connect SQLAlchemy to MySQL |
| Password hashing | Werkzeug (`generate_password_hash`, `check_password_hash`) | Never store plain-text passwords |
| Config | python-dotenv | Load secrets from `.env` |
| CORS | Flask-CORS | Allow credentialed requests (if needed) |

### 3.2 Database

- **MySQL** — relational database `skincare_shop`
- Schema defined in `database/schema.sql` (can be run manually or mirrored by SQLAlchemy models)

### 3.3 Frontend

- **HTML5** — structure and navigation between pages
- **CSS3** — modern pink-themed UI (Plus Jakarta Sans, glass header, card layout)
- **Vanilla JavaScript** — no framework; uses native `fetch()` API

### 3.4 Why these choices?

- **Flask** is lightweight and ideal for learning APIs without heavy framework overhead
- **MySQL** is widely used in courses and industry; supports foreign keys and transactions
- **Vanilla JS** demonstrates understanding of HTTP and DOM without hiding details behind React/Vue

---

## 4. System Architecture

### 4.1 High-level diagram

```mermaid
flowchart TB
    subgraph Browser["Browser (Client)"]
        HTML[HTML Pages]
        JS[JavaScript]
        CSS[CSS Styles]
    end

    subgraph Server["Flask Server (localhost:5000)"]
        Routes[Route Handlers]
        Session[Flask Session]
        ORM[SQLAlchemy ORM]
    end

    subgraph DB["MySQL"]
        Users[(users)]
        Products[(products)]
        Orders[(orders)]
        OrderItems[(order_items)]
    end

    HTML --> JS
    JS -->|fetch /api/* JSON| Routes
    Routes --> Session
    Routes --> ORM
    ORM --> Users
    ORM --> Products
    ORM --> Orders
    ORM --> OrderItems
    Routes -->|send_from_directory| HTML
```

### 4.2 Request lifecycle (example: add to cart)

1. User clicks **Add to cart** on `product.html`
2. `product.js` calls `POST /api/cart` with `{ product_id, quantity }`
3. Flask `orders.py` reads JSON body, validates product and stock
4. Cart dictionary is updated in **server-side session** (`session["cart"]`)
5. Flask returns JSON `{ message, cart }`
6. Browser shows success alert (no page reload required)

### 4.3 Single-server deployment model

Unlike setups where the frontend runs on port 3000 and API on port 5000, this project serves everything from **one Flask process**:

- `/` → `index.html`
- `/css/style.css` → static file
- `/api/products` → JSON API

Benefits: session cookies work automatically; no CORS configuration needed for normal use.

---

## 5. Project File Structure

```
Skincare/
├── backend/                    # Python application
│   ├── app.py                  # Flask app factory, blueprint registration, static serving
│   ├── config.py               # Loads .env, database URL, secret key
│   ├── models.py               # SQLAlchemy models: User, Product, Order, OrderItem
│   └── routes/
│       ├── auth.py             # Register, login, logout, /me
│       ├── products.py         # Product listing, detail, categories
│       └── orders.py           # Cart (session) + checkout + order history
│
├── frontend/                   # Client-side files
│   ├── index.html              # Shop homepage + product grid
│   ├── product.html            # Single product detail
│   ├── cart.html               # Shopping cart
│   ├── login.html              # Login form
│   ├── register.html           # Registration form
│   ├── orders.html             # Order history (logged-in users)
│   ├── css/
│   │   └── style.css           # All styling (pink modern theme)
│   └── js/
│       ├── api.js              # fetch wrapper, getCurrentUser, showAlert
│       ├── nav.js              # Header: show login vs user menu
│       ├── main.js             # Homepage: load products, filters
│       ├── product.js          # Product page logic
│       ├── cart.js             # Cart display, checkout
│       └── orders.js           # Order history list
│
├── database/
│   └── schema.sql              # CREATE DATABASE, tables, seed products
│
├── .env                        # Local secrets (not in git)
├── .env.example                # Template for .env
├── requirements.txt            # Python dependencies
├── README.md                   # Quick setup guide
└── PROJECT_REPORT.md           # This document
```

---

## 6. Database Design

### 6.1 Entity-Relationship diagram

```mermaid
erDiagram
    users ||--o{ orders : places
    orders ||--|{ order_items : contains
    products ||--o{ order_items : "referenced in"

    users {
        int id PK
        varchar email UK
        varchar password_hash
        varchar full_name
        timestamp created_at
    }

    products {
        int id PK
        varchar name
        text description
        decimal price
        varchar category
        varchar image_url
        int stock
        timestamp created_at
    }

    orders {
        int id PK
        int user_id FK
        decimal total
        varchar status
        timestamp created_at
    }

    order_items {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        decimal price
    }
```

### 6.2 Table descriptions

#### `users`
Stores registered customers. The password is **never** stored in plain text—only `password_hash`.

| Column | Type | Notes |
|--------|------|-------|
| `id` | INT, PK, AUTO_INCREMENT | Unique user identifier |
| `email` | VARCHAR(255), UNIQUE | Login identifier; normalized to lowercase in code |
| `password_hash` | VARCHAR(255) | Werkzeug hash (e.g. pbkdf2:sha256) |
| `full_name` | VARCHAR(100) | Display name |
| `created_at` | TIMESTAMP | Registration time |

#### `products`
Skincare catalog. Seeded with 8 sample items (cleanser, serum, moisturizer, etc.).

| Column | Type | Notes |
|--------|------|-------|
| `id` | INT, PK | Product ID used in URLs and cart |
| `name` | VARCHAR(200) | Product title |
| `description` | TEXT | Long description on detail page |
| `price` | DECIMAL(10,2) | Unit price in dollars |
| `category` | VARCHAR(50) | e.g. `cleanser`, `serum`, `sunscreen` |
| `image_url` | VARCHAR(500) | External image URL (Unsplash) |
| `stock` | INT | Inventory; decremented on checkout |

#### `orders`
One row per completed checkout. Linked to the user who placed it.

| Column | Type | Notes |
|--------|------|-------|
| `id` | INT, PK | Order number shown in UI |
| `user_id` | INT, FK → `users.id` | Owner of the order |
| `total` | DECIMAL(10,2) | Sum of all line items at checkout time |
| `status` | VARCHAR(50) | Set to `confirmed` after checkout |
| `created_at` | TIMESTAMP | When order was placed |

#### `order_items`
Line items for each order. **`price` is copied at checkout** so historical orders stay correct even if product prices change later.

| Column | Type | Notes |
|--------|------|-------|
| `order_id` | INT, FK → `orders.id` | Parent order |
| `product_id` | INT, FK → `products.id` | Which product was bought |
| `quantity` | INT | How many units |
| `price` | DECIMAL(10,2) | Unit price at time of purchase |

### 6.3 What is NOT stored in MySQL?

The **shopping cart** (before checkout) lives only in the **Flask session** (`session["cart"]`), not in a database table. Format:

```json
{
  "3": 2,
  "5": 1
}
```

Meaning: product ID `3` quantity `2`, product ID `5` quantity `1`.

---

## 7. Backend (Python / Flask)

### 7.1 Application entry point — `app.py`

**Responsibilities:**

1. Create the Flask application via `create_app()`
2. Load configuration from `Config` class
3. Initialize SQLAlchemy with `db.init_app(app)`
4. Register three blueprints (modular route groups)
5. Serve frontend HTML/CSS/JS from the `frontend/` folder

**Blueprint registration:**

| Blueprint | URL prefix | File |
|-----------|------------|------|
| `auth_bp` | `/api` | `routes/auth.py` |
| `products_bp` | `/api/products` | `routes/products.py` |
| `orders_bp` | `/api` | `routes/orders.py` |

**Static file routing:** The catch-all route `@app.route("/<path:path>")` serves files like `/css/style.css` or `/login.html`. If a path does not match a file, it falls back to `index.html` (useful for simple navigation).

### 7.2 Configuration — `config.py`

| Setting | Source | Purpose |
|---------|--------|---------|
| `SECRET_KEY` | `.env` | Signs session cookies; must be secret in production |
| `SQLALCHEMY_DATABASE_URI` | `.env` | MySQL connection string |
| `SESSION_COOKIE_HTTPONLY` | `True` | JavaScript cannot read session cookie (XSS mitigation) |
| `SESSION_COOKIE_SAMESITE` | `Lax` | Reduces CSRF risk for cross-site requests |

Example connection string:

```
mysql+pymysql://root:password@localhost/skincare_shop
```

### 7.3 Data models — `models.py`

SQLAlchemy maps each class to a MySQL table.

**User model — key methods:**

```python
def set_password(self, password: str):
    self.password_hash = generate_password_hash(password)

def check_password(self, password: str) -> bool:
    return check_password_hash(self.password_hash, password)
```

**`to_dict()` methods:** Convert database rows to JSON-safe dictionaries for API responses. Password hash is **never** included in `User.to_dict()`.

**Relationships:**

- `User.orders` → all orders for a user
- `Order.items` → all line items for an order
- `OrderItem.product` → join to get product name in order history

### 7.4 Authentication routes — `routes/auth.py`

| Endpoint | Logic summary |
|----------|----------------|
| `POST /api/register` | Validate input → check duplicate email → hash password → INSERT user → set `session["user_id"]` |
| `POST /api/login` | Find user by email → `check_password` → set session |
| `POST /api/logout` | Remove `user_id` from session |
| `GET /api/me` | Return current user JSON or 401 |

**`login_required` decorator:** Wraps functions that need a logged-in user (checkout, order history). If `session["user_id"]` is missing or invalid, returns HTTP 401.

### 7.5 Product routes — `routes/products.py`

| Endpoint | Logic summary |
|----------|----------------|
| `GET /api/products` | Optional `?category=` and `?search=` query params; SQL `LIKE` for search |
| `GET /api/products/<id>` | Single product or 404 |
| `GET /api/products/categories` | `SELECT DISTINCT category` for filter UI |

Search uses `Product.name.like(f"%{search}%")` — parameterized by SQLAlchemy (safe from SQL injection).

### 7.6 Order & cart routes — `routes/orders.py`

| Endpoint | Auth required? | Logic summary |
|----------|----------------|---------------|
| `GET /api/cart` | No | Build cart display from session + product table |
| `POST /api/cart` | No | Add/increment quantity; check stock |
| `PUT /api/cart/<id>` | No | Update quantity or remove if 0 |
| `DELETE /api/cart/<id>` | No | Remove line from session cart |
| `POST /api/checkout` | **Yes** | Create order + order_items; reduce stock; clear cart |
| `GET /api/history` | **Yes** | List user's orders newest first |

**Checkout algorithm (important):**

1. Read `session["cart"]`
2. For each product ID, verify product exists and `stock >= quantity`
3. Calculate `order_total`
4. `INSERT` into `orders` with `status='confirmed'`
5. `flush()` to get `order.id`
6. For each item: `INSERT` into `order_items` with current `product.price`
7. Decrease `product.stock` by quantity sold
8. `commit()` transaction
9. Clear `session["cart"]`

If any step fails before commit, SQLAlchemy can roll back the transaction (when using proper session handling).

---

## 8. Frontend (HTML / CSS / JavaScript)

### 8.1 Page overview

| Page | File | JavaScript | Main purpose |
|------|------|------------|--------------|
| Shop home | `index.html` | `main.js`, `nav.js` | Product grid, search, category filters |
| Product detail | `product.html` | `product.js` | View one product, add to cart |
| Cart | `cart.html` | `cart.js` | Review items, update qty, checkout |
| Login | `login.html` | inline script | Submit credentials |
| Register | `register.html` | inline script | Create account |
| Orders | `orders.html` | `orders.js` | Past orders (login required) |

### 8.2 Shared JavaScript — `api.js`

**`api(path, options)`** — Central HTTP client:

- Prefixes all paths with `/api`
- Sets `Content-Type: application/json`
- **`credentials: "include"`** — Sends session cookie with every request (required for login/cart)

**`getCurrentUser()`** — Calls `GET /api/me`; returns user object or `null` if not logged in (does not throw on 401).

**`formatPrice(price)`** — Formats numbers as `$18.99`.

**`showAlert(container, message, type)`** — Displays error/success messages in the UI.

### 8.3 Navigation — `nav.js`

On every page load:

1. Calls `getCurrentUser()`
2. If logged in: hide "Login / Sign Up", show user name + Logout
3. If logged out: show auth links
4. Logout button → `POST /api/logout` → redirect to home

### 8.4 Homepage — `main.js`

1. `loadCategories()` → `GET /api/products/categories` → fills dropdown and pill buttons
2. `loadProducts()` → `GET /api/products?category=&search=` → builds product cards in DOM
3. Search input debounced 300ms before re-fetching
4. Each card links to `/product.html?id={id}`

### 8.5 Product page — `product.js`

1. Reads `?id=` from URL query string
2. `GET /api/products/{id}`
3. Renders image, name, price, description, stock
4. **Add to cart** → `POST /api/cart` with `{ product_id, quantity }`

### 8.6 Cart page — `cart.js`

1. `GET /api/cart` → renders table with images, prices, quantity inputs
2. Quantity change → `PUT /api/cart/{id}`
3. Remove → `DELETE /api/cart/{id}`
4. Checkout button (only if logged in) → `POST /api/checkout` → redirect to orders

Guests can use the cart but must log in to checkout.

### 8.7 CSS design — `style.css`

Modern pink e-commerce theme:

- CSS variables for colors, shadows, radii
- **Plus Jakarta Sans** font
- Glass-effect sticky header (`backdrop-filter`)
- Gradient logo and primary buttons
- Product cards with hover zoom on images
- Responsive grid (`auto-fill, minmax(280px, 1fr)`)

---

## 9. REST API Reference

All API responses are **JSON**. Errors return `{ "error": "message" }` with an appropriate HTTP status code.

### 9.1 Authentication

#### `POST /api/register`

**Request body:**
```json
{
  "email": "user@example.com",
  "password": "secret12",
  "full_name": "Jane Doe"
}
```

**Success (201):**
```json
{
  "message": "Registration successful",
  "user": { "id": 1, "email": "user@example.com", "full_name": "Jane Doe" }
}
```

**Errors:** 400 (validation), 409 (email exists)

---

#### `POST /api/login`

**Request body:**
```json
{
  "email": "user@example.com",
  "password": "secret12"
}
```

**Success (200):**
```json
{
  "message": "Login successful",
  "user": { "id": 1, "email": "user@example.com", "full_name": "Jane Doe" }
}
```

**Error (401):** Invalid email or password

---

#### `POST /api/logout`

**Success (200):**
```json
{ "message": "Logged out successfully" }
```

---

#### `GET /api/me`

**Success (200):** `{ "user": { ... } }`  
**Error (401):** Not authenticated

---

### 9.2 Products

#### `GET /api/products`

**Query parameters (optional):**

| Param | Example | Effect |
|-------|---------|--------|
| `category` | `serum` | Filter by category |
| `search` | `vitamin` | Name contains search term |

**Success (200):**
```json
{
  "products": [
    {
      "id": 1,
      "name": "Gentle Hydrating Cleanser",
      "description": "...",
      "price": 18.99,
      "category": "cleanser",
      "image_url": "https://...",
      "stock": 50
    }
  ]
}
```

---

#### `GET /api/products/:id`

**Success (200):** `{ "product": { ... } }`  
**Error (404):** Product not found

---

#### `GET /api/products/categories`

**Success (200):**
```json
{ "categories": ["cleanser", "eye-care", "mask", "moisturizer", "serum", "sunscreen", "toner"] }
```

---

### 9.3 Cart & orders

#### `GET /api/cart`

**Success (200):**
```json
{
  "items": [
    {
      "product_id": 1,
      "name": "Gentle Hydrating Cleanser",
      "price": 18.99,
      "image_url": "https://...",
      "quantity": 2,
      "subtotal": 37.98
    }
  ],
  "total": 37.98
}
```

---

#### `POST /api/cart`

**Request body:**
```json
{ "product_id": 1, "quantity": 2 }
```

---

#### `PUT /api/cart/:product_id`

**Request body:**
```json
{ "quantity": 3 }
```

(Set `quantity` to `0` to remove item.)

---

#### `DELETE /api/cart/:product_id`

Removes product from session cart.

---

#### `POST /api/checkout` (login required)

**Success (201):**
```json
{
  "message": "Order placed successfully",
  "order": {
    "id": 5,
    "user_id": 1,
    "total": 55.48,
    "status": "confirmed",
    "created_at": "2026-05-25T12:00:00",
    "items": [ ... ]
  }
}
```

**Errors:** 401 (not logged in), 400 (empty cart, insufficient stock)

---

#### `GET /api/history` (login required)

**Success (200):**
```json
{
  "orders": [
    {
      "id": 5,
      "total": 55.48,
      "status": "confirmed",
      "created_at": "...",
      "items": [
        { "product_name": "Gentle Hydrating Cleanser", "quantity": 2, "price": 18.99 }
      ]
    }
  ]
}
```

---

## 10. Authentication & Sessions

### 10.1 How login works

1. User submits email + password on `login.html`
2. Frontend sends `POST /api/login` with JSON body
3. Server finds user in MySQL, verifies password hash
4. Server sets `session["user_id"] = user.id`
5. Flask sends **Set-Cookie** header (signed session cookie)
6. Browser stores cookie; all future `fetch(..., { credentials: "include" })` send it automatically

### 10.2 Session vs database

| Data | Stored in |
|------|-----------|
| User account, password hash | MySQL `users` |
| Who is logged in (current visit) | Flask session cookie |
| Shopping cart (before checkout) | Flask session `cart` |
| Completed orders | MySQL `orders` + `order_items` |

### 10.3 Password security

- Minimum 6 characters (enforced in `register`)
- Hashed with Werkzeug before `INSERT`
- Login compares using `check_password_hash` — timing-safe comparison inside Werkzeug
- API never returns `password_hash` to the client

---

## 11. User Flows (Step-by-Step)

### 11.1 Registration flow

```
User opens /register.html
    → Fills full name, email, password
    → JavaScript: POST /api/register
    → Server: INSERT into users, hash password
    → Server: session["user_id"] = new id
    → Redirect to homepage
    → nav.js shows user name in header
```

### 11.2 Browse and search flow

```
User opens /
    → main.js: GET /api/products/categories
    → main.js: GET /api/products
    → Renders product cards
User types in search box (300ms debounce)
    → GET /api/products?search=...
User clicks category pill
    → GET /api/products?category=serum
User clicks "View details"
    → Navigates to /product.html?id=2
```

### 11.3 Purchase flow

```
User on product.html → sets quantity → Add to cart
    → POST /api/cart { product_id, quantity }
    → session["cart"] updated

User opens /cart.html
    → GET /api/cart → sees line items

If not logged in:
    → Checkout shows "Please login"
    → User goes to login.html → POST /api/login

User clicks Checkout
    → POST /api/checkout
    → Server: INSERT order, order_items, reduce stock, clear cart
    → Redirect to /orders.html
    → GET /api/history → shows new order
```

---

## 12. Data Flow Examples

### 12.1 Sequence: Login

```mermaid
sequenceDiagram
    participant U as User Browser
    participant F as Flask API
    participant D as MySQL

    U->>F: POST /api/login {email, password}
    F->>D: SELECT * FROM users WHERE email=?
    D-->>F: user row (password_hash)
    F->>F: check_password_hash()
    F->>F: session[user_id] = id
    F-->>U: 200 JSON + Set-Cookie
    U->>F: GET /api/me (with cookie)
    F-->>U: 200 { user: {...} }
```

### 12.2 Sequence: Checkout

```mermaid
sequenceDiagram
    participant U as Browser
    participant F as Flask
    participant D as MySQL

    U->>F: POST /api/checkout (cookie)
    F->>F: login_required → get user
    F->>F: read session[cart]
    loop Each cart item
        F->>D: SELECT product, check stock
    end
    F->>D: INSERT orders
    F->>D: INSERT order_items (multiple)
    F->>D: UPDATE products SET stock=stock-qty
    F->>D: COMMIT
    F->>F: clear session[cart]
    F-->>U: 201 { order: {...} }
```

---

## 13. Security Considerations

### 13.1 What the project does well

| Practice | Implementation |
|----------|----------------|
| Password hashing | Werkzeug `generate_password_hash` |
| SQL injection prevention | SQLAlchemy ORM (parameterized queries) |
| Session cookie flags | `HttpOnly`, `SameSite=Lax` |
| Auth on sensitive routes | `@login_required` on checkout and history |
| Generic login error | "Invalid email or password" (no user enumeration by message) |

### 13.2 Limitations (acceptable for a course project)

| Topic | Current state | Production improvement |
|-------|---------------|------------------------|
| HTTPS | Not enforced | Deploy behind HTTPS only |
| CSRF | No CSRF tokens on POST | Use Flask-WTF or SameSite=Strict + tokens |
| Rate limiting | None | Limit login attempts |
| Input sanitization | Basic validation | Stricter email regex, max lengths |
| Session storage | Server-side signed cookie | Redis/database sessions for scale |
| Payment | No real payment gateway | Integrate Stripe/PayPal |
| Admin panel | None | Separate admin role for product CRUD |

---

## 14. Configuration & Running the Project

### 14.1 Prerequisites

- Python 3.10+
- MySQL Server (or XAMPP/WAMP)
- Web browser

### 14.2 Setup steps

1. **Create database:**
   ```bash
   mysql -u root -p < database/schema.sql
   ```

2. **Configure environment** — copy `.env.example` to `.env`:
   ```
   SECRET_KEY=your-random-secret
   DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost/skincare_shop
   ```

3. **Install Python packages:**
   ```bash
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   ```

4. **Run server:**
   ```bash
   cd backend
   python app.py
   ```

5. **Open:** http://localhost:5000

### 14.3 Troubleshooting

| Problem | Possible cause | Solution |
|---------|----------------|----------|
| `Can't connect to MySQL` | Wrong password in `.env` | Fix `DATABASE_URL` |
| Products empty | Schema not run | Run `schema.sql` |
| Login doesn't persist | Missing `credentials: "include"` | Already set in `api.js` |
| 401 on checkout | Not logged in | Login first |
| Port in use | Another app on 5000 | Change port in `app.py` |

---

## 15. Limitations & Future Improvements

### 15.1 Current limitations

- Cart is lost if session expires or user switches browser (not tied to account until checkout)
- No product images uploaded locally (uses external URLs)
- No admin interface to add/edit products
- No payment processing
- No email confirmation on registration
- No password reset

### 15.2 Possible extensions

1. **Persistent cart** — `cart_items` table linked to `user_id`
2. **Admin dashboard** — CRUD products, view all orders
3. **Product reviews** — `reviews` table with ratings
4. **Wishlist** — save products for later
5. **Image upload** — store files in `static/uploads/`
6. **Pagination** — `GET /api/products?page=1&limit=12`
7. **JWT auth** — alternative to sessions for mobile apps

---

## 16. Conclusion

The **Glow & Grace** skincare shop is a complete full-stack web application that demonstrates:

- **Frontend skills:** multi-page HTML site, responsive CSS, asynchronous JavaScript with `fetch`
- **Backend skills:** REST API design, Flask blueprints, session management, ORM
- **Database skills:** normalized schema, foreign keys, seed data, transactional checkout

The architecture separates concerns clearly: the browser handles presentation, Flask handles logic and HTTP, and MySQL handles durable data. Authentication connects all three layers through hashed passwords in the database and session cookies for the browsing experience.

This report documents every major component so you can explain the project in a presentation, exam, or code review with confidence.

---

## Appendix A — Quick reference: all API endpoints

| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| POST | `/api/register` | No | Create account |
| POST | `/api/login` | No | Sign in |
| POST | `/api/logout` | No | Sign out |
| GET | `/api/me` | Cookie | Current user |
| GET | `/api/products` | No | List products |
| GET | `/api/products/:id` | No | One product |
| GET | `/api/products/categories` | No | Category list |
| GET | `/api/cart` | No | View cart |
| POST | `/api/cart` | No | Add to cart |
| PUT | `/api/cart/:id` | No | Update quantity |
| DELETE | `/api/cart/:id` | No | Remove item |
| POST | `/api/checkout` | Yes | Place order |
| GET | `/api/history` | Yes | Order history |

---

## Appendix B — Sample categories and products

| Category | Example product |
|----------|-----------------|
| cleanser | Gentle Hydrating Cleanser |
| serum | Vitamin C Brightening Serum |
| moisturizer | Hyaluronic Acid Moisturizer |
| sunscreen | SPF 50 Daily Sunscreen |
| toner | Niacinamide Pore Refining Toner |
| mask | Soothing Aloe Face Mask |
| eye-care | Eye Cream with Caffeine |

---

*End of report*
