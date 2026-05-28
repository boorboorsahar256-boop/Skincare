"""Create or update admin user. Run from project root: python backend/seed_admin.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import app
from models import User, db

ADMIN_EMAIL = "admin@glowgrace.com"
ADMIN_PASSWORD = "admin123"
ADMIN_NAME = "Site Administrator"


def seed():
    with app.app_context():
        admin = User.query.filter_by(email=ADMIN_EMAIL).first()
        if not admin:
            admin = User(email=ADMIN_EMAIL, full_name=ADMIN_NAME, role="admin")
            admin.set_password(ADMIN_PASSWORD)
            db.session.add(admin)
            print(f"Created admin: {ADMIN_EMAIL} / {ADMIN_PASSWORD}")
        else:
            admin.role = "admin"
            admin.set_password(ADMIN_PASSWORD)
            print(f"Updated admin password: {ADMIN_EMAIL} / {ADMIN_PASSWORD}")
        db.session.commit()


if __name__ == "__main__":
    seed()
