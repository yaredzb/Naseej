from app.engine.params import DesignParams
from app.features.auth.service import Current
from fastapi import APIRouter

from .service import preview

router = APIRouter()


@router.post("/design/preview")
def design(user: Current, data: DesignParams):
    return preview(data)
