from fastapi import APIRouter, Depends

from api.deps import get_current_user, serialize_item
from api.items import get_item_row
from config import MAX_MATCHES
from database.db import DatabaseConnection, get_db_dependency
from services.matching import find_all_matches

router = APIRouter(prefix="/api", tags=["matches"])


def _hydrate_matches(db: DatabaseConnection, raw_matches: list, limit: int) -> list:
    hydrated = []
    for raw in raw_matches[:limit]:
        similarity = float(raw.get("similarity", raw.get("score", 0)) or 0)
        similarity = max(0.0, min(similarity, 100.0))

        lost_id = raw.get("lost_id") or (raw.get("lost_item") or {}).get("id")
        found_id = raw.get("found_id") or (raw.get("found_item") or {}).get("id")

        lost_row = get_item_row(db, "lost_items", lost_id) if lost_id else None
        found_row = get_item_row(db, "found_items", found_id) if found_id else None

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
            "lost_item": serialize_item(lost_row),
            "found_item": serialize_item(found_row),
            "similarity": round(similarity, 2),
            "match_level": match_level,
            "match_label": match_label,
        })
    return hydrated


@router.get("/home")
def get_home(db: DatabaseConnection = Depends(get_db_dependency)):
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
        raw = find_all_matches(lost_items, found_items)
        smart_matches = _hydrate_matches(db, raw, limit=6)

    return {
        "lost_items": [serialize_item(item) for item in lost_items],
        "found_items": [serialize_item(item) for item in found_items],
        "smart_matches": smart_matches,
    }


@router.get("/dashboard")
def get_dashboard(
    user: dict = Depends(get_current_user),
    db: DatabaseConnection = Depends(get_db_dependency),
):
    lost_cursor = db.execute(
        """
        SELECT lost_items.*, users.name AS reporter_name
        FROM lost_items
        LEFT JOIN users ON lost_items.user_id = users.id
        WHERE lost_items.user_id = ?
        ORDER BY lost_items.created_at DESC
        """,
        (user["id"],),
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
        (user["id"],),
    )
    found_items = found_cursor.fetchall()
    found_cursor.close()

    return {
        "user": user,
        "lost_items": [serialize_item(item) for item in lost_items],
        "found_items": [serialize_item(item) for item in found_items],
    }


@router.get("/matches")
def get_matches(
    _user: dict = Depends(get_current_user),
    db: DatabaseConnection = Depends(get_db_dependency),
):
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

    return {"matches": _hydrate_matches(db, raw_matches, limit=MAX_MATCHES)}
