from app.core.db import Base
from sqlalchemy import JSON, Column, DateTime, ForeignKey, Integer, String, func


class Project(Base):
    __tablename__ = "projects"
    id = Column(Integer, primary_key=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String)
    params = Column(JSON)
    stage = Column(String, default="design")
    progress_step = Column(Integer, default=0)
    parent_project_id = Column(Integer, ForeignKey("projects.id", ondelete="SET NULL"))
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
