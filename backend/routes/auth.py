from flask import Blueprint, jsonify, request, session

from models import SKIN_TYPES, User, db

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    full_name = (data.get("full_name") or "").strip()
    skin_type = (data.get("skin_type") or "").strip().lower()

    if not email or not password or not full_name:
        return jsonify({"error": "Email, password, and full name are required"}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    if skin_type and skin_type not in SKIN_TYPES:
        return jsonify({"error": "Invalid skin type"}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Email already registered"}), 409

    user = User(email=email, full_name=full_name, role="customer", skin_type=skin_type or None)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    session["user_id"] = user.id
    return jsonify({"message": "Registration successful", "user": user.to_dict()}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"error": "Invalid email or password"}), 401

    if user.is_admin():
        return jsonify({"error": "Please use the admin login portal"}), 403

    session["user_id"] = user.id
    return jsonify({"message": "Login successful", "user": user.to_dict()})


@auth_bp.route("/logout", methods=["POST"])
def logout():
    session.pop("user_id", None)
    return jsonify({"message": "Logged out successfully"})


@auth_bp.route("/me", methods=["GET"])
def me():
    user = _current_user()
    if not user:
        return jsonify({"error": "Not authenticated"}), 401
    return jsonify({"user": user.to_dict()})


@auth_bp.route("/profile/skin-type", methods=["PUT"])
def update_skin_type():
    user = _current_user()
    if not user:
        return jsonify({"error": "Authentication required"}), 401

    data = request.get_json() or {}
    skin_type = (data.get("skin_type") or "").strip().lower()

    if skin_type and skin_type not in SKIN_TYPES:
        return jsonify({"error": "Invalid skin type"}), 400

    user.skin_type = skin_type or None
    db.session.commit()
    return jsonify({"message": "Skin type updated", "user": user.to_dict()})


@auth_bp.route("/skin-types", methods=["GET"])
def list_skin_types():
    return jsonify({"skin_types": SKIN_TYPES})


def _current_user():
    user_id = session.get("user_id")
    if not user_id:
        return None
    return User.query.get(user_id)


def login_required(f):
    from functools import wraps

    @wraps(f)
    def decorated(*args, **kwargs):
        user = _current_user()
        if not user:
            return jsonify({"error": "Authentication required"}), 401
        return f(user, *args, **kwargs)

    return decorated


def admin_required(f):
    from functools import wraps

    @wraps(f)
    def decorated(*args, **kwargs):
        user = _current_user()
        if not user or not user.is_admin():
            return jsonify({"error": "Admin access required"}), 403
        return f(user, *args, **kwargs)

    return decorated
