# Skincare Shop

Simple e-commerce project for a web programming course.

## Features

**Customer:** register, login, browse products, search/filter by category, add to cart, checkout, view order history.

**Admin:** login, add/edit/delete products, view all orders, update order status.

## Setup

1. Create the database:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

2. Configure `.env` in the project root (optional):
   ```
   DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost/skincare_shop
   SECRET_KEY=your-secret-key
   ```

3. Install and run:
   ```bash
   cd backend
   pip install -r requirements.txt
   python seed_admin.py
   python app.py
   ```

4. Open http://localhost:5000

**Admin login:** `admin@glowgrace.com` / `admin123`

## API (core endpoints)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/register` | Customer register |
| POST | `/api/login` | Customer login |
| GET | `/api/products?search=&category=` | List products |
| POST | `/api/cart` | Add to cart |
| POST | `/api/checkout` | Place order (login required) |
| GET | `/api/history` | Own orders (login required) |
| POST | `/api/admin/login` | Admin login |
| POST/PUT/DELETE | `/api/admin/products` | Manage products |
| GET | `/api/admin/orders` | All orders |
| PUT | `/api/admin/orders/:id/status` | Update order status |
