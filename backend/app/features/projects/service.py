from app.core.db import owned
from app.engine.instructions import steps
from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError

from .models import Project
from .schemas import Design


def get(db, user, pid):
    return owned(db, Project, pid, user)


def listing(db, user):
    return (
        db.query(Project)
        .filter_by(owner_id=user.id)
        .order_by(Project.updated_at.desc())
        .all()
    )


def save(db, user, data, pid=None, parent=None):
    if data.stage == "publish" and user.account_type != "business":
        raise HTTPException(403, "Business account required")
    if data.progress_step >= len(steps(data.params)):
        raise HTTPException(422, "Invalid step")
    project = (
        get(db, user, pid)
        if pid
        else Project(owner_id=user.id, parent_project_id=parent)
    )
    for key, val in data.model_dump().items():
        setattr(project, key, val)
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


def duplicate(db, user, pid):
    p = get(db, user, pid)
    return save(
        db, user, Design(name=p.name[:95] + " copy", params=p.params), parent=p.id
    )


def delete(db, user, pid):
    db.delete(get(db, user, pid))
    try:
        db.commit()
    except IntegrityError as exc:
        raise HTTPException(409, "A reserved product depends on this project") from exc
    return {}
