import secrets
from io import BytesIO

from app.core.config import uploads
from app.core.db import owned
from app.engine.palette import suggest
from fastapi import HTTPException
from PIL import Image, ImageOps

from .models import Asset


def store(db, user, raw, kind):
    if len(raw) > 8 * 1024**2:
        raise HTTPException(413, "Use an image up to 8 MB")
    name = secrets.token_hex(16) + ".jpg"
    try:
        image = Image.open(BytesIO(raw), formats=["JPEG", "PNG", "WEBP"])
        if image.width * image.height > 32000000:
            raise HTTPException(413, "Image dimensions too large")
        image.thumbnail((4096, 4096))
        image = ImageOps.exif_transpose(image).convert("RGB")
        image.info.clear()
    except (ValueError, OSError, SyntaxError, Image.DecompressionBombError) as exc:
        raise HTTPException(422, "Use a JPEG, PNG or WebP image") from exc
    image.save(uploads / name, quality=92)
    a = Asset(owner_id=user.id, stored_name=name, kind=kind)
    db.add(a)
    db.flush()
    return a.id, suggest(image)


def upload(db, user, file):
    aid, suggestion = store(db, user, file.file.read(8388609), "reference")
    db.commit()
    return {"id": aid, "suggestion": suggestion}


def publish(db, user, aid):
    a = owned(db, Asset, aid, user)
    if a.kind != "product_photo":
        raise HTTPException(422, "Product photo required")
    a.published = True


def read(db, req, aid):
    a = db.get(Asset, aid)
    if not a or (not a.published and a.owner_id != req.session.get("id")):
        raise HTTPException(404, "Image unavailable")
    return uploads / a.stored_name


def avatar_visibility(db, user_id, aid, visible):
    if aid is None:
        return
    a = db.get(Asset, aid)
    if not a or a.owner_id != user_id or a.kind not in ("reference", "avatar"):
        raise HTTPException(404, "Photo unavailable")
    a.kind = "avatar"
    a.published = visible
