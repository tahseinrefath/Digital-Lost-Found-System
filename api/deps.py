from datetime import date, datetime, timedelta, timezone
from typing import Optional

from fastapi import Cookie, Depends, HTTPException, status
import jwt

from config import SECRET_KEY
from database.db import create_connection

JWT_ALGORITHM = "HS256"
AUTH_COOKIE_NAME = "access_token"
TOKEN_EXPIRE_DAYS = 7


def create_access_token(user_id: int, email: str, name: str) -> str:
    """Create a signed JWT token for session cookie authentication."""
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "email": email,
        "name": name,
        "iat": now,
        "exp": now + timedelta(days=TOKEN_EXPIRE_DAYS),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> Optional[dict]:
    """Decode and validate a JWT token; return None if invalid or expired."""
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[JWT_ALGORITHM])
    except jwt.PyJWTError:
        return None


def serialize_value(value):
    """Convert date/datetime objects to ISO-8601 strings."""
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    return value


def serialize_item(row: Optional[dict]) -> Optional[dict]:
    """Convert a DB item row into a JSON-safe dict with resolved image_url."""
    if not row:
        return None
    item = {key: serialize_value(val) for key, val in row.items()}
    image = item.get("image")
    item["image_url"] = f"/static/uploads/item_images/{image}" if image else None
    return item


def get_optional_user(
    access_token: Optional[str] = Cookie(default=None, alias=AUTH_COOKIE_NAME),
) -> Optional[dict]:
    """Return the authenticated user dict if a valid cookie is present, else None."""
    if not access_token:
        return None
    payload = decode_access_token(access_token)
    if not payload or not payload.get("sub"):
        return None

    db = create_connection()
    try:
        cursor = db.execute(
            "SELECT id, name, email, created_at FROM users WHERE id = ? LIMIT 1",
            (int(payload["sub"]),),
        )
        user = cursor.fetchone()
        cursor.close()
        if not user:
            return None
        return {k: serialize_value(v) for k, v in user.items()}
    finally:
        db.close()


def get_current_user(
    user: Optional[dict] = Depends(get_optional_user),
) -> dict:
    """Require an authenticated user or raise 401 Unauthorized."""
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )
    return user
