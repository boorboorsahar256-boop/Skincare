import os
import sys

from flask import Flask, send_from_directory
from flask_cors import CORS

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import Config
from models import db
from routes.admin import admin_bp
from routes.auth import auth_bp
from routes.orders import orders_bp
from routes.products import products_bp

FRONTEND_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
PICTURES_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "pictures")


def create_app():
    app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
    app.config.from_object(Config)

    CORS(app, supports_credentials=True, origins=["http://127.0.0.1:5000", "http://localhost:5000"])

    db.init_app(app)

    app.register_blueprint(auth_bp, url_prefix="/api")
    app.register_blueprint(products_bp, url_prefix="/api/products")
    app.register_blueprint(orders_bp, url_prefix="/api")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")

    @app.route("/")
    def index():
        return send_from_directory(FRONTEND_DIR, "index.html")

    @app.route("/pictures/<path:filename>")
    def serve_picture(filename):
        return send_from_directory(PICTURES_DIR, filename)

    @app.route("/<path:path>")
    def serve_frontend(path):
        if path.startswith("pictures/"):
            return send_from_directory(PICTURES_DIR, path[len("pictures/"):])

        file_path = os.path.join(FRONTEND_DIR, path)
        if os.path.isfile(file_path):
            return send_from_directory(FRONTEND_DIR, path)
        if not path.startswith("api"):
            html_path = path if path.endswith(".html") else f"{path}.html"
            full = os.path.join(FRONTEND_DIR, html_path)
            if os.path.isfile(full):
                return send_from_directory(FRONTEND_DIR, html_path)
        return send_from_directory(FRONTEND_DIR, "index.html")

    return app


app = create_app()

if __name__ == "__main__":
    app.run(debug=True, port=5000)
