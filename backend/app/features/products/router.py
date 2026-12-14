from app.core.db import Db
from app.features.auth.service import Current
from fastapi import APIRouter, UploadFile
from pydantic import BaseModel, Field

from . import service


class Details(BaseModel):
    story: str = Field(max_length=3000)
    verified: bool


router = APIRouter()


@router.post("/projects/{pid}/product")
def reserve(db: Db, user: Current, pid: int):
    return service.reserve(db, user, pid)


@router.get("/products")
def listing(db: Db, user: Current):
    return service.listing(db, user)


@router.post("/products/{pid}/photos")
def photo(db: Db, user: Current, pid: int, file: UploadFile):
    return service.photo(db, user, pid, file)


@router.put("/products/{pid}")
def update(db: Db, user: Current, pid: int, data: Details):
    return service.update(db, user, pid, data)


@router.post("/products/{pid}/publish")
def publish(db: Db, user: Current, pid: int):
    return service.publish(db, user, pid)


@router.get("/products/{pid}/{kind}")
def download(db: Db, user: Current, pid: int, kind: str):
    return service.download(db, user, pid, kind)
