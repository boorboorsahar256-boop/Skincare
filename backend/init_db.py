"""Create tables, migrate columns, seed data. Run: python init_db.py"""
import os
import sys

from sqlalchemy import inspect, text

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import app
from models import Product, User, db

BRAND = "Loreal"

SAMPLE_PRODUCTS = [
    (
        "Loreal Toleriane Hydrating Gentle Cleanser",
        "Soap-free cream cleanser from the Toleriane line. Removes makeup and impurities while respecting sensitive skin.",
        16.99, "cleanser", "dry,sensitive,normal",
        "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400", 50,
    ),
    (
        "Loreal Effaclar Purifying Foaming Gel",
        "Oil-free gel cleanser with zinc pidolate. Deep-cleans pores and reduces excess sebum for acne-prone skin.",
        15.99, "cleanser", "oily,combination",
        "https://images.unsplash.com/photo-1608248543801-ba43f51c1b0e?w=400", 45,
    ),
    (
        "Loreal Hyalu B5 Pure Hyaluronic Acid Serum",
        "Concentrated hyaluronic acid + vitamin B5 serum. Replumps and repairs dehydrated, stressed skin.",
        34.99, "serum", "dry,sensitive,normal",
        "https://images.unsplash.com/photo-1620916564558-4d5d4d8c8e0e?w=400", 40,
    ),
    (
        "Loreal Toleriane Double Repair Face Moisturizer",
        "Daily moisturizer with prebiotic thermal water, ceramide-3, and niacinamide. Restores the skin barrier.",
        21.99, "moisturizer", "dry,sensitive,normal",
        "https://images.unsplash.com/photo-1611932068124-29958a4c4e0e?w=400", 55,
    ),
    (
        "Loreal Anthelios Melt-In Milk SPF 60",
        "Broad-spectrum UVA/UVB sunscreen with Cell-Ox Shield. Fast-absorbing, non-greasy daily protection.",
        29.99, "sunscreen", "all",
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400", 60,
    ),
    (
        "Loreal Effaclar Duo Dual Action Acne Treatment",
        "Micronized benzoyl peroxide + lipo-hydroxy acid treatment. Clears blemishes and helps prevent new breakouts.",
        32.99, "treatment", "oily,combination",
        "https://images.unsplash.com/photo-1570194065650-d99fb4b38a0e?w=400", 35,
    ),
]

PRODUCT_SKIN_DEFAULTS = {row[0]: row[4] for row in SAMPLE_PRODUCTS}


def _migrate_columns():
    inspector = inspect(db.engine)
    if "users" in inspector.get_table_names():
        user_cols = {c["name"] for c in inspector.get_columns("users")}
        if "skin_type" not in user_cols:
            db.session.execute(text("ALTER TABLE users ADD COLUMN skin_type VARCHAR(30) NULL"))
            print("Added users.skin_type column.")

    if "products" in inspector.get_table_names():
        product_cols = {c["name"] for c in inspector.get_columns("products")}
        if "skin_types" not in product_cols:
            db.session.execute(
                text(
                    "ALTER TABLE products ADD COLUMN skin_types VARCHAR(120) NOT NULL DEFAULT 'all'"
                )
            )
            print("Added products.skin_types column.")
        db.session.commit()

        for product in Product.query.all():
            if not product.skin_types or product.skin_types == "all":
                default = PRODUCT_SKIN_DEFAULTS.get(product.name, "all")
                if default != "all" or product.skin_types is None:
                    product.skin_types = default
        db.session.commit()


def _seed_lrp_products():
    for row in SAMPLE_PRODUCTS:
        name, desc, price, category, skin_types, image_url, stock = row
        db.session.add(
            Product(
                name=name,
                description=desc,
                price=price,
                category=category,
                skin_types=skin_types,
                image_url=image_url,
                stock=stock,
            )
        )
    db.session.commit()
    print(f"Loaded {len(SAMPLE_PRODUCTS)} {BRAND} products.")


def _needs_lrp_catalog():
    count = Product.query.count()
    if count == 0:
        return True
    return Product.query.filter(Product.name.like(f"{BRAND}%")).count() == 0


def init_db():
    with app.app_context():
        db.create_all()
        _migrate_columns()
        print("Tables ready.")

        if _needs_lrp_catalog():
            if Product.query.count() > 0:
                Product.query.delete()
                db.session.commit()
                print("Replaced old products with Loreal catalog.")
            _seed_lrp_products()

        from seed_admin import seed

        seed()
        print("Done. Admin: admin@glowgrace.com / admin123")


if __name__ == "__main__":
    init_db()
