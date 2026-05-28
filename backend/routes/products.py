from flask import Blueprint, jsonify, request

from models import Product, SKIN_TYPES

products_bp = Blueprint("products", __name__)


@products_bp.route("", methods=["GET"])
def list_products():
    category = request.args.get("category")
    search = request.args.get("search", "").strip()
    skin_type = request.args.get("skin_type", "").strip().lower()

    query = Product.query

    if category:
        query = query.filter_by(category=category)

    if search:
        query = query.filter(Product.name.like(f"%{search}%"))

    if skin_type and skin_type in SKIN_TYPES:
        all_products = query.order_by(Product.name).all()
        products = [p for p in all_products if p.matches_skin_type(skin_type)]
    else:
        products = query.order_by(Product.name).all()

    return jsonify({"products": [p.to_dict() for p in products]})


@products_bp.route("/<int:product_id>", methods=["GET"])
def get_product(product_id):
    product = Product.query.get(product_id)
    if not product:
        return jsonify({"error": "Product not found"}), 404
    return jsonify({"product": product.to_dict()})


@products_bp.route("/categories", methods=["GET"])
def list_categories():
    categories = (
        Product.query.with_entities(Product.category)
        .distinct()
        .order_by(Product.category)
        .all()
    )
    return jsonify({"categories": [c[0] for c in categories]})
