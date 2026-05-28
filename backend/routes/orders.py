from flask import Blueprint, jsonify, request, session

from models import Order, OrderItem, Product, User, db
from routes.auth import login_required

orders_bp = Blueprint("orders", __name__)


def _get_cart():
    if "cart" not in session:
        session["cart"] = {}
    return session["cart"]


@orders_bp.route("/cart", methods=["GET"])
def get_cart():
    cart = _get_cart()
    items = []
    total = 0.0

    for product_id_str, quantity in cart.items():
        product = Product.query.get(int(product_id_str))
        if product:
            subtotal = float(product.price) * quantity
            total += subtotal
            items.append(
                {
                    "product_id": product.id,
                    "name": product.name,
                    "price": float(product.price),
                    "image_url": product.image_url,
                    "quantity": quantity,
                    "subtotal": round(subtotal, 2),
                }
            )

    return jsonify({"items": items, "total": round(total, 2)})


@orders_bp.route("/cart", methods=["POST"])
def add_to_cart():
    data = request.get_json() or {}
    product_id = data.get("product_id")
    quantity = int(data.get("quantity", 1))

    if not product_id or quantity < 1:
        return jsonify({"error": "Valid product_id and quantity required"}), 400

    product = Product.query.get(product_id)
    if not product:
        return jsonify({"error": "Product not found"}), 404

    if product.stock < quantity:
        return jsonify({"error": "Not enough stock available"}), 400

    cart = _get_cart()
    key = str(product_id)
    cart[key] = cart.get(key, 0) + quantity
    session["cart"] = cart
    session.modified = True

    return jsonify({"message": "Added to cart", "cart": cart})


@orders_bp.route("/cart/<int:product_id>", methods=["PUT"])
def update_cart_item(product_id):
    data = request.get_json() or {}
    quantity = int(data.get("quantity", 0))

    cart = _get_cart()
    key = str(product_id)

    if quantity <= 0:
        cart.pop(key, None)
    else:
        product = Product.query.get(product_id)
        if not product:
            return jsonify({"error": "Product not found"}), 404
        if product.stock < quantity:
            return jsonify({"error": "Not enough stock available"}), 400
        cart[key] = quantity

    session["cart"] = cart
    session.modified = True
    return jsonify({"message": "Cart updated"})


@orders_bp.route("/cart/<int:product_id>", methods=["DELETE"])
def remove_from_cart(product_id):
    cart = _get_cart()
    cart.pop(str(product_id), None)
    session["cart"] = cart
    session.modified = True
    return jsonify({"message": "Item removed from cart"})


@orders_bp.route("/checkout", methods=["POST"])
@login_required
def checkout(user: User):
    cart = _get_cart()
    if not cart:
        return jsonify({"error": "Cart is empty"}), 400

    order_total = 0.0
    order_items_data = []

    for product_id_str, quantity in cart.items():
        product = Product.query.get(int(product_id_str))
        if not product:
            return jsonify({"error": f"Product {product_id_str} not found"}), 400
        if product.stock < quantity:
            return jsonify(
                {"error": f"Not enough stock for {product.name}"}
            ), 400

        subtotal = float(product.price) * quantity
        order_total += subtotal
        order_items_data.append((product, quantity))

    order = Order(user_id=user.id, total=order_total, status="confirmed")
    db.session.add(order)
    db.session.flush()

    for product, quantity in order_items_data:
        item = OrderItem(
            order_id=order.id,
            product_id=product.id,
            quantity=quantity,
            price=product.price,
        )
        db.session.add(item)
        product.stock -= quantity

    db.session.commit()
    session["cart"] = {}
    session.modified = True

    return jsonify(
        {"message": "Order placed successfully", "order": order.to_dict()}
    ), 201


@orders_bp.route("/history", methods=["GET"])
@login_required
def order_history(user: User):
    orders = (
        Order.query.filter_by(user_id=user.id)
        .order_by(Order.created_at.desc())
        .all()
    )
    return jsonify({"orders": [o.to_dict() for o in orders]})
