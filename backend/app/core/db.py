from typing import Annotated

from fastapi import Depends, HTTPException
from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, Session

from .config import database


class Base(DeclarativeBase):
    pass


engine = create_engine(database, connect_args={"check_same_thread": False})


@event.listens_for(engine, "connect")
def connect(conn, _):
    conn.execute("pragma foreign_keys=ON")
    conn.execute("pragma journal_mode=WAL")


def session():
    with Session(engine, expire_on_commit=False) as db:
        yield db


Db = Annotated[Session, Depends(session)]


def owned(db, model, key, user):
    record = db.get(model, key)
    if not record or record.owner_id != user.id:
        raise HTTPException(404, "Record unavailable")
    return record
