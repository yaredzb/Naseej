from app.core.db import Db
from app.features.auth.service import Current
from app.features.products.service import copy, lookup
from fastapi import APIRouter

router = APIRouter(prefix="/public/products")


@router.get("/{slug}")
def show(db: Db, slug: str):
    return lookup(db, slug)


@router.post("/{slug}/copy")
def duplicate(db: Db, user: Current, slug: str):
    return copy(db, user, slug)
