-- Skincare Shop — Loreal
--
-- MySQL Workbench: select ALL lines, then Execute (⚡) or Ctrl+Shift+Enter.
-- Command line: mysql -u root -p < database/schema.sql
-- Then: cd backend && python init_db.py

DROP DATABASE IF EXISTS skincare_shop;
CREATE DATABASE skincare_shop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE skincare_shop;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name     VARCHAR(100) NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'customer',
    skin_type     VARCHAR(30)  NULL,
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE products (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(200)   NOT NULL,
    description TEXT           NULL,
    price       DECIMAL(10, 2) NOT NULL,
    category    VARCHAR(50)    NOT NULL,
    skin_types  VARCHAR(120)   NOT NULL DEFAULT 'all',
    image_url   VARCHAR(500)   NULL,
    stock       INT            NOT NULL DEFAULT 0,
    created_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE orders (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT            NOT NULL,
    total      DECIMAL(10, 2) NOT NULL,
    status     VARCHAR(50)    NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE order_items (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    order_id   INT            NOT NULL,
    product_id INT            NOT NULL,
    quantity   INT            NOT NULL,
    price      DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_order_items_order
        FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
    CONSTRAINT fk_order_items_product
        FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Loreal product catalog
INSERT INTO products (name, description, price, category, skin_types, image_url, stock) VALUES
(
    'Loreal Toleriane Hydrating Gentle Cleanser',
    'Soap-free cream cleanser from the Toleriane line. Removes makeup and impurities while respecting sensitive skin.',
    16.99, 'cleanser', 'dry,sensitive,normal',
    '/pictures/mop.jpg', 50
),
(
    'Loreal Effaclar Purifying Foaming Gel',
    'Oil-free gel cleanser with zinc pidolate. Deep-cleans pores and reduces excess sebum for acne-prone skin.',
    15.99, 'cleanser', 'oily,combination',
    '/pictures/fa.jpg', 45
),
(
    'Loreal Hyalu B5 Pure Hyaluronic Acid Serum',
    'Concentrated hyaluronic acid + vitamin B5 serum. Replumps and repairs dehydrated, stressed skin.',
    34.99, 'serum', 'dry,sensitive,normal',
    '/pictures/se.jpg', 40
),
(
    'Loreal Toleriane Double Repair Face Moisturizer',
    'Daily moisturizer with prebiotic thermal water, ceramide-3, and niacinamide. Restores the skin barrier.',
    21.99, 'moisturizer', 'dry,sensitive,normal',
    '/pictures/mo.jpg', 55
),
(
    'Loreal Anthelios Melt-In Milk SPF 60',
    'Broad-spectrum UVA/UVB sunscreen with Cell-Ox Shield. Fast-absorbing, non-greasy daily protection.',
    29.99, 'sunscreen', 'all',
    '/pictures/su.jpg', 60
),
(
    'Loreal Effaclar Duo Dual Action Acne Treatment',
    'Micronized benzoyl peroxide + lipo-hydroxy acid treatment. Clears blemishes and helps prevent new breakouts.',
    32.99, 'treatment', 'oily,combination',
    '/pictures/d.jpg', 35
);

SELECT table_name FROM information_schema.tables
WHERE table_schema = 'skincare_shop' ORDER BY table_name;
