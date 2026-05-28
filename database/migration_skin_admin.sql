-- Run if you already have the old database:
-- mysql -u root -p skincare_shop < database/migration_skin_admin.sql

USE skincare_shop;

ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'customer';
ALTER TABLE users ADD COLUMN skin_type VARCHAR(30) DEFAULT NULL;

ALTER TABLE products ADD COLUMN skin_types VARCHAR(120) NOT NULL DEFAULT 'all';

UPDATE products SET skin_types = 'all' WHERE skin_types IS NULL OR skin_types = '';

UPDATE products SET skin_types = 'all' WHERE name LIKE '%Cleanser%' OR name LIKE '%Sunscreen%' OR name LIKE '%Eye Cream%';
UPDATE products SET skin_types = 'oily,combination,normal' WHERE name LIKE '%Vitamin C%' OR name LIKE '%Retinol%';
UPDATE products SET skin_types = 'dry,sensitive,normal' WHERE name LIKE '%Hyaluronic%' OR name LIKE '%Aloe%';
UPDATE products SET skin_types = 'oily,combination' WHERE name LIKE '%Toner%';

-- If columns already exist, ignore duplicate column errors and run seed_admin.py only.
