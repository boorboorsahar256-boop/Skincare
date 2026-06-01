# Skincare Shop — Project Report

## 1. Summary

**Skincare Shop** is a web-based e-commerce application built for a web programming course. It simulates an online store that sells **Loreal** skincare products (cleansers, serums, moisturizers, sunscreen, and treatments). The site separates two types of users: **customers**, who browse and buy products, and **administrators**, who manage the catalog and orders.

The application uses a **Flask** backend (Python) with a **MySQL** database, and a **HTML/CSS/JavaScript** frontend served by the same server. Customer sessions and shopping carts are stored on the server; product data and orders are stored in the database. Product images are loaded from the project `pictures/` folder or from image URLs stored per product.

**Main goals of the website:**

- Let customers **register**, **log in**, and maintain a **skin type** preference so they can see suitable products.
- Let customers **search and filter** products, **add items to a cart**, **place orders**, and **view their order history**.
- Let administrators **log in** on a separate admin area, **manage products** (add, edit, delete), **view all customer orders**, and **update order status** (e.g. pending → shipped).

The home page acts as a simple **portal**: one side enters the public shop, the other enters the admin login. The customer shop does not show an Admin link in the navigation bar; staff reach the admin area from the home page or by opening `/admin/login.html` directly.

**Technology overview:**

| Layer | Technology |
|--------|------------|
| Frontend | HTML, CSS, JavaScript (no framework) |
| Backend | Flask, Flask-SQLAlchemy, Flask-CORS |
| Database | MySQL (`skincare_shop`) |
| Auth | Server-side sessions (cookies) |

---

## 2. Panels and Functionalities

The interface is organized into **two main panels**: the **Customer Panel** (public shop) and the **Admin Panel** (staff only). A **Home Panel** links the two.

---

### 2.1 Home Panel

**Page:** `index.html` (`http://localhost:5000/`)

**Purpose:** Entry point that directs users to either the shop or the admin area.

| Sub-area | Description | Functionality |
|----------|-------------|---------------|
| **Shop entry** | Left portal section (“Skincare Shop”) | Opens the customer shop (`shop.html`). Users can register, browse Loreal products, use the cart, and view orders. |
| **Admin entry** | Right portal section (“Admin”) | Opens the admin login page (`admin/login.html`). Used only by staff to manage products and orders. |

There is no shared navigation bar on this page; it is a single split-screen choice.

---

### 2.2 Customer Panel

The customer panel is the public-facing store. All pages share a header with the **Skincare Shop** logo and links to **Cart**, **Orders**, and **Login / Register** (or the logged-in user name and **Logout**).

---

#### 2.2.1 Shop (Products)

**Page:** `shop.html`

**Purpose:** Main catalog where customers discover and buy products.

| Feature | Functionality |
|---------|---------------|
| **Skin type selector** | Buttons for oily, dry, combination, sensitive, normal, or “All types”. Filters products so only items tagged for that skin type (or `all`) are shown. Logged-in users can save their choice to their profile. |
| **Search** | Text search by product name (live search as the user types). |
| **Category filter** | Dropdown to filter by category (e.g. cleanser, serum, moisturizer). |
| **Product grid** | Shows image, name, category, skin-type tags, price, **View** (detail page), and **Add to cart**. |
| **Navigation** | Links to Cart, Orders, Login/Register or user menu. |

**Backend:** `GET /api/products` (with optional `search`, `category`, `skin_type`), `GET /api/products/categories`, `POST /api/cart`.

---

#### 2.2.2 Product Detail

**Page:** `product.html` (opened with `?id=<product_id>`)

**Purpose:** Full information for one product before adding to cart.

| Feature | Functionality |
|---------|---------------|
| **Product display** | Large image, name, category, skin types, description, price, stock level. |
| **Quantity** | User selects quantity (limited by stock). |
| **Add to cart** | Adds the selected quantity to the session cart. |
| **View cart** | Link to the cart page. |

**Backend:** `GET /api/products/<id>`, `POST /api/cart`.

---

#### 2.2.3 Register

**Page:** `register.html`

**Purpose:** Create a new customer account.

| Field / action | Functionality |
|----------------|---------------|
| Full name, email, password | Required; password minimum 6 characters. |
| Skin type | Required selection (oily, dry, combination, sensitive, normal). |
| Submit | Creates account, logs the user in, redirects to the shop. |

**Backend:** `POST /api/register`.

---

#### 2.2.4 Login

**Page:** `login.html`

**Purpose:** Sign in existing customers (not administrators).

| Feature | Functionality |
|---------|---------------|
| Email and password | Validates credentials. |
| Success | Redirects to the shop; session used for checkout and order history. |
| Admin accounts | Rejected here with a message to use the admin login page. |

**Backend:** `POST /api/login`.

---

#### 2.2.5 Cart

**Page:** `cart.html`

**Purpose:** Review items before checkout.

| Feature | Functionality |
|---------|---------------|
| **Cart table** | Lists product image, name, unit price, quantity, subtotal. |
| **Update quantity** | Change quantity per line (validates stock). |
| **Remove** | Remove a line item. |
| **Total** | Shows order total. |
| **Checkout** | Available only when logged in; places the order and clears the cart. |
| **Guest users** | Can view cart but are prompted to log in to checkout. |

**Backend:** `GET /api/cart`, `PUT /api/cart/<product_id>`, `DELETE /api/cart/<product_id>`, `POST /api/checkout` (requires login).

---

#### 2.2.6 Orders (Order History)

**Page:** `orders.html`

**Purpose:** Let customers see their past purchases.

| Feature | Functionality |
|---------|---------------|
| **Not logged in** | Message and link to login. |
| **Order list** | Each order shows ID, date, status, line items, and total. |
| **Empty state** | Message if the user has no orders yet. |

**Backend:** `GET /api/history` (requires login).

---

### 2.3 Admin Panel

The admin panel is restricted to users with the `admin` role. Access starts at **Admin Login**; after authentication, the **Admin Dashboard** provides tabbed sub-panels.

---

#### 2.3.1 Admin Login

**Page:** `admin/login.html`

**Purpose:** Authenticate staff only.

| Feature | Functionality |
|---------|---------------|
| Email and password | Default demo account: `admin@glowgrace.com` / `admin123` (created via `python seed_admin.py`). |
| Success | Redirects to the admin dashboard. |
| Failure | Shows an error (e.g. invalid credentials or missing admin user after database reset). |

**Backend:** `POST /api/admin/login`.

---

#### 2.3.2 Admin Dashboard

**Page:** `admin/dashboard.html`

**Purpose:** Central place to manage products and orders.

**Top bar:** Shop name, logged-in admin name, **Logout**, link to view the public shop.

The dashboard uses **tabs** (sub-panels). Only one tab is visible at a time.

---

##### Sub-panel: Products

**Tab:** Products (default)

| Feature | Functionality |
|---------|---------------|
| **Product table** | Lists ID, name, category, skin types, price, stock. |
| **Edit** | Opens the Edit Product sub-panel with the product’s current data. |
| **Delete** | Removes the product from the database (with confirmation). |

**Backend:** `GET /api/admin/products`, `DELETE /api/admin/products/<id>`.

---

##### Sub-panel: Orders

**Tab:** Orders

| Feature | Functionality |
|---------|---------------|
| **Order cards** | Shows order ID, customer name and email, line items, total. |
| **Status dropdown** | Change status: pending, confirmed, shipped, delivered, or cancelled. Updates immediately in the database. |

**Backend:** `GET /api/admin/orders`, `PUT /api/admin/orders/<id>/status`.

---

##### Sub-panel: Add Product

**Tab:** Add product

| Field | Functionality |
|-------|---------------|
| Name, price, category | Required. |
| Skin types | Comma-separated values or `all` (e.g. `oily,dry,all`). |
| Stock, image URL, description | Optional except where required by validation. |
| **Create** | Saves a new product and refreshes the product list. |

**Backend:** `POST /api/admin/products`.

**Image URL examples:** `/pictures/mop.jpg` for local files, or a full `https://...` link.

---

##### Sub-panel: Edit Product

**Opened from:** Products tab → **Edit** (not a top-level tab button)

| Feature | Functionality |
|---------|---------------|
| **Pre-filled form** | Same fields as Add Product, populated with existing data. |
| **Save changes** | Updates the product and returns to the Products tab. |
| **Cancel** | Returns to the Products tab without saving. |

**Backend:** `PUT /api/admin/products/<id>`.

---

## 3. Data Model (Brief)

The database supports the panels above with four main tables:

| Table | Role |
|-------|------|
| **users** | Customers and admins (email, password hash, name, role, skin type). |
| **products** | Catalog items (name, price, category, skin types, image URL, stock, description). |
| **orders** | Customer orders (user, total, status, date). |
| **order_items** | Lines per order (product, quantity, price at purchase). |

The **shopping cart** is stored in the server **session** (not in MySQL) until checkout creates an order and reduces product stock.

---

## 4. Typical User Flows

**Customer buying a product**

1. Home → Enter shop  
2. (Optional) Register or login  
3. Select skin type and browse / search products  
4. Add to cart from shop or product page  
5. Cart → Checkout (login required)  
6. Orders → View confirmation and history  

**Admin managing the store**

1. Home → Admin login  
2. Products → Edit / delete / add products  
3. Orders → Update order statuses  
4. Logout when finished  

---

## 5. Conclusion

Skincare Shop is a full-stack demo store focused on skincare retail with **skin-type-aware browsing**, **session-based cart and auth**, and a **separate admin workspace** for catalog and order management. The structure—home portal, customer pages, and admin tabs—keeps customer and staff workflows clear and matches the requirements of a course web programming project.
