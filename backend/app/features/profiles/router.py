from app.core.db import Db
from app.features.auth.service import Current
from fastapi import APIRouter

from .schemas import ProfileData
from .service import profile

router = APIRouter()


@router.get("/profile")
def get(user: Current, db: Db):
    return profile(db, user.id)


@router.put("/profile")
def put(user: Current, db: Db, data: ProfileData):
    return profile(db, user.id, data)
