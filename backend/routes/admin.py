from flask import Blueprint, jsonify, request, session

from models import ORDER_STATUSES, Order, Product, User, db
from routes.auth import admin_required

admin_bp = Blueprint("admin", __name__)


@admin_bp.route("/login", methods=["POST"])
def admin_login():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"error": "Invalid email or password"}), 401

    if not user.is_admin():
        return jsonify({"error": "Admin access only"}), 403

    session["user_id"] = user.id
    return jsonify({"message": "Admin login successful", "user": user.to_dict()})


@admin_bp.route("/me", methods=["GET"])
@admin_required
def admin_me(user: User):
    return jsonify({"user": user.to_dict()})


@admin_bp.route("/products", methods=["GET"])
@admin_required
def admin_list_products(user: User):
    products = Product.query.order_by(Product.name).all()
    return jsonify({"products": [p.to_dict() for p in products]})


@admin_bp.route("/products", methods=["POST"])
@admin_required
def admin_create_product(user: User):
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    price = data.get("price")
    category = (data.get("category") or "").strip()
    description = data.get("description") or ""
    image_url = data.get("image_url") or ""
    stock = int(data.get("stock", 0))
    skin_types = (data.get("skin_types") or "all").strip()

    if not name or price is None or not category:
        return jsonify({"error": "Name, price, and category are required"}), 400

    product = Product(
        name=name,
        price=price,
        category=category,
        skin_types=skin_types,
        description=description,
        image_url=image_url,
        stock=stock,
    )
    db.session.add(product)
    db.session.commit()
    return jsonify({"message": "Product created", "product": product.to_dict()}), 201


@admin_bp.route("/products/<int:product_id>", methods=["PUT"])
@admin_required
def admin_update_product(user: User, product_id: int):
    product = Product.query.get(product_id)
    if not product:
        return jsonify({"error": "Product not found"}), 404

    data = request.get_json() or {}
    if "name" in data:
        product.name = data["name"].strip()
    if "price" in data:
        product.price = data["price"]
    if "category" in data:
        product.category = data["category"].strip()
    if "skin_types" in data:
        product.skin_types = data["skin_types"].strip()
    if "description" in data:
        product.description = data["description"]
    if "image_url" in data:
        product.image_url = data["image_url"]
    if "stock" in data:
        product.stock = int(data["stock"])

    db.session.commit()
    return jsonify({"message": "Product updated", "product": product.to_dict()})


@admin_bp.route("/products/<int:product_id>", methods=["DELETE"])
@admin_required
def admin_delete_product(user: User, product_id: int):
    product = Product.query.get(product_id)
    if not product:
        return jsonify({"error": "Product not found"}), 404

    db.session.delete(product)
    db.session.commit()
    return jsonify({"message": "Product deleted"})


@admin_bp.route("/orders", methods=["GET"])
@admin_required
def admin_list_orders(user: User):
    orders = Order.query.order_by(Order.created_at.desc()).all()
    return jsonify({"orders": [o.to_dict() for o in orders]})


@admin_bp.route("/orders/<int:order_id>/status", methods=["PUT"])
@admin_required
def admin_update_order_status(user: User, order_id: int):
    order = Order.query.get(order_id)
    if not order:
        return jsonify({"error": "Order not found"}), 404

    data = request.get_json() or {}
    status = (data.get("status") or "").strip().lower()

    if status not in ORDER_STATUSES:
        return jsonify({"error": f"Status must be one of: {', '.join(ORDER_STATUSES)}"}), 400

    order.status = status
    db.session.commit()
    return jsonify({"message": "Order status updated", "order": order.to_dict()})
