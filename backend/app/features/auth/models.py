from app.core.db import Base
from sqlalchemy import Column, DateTime, Integer, String, func


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String, unique=True)
    password_hash = Column(String)
    account_type = Column(String)
    language = Column(String, default="en")
    created_at = Column(DateTime, server_default=func.now())
