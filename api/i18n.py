import json
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Cookie, Query, Response

from api.schemas import LanguageRequest
from config import DEFAULT_LANGUAGE, LANGUAGES, RTL_LANGUAGES

router = APIRouter(prefix="/api/i18n", tags=["i18n"])

TRANSLATIONS_DIR = Path(__file__).resolve().parent.parent / "translations"
LANG_COOKIE_NAME = "preferred_language"


def _load_translations(lang: str) -> tuple[str, dict]:
    if lang not in LANGUAGES:
        lang = DEFAULT_LANGUAGE
    file_path = TRANSLATIONS_DIR / f"{lang}.json"
    if not file_path.exists():
        file_path = TRANSLATIONS_DIR / f"{DEFAULT_LANGUAGE}.json"
    try:
        with open(file_path, "r", encoding="utf-8") as fh:
            return lang, json.load(fh)
    except Exception:
        return lang, {}


@router.get("")
def get_i18n(
    lang: Optional[str] = Query(default=None),
    cookie_lang: Optional[str] = Cookie(default=None, alias=LANG_COOKIE_NAME),
):
    requested = lang or cookie_lang or DEFAULT_LANGUAGE
    language, translations = _load_translations(requested)
    direction = "rtl" if language in RTL_LANGUAGES else "ltr"
    return {
        "language": language,
        "direction": direction,
        "languages": LANGUAGES,
        "translations": translations,
    }


@router.post("/language")
def set_language(body: LanguageRequest, response: Response):
    language, translations = _load_translations(body.language)
    direction = "rtl" if language in RTL_LANGUAGES else "ltr"
    response.set_cookie(
        key=LANG_COOKIE_NAME,
        value=language,
        samesite="lax",
        max_age=365 * 24 * 60 * 60,
        path="/",
    )
    return {
        "language": language,
        "direction": direction,
        "translations": translations,
    }
