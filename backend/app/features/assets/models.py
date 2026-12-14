from app.core.db import Base
from sqlalchemy import Boolean, Column, ForeignKey, Integer, String


class Asset(Base):
    __tablename__ = "assets"
    id = Column(Integer, primary_key=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    stored_name = Column(String)
    kind = Column(String)
    published = Column(Boolean, default=False)
