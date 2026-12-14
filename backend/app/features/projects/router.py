from app.core.db import Db
from app.features.auth.service import Current
from fastapi import APIRouter

from . import service
from .schemas import Design

router = APIRouter(prefix="/projects")


@router.get("")
def listing(user: Current, db: Db):
    return service.listing(db, user)


@router.post("")
def create(user: Current, db: Db, data: Design):
    return service.save(db, user, data)


@router.get("/{pid}")
def get(pid: int, user: Current, db: Db):
    return service.get(db, user, pid)


@router.put("/{pid}")
def update(pid: int, user: Current, db: Db, data: Design):
    return service.save(db, user, data, pid)


@router.delete("/{pid}")
def delete(pid: int, user: Current, db: Db):
    return service.delete(db, user, pid)


@router.post("/{pid}/duplicate")
def duplicate(pid: int, user: Current, db: Db):
    return service.duplicate(db, user, pid)
