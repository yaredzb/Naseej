from app.core.db import Base
from sqlalchemy import JSON, Column, ForeignKey, Integer


class Profile(Base):
    __tablename__ = "profiles"
    user_id = Column(Integer, ForeignKey("users.id"), primary_key=True)
    data = Column(JSON)


class StudioSettings(Base):
    __tablename__ = "studio_settings"
    user_id = Column(Integer, ForeignKey("users.id"), primary_key=True)
    data = Column(JSON, nullable=False)
