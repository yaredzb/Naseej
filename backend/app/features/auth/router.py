from app.core.db import Db
from fastapi import APIRouter, Request

from .schemas import Login, Registration
from .service import Current, authenticate, info

router = APIRouter(prefix="/auth")


@router.post("/register")
def register(data: Registration, req: Request, db: Db):
    return authenticate(data, req, db, True)


@router.post("/login")
def login(data: Login, req: Request, db: Db):
    return authenticate(data, req, db)


@router.post("/logout")
def logout(req: Request):
    req.session.clear()
    return {}


@router.get("/me")
def me(user: Current):
    return info(user)
