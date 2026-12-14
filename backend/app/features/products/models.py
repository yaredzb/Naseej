from app.core.db import Base
from sqlalchemy import JSON, Boolean, Column, DateTime, ForeignKey, Integer, String


class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey("projects.id"), unique=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    slug = Column(String, unique=True)
    status = Column(String, default="draft")
    name = Column(String)
    params = Column(JSON)
    photos = Column(JSON, default=list)
    story = Column(String, default="")
    verified = Column(Boolean, default=False)
    published_at = Column(DateTime)
