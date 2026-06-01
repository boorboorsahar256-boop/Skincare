"""Point all Loreal products at images in /pictures. Run: python apply_pictures.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import app
from models import Product, db
from product_pictures import PICTURES_DIR_NAME, PRODUCT_PICTURE_FILES, picture_url

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PICTURES_DIR = os.path.join(ROOT, PICTURES_DIR_NAME)


def rename_brand_in_db():
    renamed = 0
    for product in Product.query.all():
        if product.name.startswith("La Roche-Posay"):
            product.name = product.name.replace("La Roche-Posay", "Loreal", 1)
            renamed += 1
    if renamed:
        db.session.commit()
        print(f"Renamed {renamed} products to Loreal.")
    return renamed


def apply():
    with app.app_context():
        rename_brand_in_db()
        updated = 0
        for name, filename in PRODUCT_PICTURE_FILES.items():
            path = os.path.join(PICTURES_DIR, filename)
            if not os.path.isfile(path):
                print(f"MISSING: {path}")
                continue

            product = Product.query.filter_by(name=name).first()
            if not product:
                print(f"NO PRODUCT: {name}")
                continue

            url = picture_url(filename)
            product.image_url = url
            updated += 1
            print(f"OK  {filename} -> {name}")

        db.session.commit()
        print(f"\nUpdated {updated} products. Open http://127.0.0.1:5000/shop.html")


if __name__ == "__main__":
    apply()
