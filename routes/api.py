from datetime import date, datetime
import json
from pathlib import Path

from flask import Blueprint, jsonify, request, session
from werkzeug.security import check_password_hash, generate_password_hash

from config import (
    DEFAULT_LANGUAGE,
    LANGUAGES,
    MAX_MATCHES,
    RTL_LANGUAGES,
    UPLOAD_FOLDER,
)
from database.db import get_db
from services.matching import find_all_matches
from utils.helpers import (
    allowed_file,
    delete_uploaded_file,
    is_valid_date,
    save_uploaded_file,
)


api_bp = Blueprint("api", __name__, url_prefix="/api")

TRANSLATIONS_DIR = Path(__file__).resolve().parent.parent / "translations"


def _serialize_value(value):
    """Convert date/datetime objects to ISO-8601 strings for JSON responses."""
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    return value


def _serialize_item(row):
    """Return a JSON-safe item dictionary with a resolved image_url."""
    if not row:
        return None
    item = {key: _serialize_value(val) for key, val in row.items()}
    image = item.get("image")
    item["image_url"] = f"/static/uploads/item_images/{image}" if image else None
    return item


def _load_translation_dict(language):
    """Load translation JSON for the requested language with default fallback."""
    if language not in LANGUAGES:
        language = DEFAULT_LANGUAGE
    file_path = TRANSLATIONS_DIR / f"{language}.json"
    if not file_path.exists():
        file_path = TRANSLATIONS_DIR / f"{DEFAULT_LANGUAGE}.json"
    try:
        with open(file_path, "r", encoding="utf-8") as fh:
            return language, json.load(fh)
    except Exception:
        return language, {}


def _require_auth():
    """Return current user_id if logged in, otherwise None."""
    return session.get("user_id")


def _has_phone_column(db, table_name):
    """Check whether the target items table includes the phone column."""
    if table_name not in {"lost_items", "found_items"}:
        return False
    try:
        cursor = db.execute(f"SHOW COLUMNS FROM {table_name} LIKE 'phone'")
        row = cursor.fetchone()
        cursor.close()
        return row is not None
    except Exception:
        return False


def _extract_item_payload():
    """Read item fields from either multipart/form-data or JSON request body."""
    if request.content_type and "multipart/form-data" in request.content_type:
        data = request.form
        image_file = request.files.get("image")
    else:
        data = request.get_json(silent=True) or {}
        image_file = None
    return {
        "item_name": str(data.get("item_name", "")).strip(),
        "category": str(data.get("category", "")).strip(),
        "location": str(data.get("location", "")).strip(),
        "phone": str(data.get("phone", "")).strip(),
        "lost_date": str(data.get("lost_date", "")).strip(),
        "found_date": str(data.get("found_date", "")).strip(),
        "description": str(data.get("description", "")).strip(),
        "status": str(data.get("status", "")).strip(),
    }, image_file


def _validate_item_fields(payload, date_field):
    """Validate common lost/found item fields; return error message or None."""
    if not payload["item_name"]:
        return "Please enter the item name."
    if not payload["location"]:
        return "Please enter the location."
    if not payload["phone"]:
        return "Please enter your phone number."
    if not payload["phone"].isdigit() or len(payload["phone"]) != 10:
        return "Please enter a valid 10-digit phone number."
    date_value = payload[date_field]
    if not date_value or not is_valid_date(date_value):
        return f"Please select a valid {date_field.replace('_', ' ')} (YYYY-MM-DD)."
    return None


def _get_item_by_id(db, table_name, item_id, user_id=None):
    """Fetch a single item joined with reporter_name, optionally scoped by owner."""
    if table_name not in {"lost_items", "found_items"}:
        return None
    if user_id is not None:
        query = f"""
            SELECT {table_name}.*, users.name AS reporter_name
            FROM {table_name}
            LEFT JOIN users ON {table_name}.user_id = users.id
            WHERE {table_name}.id = ? AND {table_name}.user_id = ?
            LIMIT 1
        """
        params = (item_id, user_id)
    else:
        query = f"""
            SELECT {table_name}.*, users.name AS reporter_name
            FROM {table_name}
            LEFT JOIN users ON {table_name}.user_id = users.id
            WHERE {table_name}.id = ?
            LIMIT 1
        """
        params = (item_id,)
    cursor = db.execute(query, params)
    row = cursor.fetchone()
    cursor.close()
    return row


def _hydrate_matches(db, raw_matches, limit=MAX_MATCHES):
    """Normalize match objects from find_all_matches with full lost/found items."""
    hydrated = []
    for raw in raw_matches[:limit]:
        similarity = float(raw.get("similarity", raw.get("score", 0)) or 0)
        similarity = max(0.0, min(similarity, 100.0))

        lost_id = (
            raw.get("lost_id")
            or (raw.get("lost_item") or {}).get("id")
        )
        found_id = (
            raw.get("found_id")
            or (raw.get("found_item") or {}).get("id")
        )

        lost_row = _get_item_by_id(db, "lost_items", lost_id) if lost_id else None
        found_row = _get_item_by_id(db, "found_items", found_id) if found_id else None

        if similarity >= 75:
            match_level = "high"
            match_label = "High Match"
        elif similarity >= 50:
            match_level = "medium"
            match_label = "Medium Match"
        else:
            match_level = "low"
            match_label = "Possible Match"

        hydrated.append({
            "lost_item": _serialize_item(lost_row),
            "found_item": _serialize_item(found_row),
            "similarity": round(similarity, 2),
            "match_level": match_level,
            "match_label": match_label,
        })
    return hydrated


# ============================================================
# HEALTH & I18N
# ============================================================

@api_bp.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200


@api_bp.route("/i18n", methods=["GET"])
def get_i18n():
    requested = request.args.get("lang") or session.get("language", DEFAULT_LANGUAGE)
    language, translations = _load_translation_dict(requested)
    direction = "rtl" if language in RTL_LANGUAGES else "ltr"
    return jsonify({
        "language": language,
        "direction": direction,
        "languages": LANGUAGES,
        "translations": translations,
    }), 200


@api_bp.route("/i18n/language", methods=["POST"])
def set_i18n_language():
    data = request.get_json(silent=True) or {}
    requested = data.get("language", DEFAULT_LANGUAGE)
    language, translations = _load_translation_dict(requested)
    session["language"] = language
    direction = "rtl" if language in RTL_LANGUAGES else "ltr"
    return jsonify({
        "language": language,
        "direction": direction,
        "translations": translations,
    }), 200


# ============================================================
# AUTHENTICATION
# ============================================================

@api_bp.route("/auth/me", methods=["GET"])
def auth_me():
    user_id = _require_auth()
    if not user_id:
        return jsonify({"authenticated": False, "user": None}), 401

    db = get_db()
    cursor = db.execute(
        "SELECT id, name, email, created_at FROM users WHERE id = ? LIMIT 1",
        (user_id,),
    )
    user = cursor.fetchone()
    cursor.close()
    if not user:
        session.clear()
        return jsonify({"authenticated": False, "user": None}), 401

    return jsonify({
        "authenticated": True,
        "user": {k: _serialize_value(v) for k, v in user.items()},
    }), 200


@api_bp.route("/auth/register", methods=["POST"])
def auth_register():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))
    confirm_password = str(data.get("confirm_password", ""))

    if not name or not email or not password:
        return jsonify({"error": "Please fill in all required fields."}), 400
    if password != confirm_password:
        return jsonify({"error": "Passwords do not match."}), 400
    if len(password) < 8:
        return jsonify({"error": "Password must contain at least 8 characters."}), 400

    db = get_db()
    existing = db.execute("SELECT id FROM users WHERE email = ? LIMIT 1", (email,))
    if existing.fetchone():
        existing.close()
        return jsonify({"error": "An account with this email already exists."}), 409
    existing.close()

    password_hash = generate_password_hash(password)
    cursor = db.execute(
        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
        (name, email, password_hash),
    )
    cursor.close()
    db.commit()

    return jsonify({"message": "Registration successful. You can now login."}), 201


@api_bp.route("/auth/login", methods=["POST"])
def auth_login():
    data = request.get_json(silent=True) or {}
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if not email or not password:
        return jsonify({"error": "Please enter your email and password."}), 400

    db = get_db()
    cursor = db.execute("SELECT * FROM users WHERE email = ? LIMIT 1", (email,))
    user = cursor.fetchone()
    cursor.close()

    if user is None or not check_password_hash(user["password"], password):
        return jsonify({"error": "Invalid email or password."}), 401

    session.clear()
    session["user_id"] = user["id"]
    session["user_name"] = user["name"]
    session["user_email"] = user["email"]

    return jsonify({
        "message": "Login successful.",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "created_at": _serialize_value(user.get("created_at")),
        },
    }), 200


@api_bp.route("/auth/logout", methods=["POST"])
def auth_logout():
    session.clear()
    return jsonify({"message": "You have been logged out."}), 200


# ============================================================
# HOME & DASHBOARD
# ============================================================

@api_bp.route("/home", methods=["GET"])
def home_data():
    db = get_db()

    lost_cursor = db.execute(
        """
        SELECT lost_items.*, users.name AS reporter_name
        FROM lost_items
        LEFT JOIN users ON lost_items.user_id = users.id
        WHERE lost_items.status = 'lost'
        ORDER BY lost_items.created_at DESC
        LIMIT 6
        """
    )
    lost_items = lost_cursor.fetchall()
    lost_cursor.close()

    found_cursor = db.execute(
        """
        SELECT found_items.*, users.name AS reporter_name
        FROM found_items
        LEFT JOIN users ON found_items.user_id = users.id
        WHERE found_items.status = 'found'
        ORDER BY found_items.created_at DESC
        LIMIT 6
        """
    )
    found_items = found_cursor.fetchall()
    found_cursor.close()

    smart_matches = []
    if lost_items and found_items:
        raw_matches = find_all_matches(lost_items, found_items)
        smart_matches = _hydrate_matches(db, raw_matches, limit=6)

    return jsonify({
        "lost_items": [_serialize_item(item) for item in lost_items],
        "found_items": [_serialize_item(item) for item in found_items],
        "smart_matches": smart_matches,
    }), 200


@api_bp.route("/dashboard", methods=["GET"])
def dashboard_data():
    user_id = _require_auth()
    if not user_id:
        return jsonify({"error": "Please login to view your dashboard."}), 401

    db = get_db()

    user_cursor = db.execute(
        "SELECT id, name, email, created_at FROM users WHERE id = ? LIMIT 1",
        (user_id,),
    )
    user = user_cursor.fetchone()
    user_cursor.close()

    lost_cursor = db.execute(
        """
        SELECT lost_items.*, users.name AS reporter_name
        FROM lost_items
        LEFT JOIN users ON lost_items.user_id = users.id
        WHERE lost_items.user_id = ?
        ORDER BY lost_items.created_at DESC
        """,
        (user_id,),
    )
    lost_items = lost_cursor.fetchall()
    lost_cursor.close()

    found_cursor = db.execute(
        """
        SELECT found_items.*, users.name AS reporter_name
        FROM found_items
        LEFT JOIN users ON found_items.user_id = users.id
        WHERE found_items.user_id = ?
        ORDER BY found_items.created_at DESC
        """,
        (user_id,),
    )
    found_items = found_cursor.fetchall()
    found_cursor.close()

    return jsonify({
        "user": {k: _serialize_value(v) for k, v in user.items()} if user else None,
        "lost_items": [_serialize_item(item) for item in lost_items],
        "found_items": [_serialize_item(item) for item in found_items],
    }), 200


# ============================================================
# LOST & FOUND CRUD HELPERS
# ============================================================

def _list_items(table_name, default_status):
    db = get_db()
    mine = request.args.get("mine", "").lower() == "true"
    category = request.args.get("category", "").strip()
    search = request.args.get("q", "").strip().lower()

    conditions = []
    params = []

    if mine:
        user_id = _require_auth()
        if not user_id:
            return jsonify({"error": "Authentication required."}), 401
        conditions.append(f"{table_name}.user_id = ?")
        params.append(user_id)
    else:
        conditions.append(f"{table_name}.status = ?")
        params.append(default_status)

    if category:
        conditions.append(f"{table_name}.category = ?")
        params.append(category)

    if search:
        like_term = f"%{search}%"
        conditions.append(
            f"(LOWER({table_name}.item_name) LIKE ? OR LOWER({table_name}.location) LIKE ? OR LOWER({table_name}.description) LIKE ?)"
        )
        params.extend([like_term, like_term, like_term])

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""
    query = f"""
        SELECT {table_name}.*, users.name AS reporter_name
        FROM {table_name}
        LEFT JOIN users ON {table_name}.user_id = users.id
        {where_clause}
        ORDER BY {table_name}.created_at DESC
    """
    cursor = db.execute(query, tuple(params))
    rows = cursor.fetchall()
    cursor.close()

    return jsonify({"items": [_serialize_item(row) for row in rows]}), 200


def _create_item(table_name, date_field, default_status):
    user_id = _require_auth()
    if not user_id:
        return jsonify({"error": "Please login to report an item."}), 401

    payload, image_file = _extract_item_payload()
    error = _validate_item_fields(payload, date_field)
    if error:
        return jsonify({"error": error}), 400

    image_filename = None
    if image_file and image_file.filename:
        if not allowed_file(image_file.filename):
            return jsonify({"error": "Invalid image format. Use JPG, JPEG, PNG, GIF or WEBP."}), 400
        image_filename = save_uploaded_file(image_file, UPLOAD_FOLDER)
        if not image_filename:
            return jsonify({"error": "Unable to upload the image."}), 500

    db = get_db()
    try:
        if _has_phone_column(db, table_name):
            cursor = db.execute(
                f"""
                INSERT INTO {table_name}
                (user_id, item_name, category, location, {date_field}, description, image, phone, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    user_id,
                    payload["item_name"],
                    payload["category"],
                    payload["location"],
                    payload[date_field],
                    payload["description"],
                    image_filename,
                    payload["phone"],
                    default_status,
                ),
            )
        else:
            cursor = db.execute(
                f"""
                INSERT INTO {table_name}
                (user_id, item_name, category, location, {date_field}, description, image, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    user_id,
                    payload["item_name"],
                    payload["category"],
                    payload["location"],
                    payload[date_field],
                    payload["description"],
                    image_filename,
                    default_status,
                ),
            )
        new_id = cursor.lastrowid
        cursor.close()
        db.commit()
        created = _get_item_by_id(db, table_name, new_id)
        return jsonify({"item": _serialize_item(created)}), 201
    except Exception as exc:
        if image_filename:
            delete_uploaded_file(image_filename, UPLOAD_FOLDER)
        return jsonify({"error": f"Unable to save item: {exc}"}), 500


def _update_item(table_name, date_field, item_id):
    user_id = _require_auth()
    if not user_id:
        return jsonify({"error": "Please login first."}), 401

    db = get_db()
    existing = _get_item_by_id(db, table_name, item_id, user_id=user_id)
    if not existing:
        return jsonify({"error": "Item not found."}), 404

    payload, image_file = _extract_item_payload()
    error = _validate_item_fields(payload, date_field)
    if error:
        return jsonify({"error": error}), 400

    old_image = existing.get("image")
    new_image = old_image

    if image_file and image_file.filename:
        if not allowed_file(image_file.filename):
            return jsonify({"error": "Invalid image format. Use JPG, JPEG, PNG, GIF or WEBP."}), 400
        uploaded = save_uploaded_file(image_file, UPLOAD_FOLDER)
        if not uploaded:
            return jsonify({"error": "Unable to upload the new image."}), 500
        new_image = uploaded

    try:
        if _has_phone_column(db, table_name):
            cursor = db.execute(
                f"""
                UPDATE {table_name}
                SET item_name = ?, category = ?, location = ?, {date_field} = ?,
                    description = ?, image = ?, phone = ?
                WHERE id = ? AND user_id = ?
                """,
                (
                    payload["item_name"],
                    payload["category"],
                    payload["location"],
                    payload[date_field],
                    payload["description"],
                    new_image,
                    payload["phone"],
                    item_id,
                    user_id,
                ),
            )
        else:
            cursor = db.execute(
                f"""
                UPDATE {table_name}
                SET item_name = ?, category = ?, location = ?, {date_field} = ?,
                    description = ?, image = ?
                WHERE id = ? AND user_id = ?
                """,
                (
                    payload["item_name"],
                    payload["category"],
                    payload["location"],
                    payload[date_field],
                    payload["description"],
                    new_image,
                    item_id,
                    user_id,
                ),
            )
        cursor.close()
        db.commit()

        if new_image != old_image and old_image:
            delete_uploaded_file(old_image, UPLOAD_FOLDER)

        updated = _get_item_by_id(db, table_name, item_id)
        return jsonify({"item": _serialize_item(updated)}), 200
    except Exception as exc:
        if new_image != old_image and new_image:
            delete_uploaded_file(new_image, UPLOAD_FOLDER)
        return jsonify({"error": f"Unable to update item: {exc}"}), 500


def _delete_item(table_name, item_id):
    user_id = _require_auth()
    if not user_id:
        return jsonify({"error": "Please login first."}), 401

    db = get_db()
    existing = _get_item_by_id(db, table_name, item_id, user_id=user_id)
    if not existing:
        return jsonify({"error": "Item not found."}), 404

    image_filename = existing.get("image")
    cursor = db.execute(
        f"DELETE FROM {table_name} WHERE id = ? AND user_id = ?",
        (item_id, user_id),
    )
    cursor.close()
    db.commit()

    if image_filename:
        delete_uploaded_file(image_filename, UPLOAD_FOLDER)

    return jsonify({"message": "Item deleted successfully."}), 200


# ============================================================
# LOST ITEMS API
# ============================================================

@api_bp.route("/lost", methods=["GET", "POST"])
def api_lost_collection():
    if request.method == "POST":
        return _create_item("lost_items", "lost_date", "lost")
    return _list_items("lost_items", "lost")


@api_bp.route("/lost/<int:item_id>", methods=["GET", "PUT", "DELETE"])
def api_lost_detail(item_id):
    if request.method == "GET":
        db = get_db()
        row = _get_item_by_id(db, "lost_items", item_id)
        if not row:
            return jsonify({"error": "Lost item not found."}), 404
        return jsonify({"item": _serialize_item(row)}), 200
    if request.method == "PUT":
        return _update_item("lost_items", "lost_date", item_id)
    return _delete_item("lost_items", item_id)


# ============================================================
# FOUND ITEMS API
# ============================================================

@api_bp.route("/found", methods=["GET", "POST"])
def api_found_collection():
    if request.method == "POST":
        return _create_item("found_items", "found_date", "found")
    return _list_items("found_items", "found")


@api_bp.route("/found/<int:item_id>", methods=["GET", "PUT", "DELETE"])
def api_found_detail(item_id):
    if request.method == "GET":
        db = get_db()
        row = _get_item_by_id(db, "found_items", item_id)
        if not row:
            return jsonify({"error": "Found item not found."}), 404
        return jsonify({"item": _serialize_item(row)}), 200
    if request.method == "PUT":
        return _update_item("found_items", "found_date", item_id)
    return _delete_item("found_items", item_id)


# ============================================================
# SMART MATCHES API
# ============================================================

@api_bp.route("/matches", methods=["GET"])
def api_matches():
    user_id = _require_auth()
    if not user_id:
        return jsonify({"error": "Please login to view matches."}), 401

    db = get_db()

    lost_cursor = db.execute(
        """
        SELECT lost_items.*, users.name AS reporter_name
        FROM lost_items
        INNER JOIN users ON lost_items.user_id = users.id
        WHERE lost_items.status = 'lost'
        ORDER BY lost_items.created_at DESC
        """
    )
    lost_items = lost_cursor.fetchall()
    lost_cursor.close()

    found_cursor = db.execute(
        """
        SELECT found_items.*, users.name AS reporter_name
        FROM found_items
        INNER JOIN users ON found_items.user_id = users.id
        WHERE found_items.status = 'found'
        ORDER BY found_items.created_at DESC
        """
    )
    found_items = found_cursor.fetchall()
    found_cursor.close()

    raw_matches = []
    if lost_items and found_items:
        raw_matches = find_all_matches(lost_items, found_items)

    matches = _hydrate_matches(db, raw_matches, limit=MAX_MATCHES)
    return jsonify({"matches": matches}), 200
