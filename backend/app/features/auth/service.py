from typing import Annotated

from app.core.db import Db
from app.core.security import attempts, check
from fastapi import Depends, HTTPException, Request
from passlib.hash import bcrypt_sha256
from sqlalchemy.exc import IntegrityError

from .models import User


def current(req: Request, db: Db):
    uid = req.session.get("id")
    if not uid or not (user := db.get(User, uid)):
        raise HTTPException(401, "Sign in to continue")
    return user


Current = Annotated[User, Depends(current)]


def info(user):
    return {
        "id": user.id,
        "email": user.email,
        "account_type": user.account_type,
        "language": user.language,
    }


def authenticate(data, req, db, register=False):
    email = data.email.lower()
    if register:
        user = User(
            email=email,
            password_hash=bcrypt_sha256.hash(data.password),
            account_type=data.account_type,
        )
        db.add(user)
        try:
            db.commit()
        except IntegrityError as exc:
            raise HTTPException(409, "Email already registered") from exc
    else:
        key = (email, req.client.host)
        check(key)
        user = db.query(User).filter_by(email=email).first()
        if not user or not bcrypt_sha256.verify(data.password, user.password_hash):
            raise HTTPException(401, "Invalid email or password")
        attempts.pop(key, None)
    req.session.clear()
    req.session["id"] = user.id
    return info(user)
