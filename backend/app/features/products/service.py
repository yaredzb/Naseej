import secrets
from datetime import UTC, datetime

from app.core import config
from app.core.db import owned
from app.engine import qr
from app.features.assets import service as assets
from app.features.profiles.service import public
from app.features.projects import service as projects
from fastapi import HTTPException
from fastapi.responses import Response
from sqlalchemy.exc import IntegrityError

from .models import Product


def listing(db, user):
    return db.query(Product).filter_by(owner_id=user.id).all()


def reserve(db, user, pid):
    if user.account_type != "business":
        raise HTTPException(403, "Business account required")
    p = projects.get(db, user, pid)
    item = Product(
        owner_id=user.id,
        project_id=p.id,
        slug=secrets.token_urlsafe(6),
        name=p.name,
        params=p.params,
    )
    db.add(item)
    try:
        db.commit()
    except IntegrityError as exc:
        raise HTTPException(409, "Product already reserved") from exc
    return item


def draft(db, user, pid):
    item = owned(db, Product, pid, user)
    if item.status != "draft":
        raise HTTPException(409, "Product already published")
    return item


def photo(db, user, pid, file):
    item = draft(db, user, pid)
    aid, _ = assets.store(db, user, file.file.read(8388609), "product_photo")
    item.photos = [*item.photos, aid]
    item.verified = False
    db.commit()
    return item


def update(db, user, pid, data):
    item = draft(db, user, pid)
    if data.verified and not item.photos:
        raise HTTPException(422, "Add a finished photo first")
    item.story = data.story
    item.verified = data.verified
    db.commit()
    return item


def publish(db, user, pid):
    item = draft(db, user, pid)
    if not item.verified or not item.photos:
        raise HTTPException(422, "Confirm the finished piece first")
    p = projects.get(db, user, item.project_id)
    item.name, item.params = p.name, p.params
    item.status = "published"
    item.published_at = datetime.now(UTC)
    for aid in item.photos:
        assets.publish(db, user, aid)
    db.commit()
    return item


def download(db, user, pid, kind):
    item = owned(db, Product, pid, user)
    if kind == "label":
        fields = public(db, user.id)
        return Response(
            qr.label(
                pid,
                item.name,
                fields.get("business_name") or fields.get("display_name", ""),
            ),
            media_type="text/html",
        )
    if kind not in ["qr.svg", "qr.png"]:
        raise HTTPException(404)
    fmt = kind[3:]
    return Response(
        qr.render(config.base, item.slug, fmt),
        media_type="image/png" if fmt == "png" else "image/svg+xml",
    )


def lookup(db, slug):
    item = db.query(Product).filter_by(slug=slug, status="published").first()
    if not item:
        raise HTTPException(404, "Product not found")
    return {
        "name": item.name,
        "story": item.story,
        "photos": item.photos,
        "params": item.params,
        "maker": public(db, item.owner_id),
    }


def copy(db, user, slug):
    d = lookup(db, slug)
    return projects.save(db, user, projects.Design(name=d["name"], params=d["params"]))
