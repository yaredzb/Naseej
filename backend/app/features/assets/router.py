from app.core.db import Db
from app.features.auth.service import Current
from fastapi import APIRouter, Request, UploadFile
from fastapi.responses import FileResponse

from . import service

router = APIRouter(prefix="/assets")


@router.post("")
def upload(db: Db, user: Current, file: UploadFile):
    return service.upload(db, user, file)


@router.get("/{aid}")
def read(db: Db, req: Request, aid: int):
    return FileResponse(
        service.read(db, req, aid), headers={"Cache-Control": "private, no-store"}
    )
