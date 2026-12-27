from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Response, status
from werkzeug.security import check_password_hash, generate_password_hash

from api.deps import (
    AUTH_COOKIE_NAME,
    TOKEN_EXPIRE_DAYS,
    create_access_token,
    get_optional_user,
    serialize_value,
)
from api.schemas import LoginRequest, RegisterRequest
from database.db import DatabaseConnection, get_db_dependency

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.get("/me")
def auth_me(user: Optional[dict] = Depends(get_optional_user)):
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated.",
        )
    return {"authenticated": True, "user": user}


@router.post("/register", status_code=status.HTTP_201_CREATED)
def auth_register(
    body: RegisterRequest,
    db: DatabaseConnection = Depends(get_db_dependency),
):
    name = body.name.strip()
    email = body.email.strip().lower()

    if not name or not email or not body.password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please fill in all required fields.",
        )
    if body.password != body.confirm_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Passwords do not match.",
        )
    if len(body.password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must contain at least 8 characters.",
        )

    existing = db.execute("SELECT id FROM users WHERE email = ? LIMIT 1", (email,))
    if existing.fetchone():
        existing.close()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )
    existing.close()

    password_hash = generate_password_hash(body.password)
    cursor = db.execute(
        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
        (name, email, password_hash),
    )
    cursor.close()
    db.commit()

    return {"message": "Registration successful. You can now login."}


@router.post("/login")
def auth_login(
    body: LoginRequest,
    response: Response,
    db: DatabaseConnection = Depends(get_db_dependency),
):
    email = body.email.strip().lower()
    if not email or not body.password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter your email and password.",
        )

    cursor = db.execute("SELECT * FROM users WHERE email = ? LIMIT 1", (email,))
    user = cursor.fetchone()
    cursor.close()

    if user is None or not check_password_hash(user["password"], body.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token(user["id"], user["email"], user["name"])
    response.set_cookie(
        key=AUTH_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        max_age=TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/",
    )

    return {
        "message": "Login successful.",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "created_at": serialize_value(user.get("created_at")),
        },
    }


@router.post("/logout")
def auth_logout(response: Response):
    response.delete_cookie(key=AUTH_COOKIE_NAME, path="/")
    return {"message": "You have been logged out."}
