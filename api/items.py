from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status

from api.deps import get_current_user, get_optional_user, serialize_item
from config import MAX_CONTENT_LENGTH, UPLOAD_FOLDER
from database.db import DatabaseConnection, get_db_dependency
from utils.helpers import (
    allowed_file,
    delete_uploaded_file,
    generate_unique_filename,
    is_valid_date,
)

router = APIRouter(prefix="/api", tags=["items"])


def _has_phone_column(db: DatabaseConnection, table_name: str) -> bool:
    if table_name not in {"lost_items", "found_items"}:
        return False
    try:
        cursor = db.execute(f"SHOW COLUMNS FROM {table_name} LIKE 'phone'")
        row = cursor.fetchone()
        cursor.close()
        return row is not None
    except Exception:
        return False


async def _save_upload(image: Optional[UploadFile]) -> Optional[str]:
    if not image or not image.filename:
        return None
    if not allowed_file(image.filename):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image format. Use JPG, JPEG, PNG, GIF or WEBP.",
        )
    content = await image.read()
    if len(content) > MAX_CONTENT_LENGTH:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="The uploaded file is too large. Maximum size is 5 MB.",
        )
    filename = generate_unique_filename(image.filename)
    if not filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image filename.",
        )
    upload_dir = Path(UPLOAD_FOLDER)
    upload_dir.mkdir(parents=True, exist_ok=True)
    (upload_dir / filename).write_bytes(content)
    return filename


def _validate_fields(item_name: str, location: str, phone: str, date_value: str, date_label: str):
    if not item_name.strip():
        raise HTTPException(status_code=400, detail="Please enter the item name.")
    if not location.strip():
        raise HTTPException(status_code=400, detail="Please enter the location.")
    if not phone.strip() or not phone.strip().isdigit() or len(phone.strip()) != 10:
        raise HTTPException(status_code=400, detail="Please enter a valid 10-digit phone number.")
    if not date_value.strip() or not is_valid_date(date_value.strip()):
        raise HTTPException(status_code=400, detail=f"Please select a valid {date_label} (YYYY-MM-DD).")


def get_item_row(db: DatabaseConnection, table_name: str, item_id: int, user_id: Optional[int] = None) -> Optional[dict]:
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


def _list_items(
    db: DatabaseConnection,
    table_name: str,
    default_status: str,
    mine: bool,
    category: str,
    q: str,
    user: Optional[dict],
):
    conditions = []
    params = []

    if mine:
        if not user:
            raise HTTPException(status_code=401, detail="Authentication required.")
        conditions.append(f"{table_name}.user_id = ?")
        params.append(user["id"])
    else:
        conditions.append(f"{table_name}.status = ?")
        params.append(default_status)

    if category.strip():
        conditions.append(f"{table_name}.category = ?")
        params.append(category.strip())

    if q.strip():
        like = f"%{q.strip().lower()}%"
        conditions.append(
            f"(LOWER({table_name}.item_name) LIKE ? OR LOWER({table_name}.location) LIKE ? OR LOWER({table_name}.description) LIKE ?)"
        )
        params.extend([like, like, like])

    where_sql = " WHERE " + " AND ".join(conditions) if conditions else ""
    cursor = db.execute(
        f"""
        SELECT {table_name}.*, users.name AS reporter_name
        FROM {table_name}
        LEFT JOIN users ON {table_name}.user_id = users.id
        {where_sql}
        ORDER BY {table_name}.created_at DESC
        """,
        tuple(params),
    )
    rows = cursor.fetchall()
    cursor.close()
    return {"items": [serialize_item(r) for r in rows]}


# ============================================================
# LOST ITEMS
# ============================================================

@router.get("/lost")
def list_lost_items(
    mine: bool = Query(default=False),
    category: str = Query(default=""),
    q: str = Query(default=""),
    user: Optional[dict] = Depends(get_optional_user),
    db: DatabaseConnection = Depends(get_db_dependency),
):
    return _list_items(db, "lost_items", "lost", mine, category, q, user)


@router.post("/lost", status_code=status.HTTP_201_CREATED)
async def create_lost_item(
    item_name: str = Form(...),
    category: str = Form(default=""),
    location: str = Form(...),
    phone: str = Form(...),
    lost_date: str = Form(...),
    description: str = Form(default=""),
    image: Optional[UploadFile] = File(default=None),
    user: dict = Depends(get_current_user),
    db: DatabaseConnection = Depends(get_db_dependency),
):
    _validate_fields(item_name, location, phone, lost_date, "lost date")
    image_filename = await _save_upload(image)

    try:
        if _has_phone_column(db, "lost_items"):
            cursor = db.execute(
                """
                INSERT INTO lost_items
                (user_id, item_name, category, location, lost_date, description, image, phone, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'lost')
                """,
                (user["id"], item_name.strip(), category.strip(), location.strip(), lost_date.strip(), description.strip(), image_filename, phone.strip()),
            )
        else:
            cursor = db.execute(
                """
                INSERT INTO lost_items
                (user_id, item_name, category, location, lost_date, description, image, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'lost')
                """,
                (user["id"], item_name.strip(), category.strip(), location.strip(), lost_date.strip(), description.strip(), image_filename),
            )
        new_id = cursor.lastrowid
        cursor.close()
        db.commit()
        return {"item": serialize_item(get_item_row(db, "lost_items", new_id))}
    except Exception as exc:
        if image_filename:
            delete_uploaded_file(image_filename, UPLOAD_FOLDER)
        raise HTTPException(status_code=500, detail=f"Unable to report lost item: {exc}")


@router.get("/lost/{item_id}")
def get_lost_item(item_id: int, db: DatabaseConnection = Depends(get_db_dependency)):
    row = get_item_row(db, "lost_items", item_id)
    if not row:
        raise HTTPException(status_code=404, detail="Lost item not found.")
    return {"item": serialize_item(row)}


@router.put("/lost/{item_id}")
async def update_lost_item(
    item_id: int,
    item_name: str = Form(...),
    category: str = Form(default=""),
    location: str = Form(...),
    phone: str = Form(...),
    lost_date: str = Form(...),
    description: str = Form(default=""),
    image: Optional[UploadFile] = File(default=None),
    user: dict = Depends(get_current_user),
    db: DatabaseConnection = Depends(get_db_dependency),
):
    existing = get_item_row(db, "lost_items", item_id, user_id=user["id"])
    if not existing:
        raise HTTPException(status_code=404, detail="Lost item not found.")

    _validate_fields(item_name, location, phone, lost_date, "lost date")
    old_image = existing.get("image")
    new_image = await _save_upload(image) or old_image

    try:
        if _has_phone_column(db, "lost_items"):
            cursor = db.execute(
                """
                UPDATE lost_items
                SET item_name = ?, category = ?, location = ?, lost_date = ?,
                    description = ?, image = ?, phone = ?
                WHERE id = ? AND user_id = ?
                """,
                (item_name.strip(), category.strip(), location.strip(), lost_date.strip(), description.strip(), new_image, phone.strip(), item_id, user["id"]),
            )
        else:
            cursor = db.execute(
                """
                UPDATE lost_items
                SET item_name = ?, category = ?, location = ?, lost_date = ?,
                    description = ?, image = ?
                WHERE id = ? AND user_id = ?
                """,
                (item_name.strip(), category.strip(), location.strip(), lost_date.strip(), description.strip(), new_image, item_id, user["id"]),
            )
        cursor.close()
        db.commit()
        if new_image != old_image and old_image:
            delete_uploaded_file(old_image, UPLOAD_FOLDER)
        return {"item": serialize_item(get_item_row(db, "lost_items", item_id))}
    except Exception as exc:
        if new_image != old_image and new_image:
            delete_uploaded_file(new_image, UPLOAD_FOLDER)
        raise HTTPException(status_code=500, detail=f"Unable to update lost item: {exc}")


@router.delete("/lost/{item_id}")
def delete_lost_item(
    item_id: int,
    user: dict = Depends(get_current_user),
    db: DatabaseConnection = Depends(get_db_dependency),
):
    existing = get_item_row(db, "lost_items", item_id, user_id=user["id"])
    if not existing:
        raise HTTPException(status_code=404, detail="Lost item not found.")

    cursor = db.execute(
        "DELETE FROM lost_items WHERE id = ? AND user_id = ?",
        (item_id, user["id"]),
    )
    cursor.close()
    db.commit()
    if existing.get("image"):
        delete_uploaded_file(existing["image"], UPLOAD_FOLDER)
    return {"message": "Lost item deleted successfully."}


# ============================================================
# FOUND ITEMS
# ============================================================

@router.get("/found")
def list_found_items(
    mine: bool = Query(default=False),
    category: str = Query(default=""),
    q: str = Query(default=""),
    user: Optional[dict] = Depends(get_optional_user),
    db: DatabaseConnection = Depends(get_db_dependency),
):
    return _list_items(db, "found_items", "found", mine, category, q, user)


@router.post("/found", status_code=status.HTTP_201_CREATED)
async def create_found_item(
    item_name: str = Form(...),
    category: str = Form(default=""),
    location: str = Form(...),
    phone: str = Form(...),
    found_date: str = Form(...),
    description: str = Form(default=""),
    image: Optional[UploadFile] = File(default=None),
    user: dict = Depends(get_current_user),
    db: DatabaseConnection = Depends(get_db_dependency),
):
    _validate_fields(item_name, location, phone, found_date, "found date")
    image_filename = await _save_upload(image)

    try:
        if _has_phone_column(db, "found_items"):
            cursor = db.execute(
                """
                INSERT INTO found_items
                (user_id, item_name, category, location, found_date, description, image, phone, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'found')
                """,
                (user["id"], item_name.strip(), category.strip(), location.strip(), found_date.strip(), description.strip(), image_filename, phone.strip()),
            )
        else:
            cursor = db.execute(
                """
                INSERT INTO found_items
                (user_id, item_name, category, location, found_date, description, image, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'found')
                """,
                (user["id"], item_name.strip(), category.strip(), location.strip(), found_date.strip(), description.strip(), image_filename),
            )
        new_id = cursor.lastrowid
        cursor.close()
        db.commit()
        return {"item": serialize_item(get_item_row(db, "found_items", new_id))}
    except Exception as exc:
        if image_filename:
            delete_uploaded_file(image_filename, UPLOAD_FOLDER)
        raise HTTPException(status_code=500, detail=f"Unable to report found item: {exc}")


@router.get("/found/{item_id}")
def get_found_item(item_id: int, db: DatabaseConnection = Depends(get_db_dependency)):
    row = get_item_row(db, "found_items", item_id)
    if not row:
        raise HTTPException(status_code=404, detail="Found item not found.")
    return {"item": serialize_item(row)}


@router.put("/found/{item_id}")
async def update_found_item(
    item_id: int,
    item_name: str = Form(...),
    category: str = Form(default=""),
    location: str = Form(...),
    phone: str = Form(...),
    found_date: str = Form(...),
    description: str = Form(default=""),
    image: Optional[UploadFile] = File(default=None),
    user: dict = Depends(get_current_user),
    db: DatabaseConnection = Depends(get_db_dependency),
):
    existing = get_item_row(db, "found_items", item_id, user_id=user["id"])
    if not existing:
        raise HTTPException(status_code=404, detail="Found item not found.")

    _validate_fields(item_name, location, phone, found_date, "found date")
    old_image = existing.get("image")
    new_image = await _save_upload(image) or old_image

    try:
        if _has_phone_column(db, "found_items"):
            cursor = db.execute(
                """
                UPDATE found_items
                SET item_name = ?, category = ?, location = ?, found_date = ?,
                    description = ?, image = ?, phone = ?
                WHERE id = ? AND user_id = ?
                """,
                (item_name.strip(), category.strip(), location.strip(), found_date.strip(), description.strip(), new_image, phone.strip(), item_id, user["id"]),
            )
        else:
            cursor = db.execute(
                """
                UPDATE found_items
                SET item_name = ?, category = ?, location = ?, found_date = ?,
                    description = ?, image = ?
                WHERE id = ? AND user_id = ?
                """,
                (item_name.strip(), category.strip(), location.strip(), found_date.strip(), description.strip(), new_image, item_id, user["id"]),
            )
        cursor.close()
        db.commit()
        if new_image != old_image and old_image:
            delete_uploaded_file(old_image, UPLOAD_FOLDER)
        return {"item": serialize_item(get_item_row(db, "found_items", item_id))}
    except Exception as exc:
        if new_image != old_image and new_image:
            delete_uploaded_file(new_image, UPLOAD_FOLDER)
        raise HTTPException(status_code=500, detail=f"Unable to update found item: {exc}")


@router.delete("/found/{item_id}")
def delete_found_item(
    item_id: int,
    user: dict = Depends(get_current_user),
    db: DatabaseConnection = Depends(get_db_dependency),
):
    existing = get_item_row(db, "found_items", item_id, user_id=user["id"])
    if not existing:
        raise HTTPException(status_code=404, detail="Found item not found.")

    cursor = db.execute(
        "DELETE FROM found_items WHERE id = ? AND user_id = ?",
        (item_id, user["id"]),
    )
    cursor.close()
    db.commit()
    if existing.get("image"):
        delete_uploaded_file(existing["image"], UPLOAD_FOLDER)
    return {"message": "Found item deleted successfully."}
