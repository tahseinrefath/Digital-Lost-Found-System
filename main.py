import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from api import auth, i18n, items, matches
from config import UPLOAD_FOLDER
from database.db import init_db


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Path(UPLOAD_FOLDER).mkdir(parents=True, exist_ok=True)
    try:
        init_db()
        print("MySQL database initialized successfully.")
    except Exception as error:
        print("Database initialization error:", error)
    yield


# Read allowed origins from env var (comma-separated) so production can
# override without touching code.  Falls back to localhost for local dev.
_raw_origins = os.environ.get(
    "ALLOWED_ORIGINS",
    "http://localhost:3000,http://127.0.0.1:3000",
)
ALLOWED_ORIGINS: list[str] = [o.strip() for o in _raw_origins.split(",") if o.strip()]

app = FastAPI(
    title="Digital Lost & Found API",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

static_dir = Path(__file__).resolve().parent / "static"
static_dir.mkdir(parents=True, exist_ok=True)
app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")

app.include_router(auth.router)
app.include_router(items.router)
app.include_router(matches.router)
app.include_router(i18n.router)


@app.get("/api/health", tags=["health"])
def health():
    return {"status": "ok"}
