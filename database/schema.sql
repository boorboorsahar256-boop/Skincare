-- Skincare Shop Database Schema
-- Run: mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS skincare_shop;
USE skincare_shop;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer',
    skin_type VARCHAR(30) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(50) NOT NULL,
    skin_types VARCHAR(120) NOT NULL DEFAULT 'all',
    image_url VARCHAR(500),
    stock INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- After import, run: python backend/seed_admin.py  (creates admin@glowgrace.com / admin123)

-- Sample products with skin type tags (comma-separated)
INSERT INTO products (name, description, price, category, skin_types, image_url, stock) VALUES
('Gentle Hydrating Cleanser', 'A mild, non-stripping cleanser for all skin types.', 18.99, 'cleanser', 'all', 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400', 50),
('Vitamin C Brightening Serum', '15% vitamin C to brighten dull skin and fade dark spots.', 32.50, 'serum', 'oily,combination,normal', 'https://images.unsplash.com/photo-1620916564558-4d5d4d8c8e0e?w=400', 40),
('Hyaluronic Acid Moisturizer', 'Deep hydration for dry and sensitive skin.', 24.99, 'moisturizer', 'dry,sensitive,normal', 'https://images.unsplash.com/photo-1611932068124-29958a4c4e0e?w=400', 60),
('SPF 50 Daily Sunscreen', 'Broad-spectrum protection. Non-greasy, no white cast.', 22.00, 'sunscreen', 'all', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400', 45),
('Retinol Night Treatment', '0.3% retinol for fine lines. Avoid if very sensitive.', 38.00, 'serum', 'oily,combination,normal', 'https://images.unsplash.com/photo-1570194065650-d99fb4b38a0e?w=400', 30),
('Niacinamide Pore Refining Toner', '5% niacinamide to minimize pores and control oil.', 16.50, 'toner', 'oily,combination', 'https://images.unsplash.com/photo-1608248543801-ba43f51c1b0e?w=400', 55),
('Soothing Aloe Face Mask', 'Calms irritated, dry and sensitive skin.', 14.99, 'mask', 'dry,sensitive,normal', 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=400', 35),
('Eye Cream with Caffeine', 'Depuffs and brightens under-eye area.', 28.00, 'eye-care', 'all', 'https://images.unsplash.com/photo-1612817288484-6f9160061a0e?w=400', 25);
