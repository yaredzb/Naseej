from app.core.db import Db
from app.features.auth.service import Current
from fastapi import APIRouter

from .schemas import Preferences, ProfileData
from .service import preferences, profile

router = APIRouter()


@router.get("/profile")
def get(user: Current, db: Db):
    return profile(db, user.id)


@router.put("/profile")
def put(user: Current, db: Db, data: ProfileData):
    return profile(db, user.id, data)


@router.get("/settings")
def read_settings(user: Current, db: Db) -> Preferences:
    return preferences(db, user.id)


@router.put("/settings")
def write_settings(user: Current, db: Db, data: Preferences) -> Preferences:
    return preferences(db, user.id, data)
