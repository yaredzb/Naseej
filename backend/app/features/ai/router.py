import asyncio
import json

from app.core.db import Db
from app.engine.layouts import generate
from app.engine.params import DesignParams, Settings
from app.features.auth.service import Current
from app.features.projects.service import get
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field, ValidationError

from .provider import get_provider


class Message(BaseModel):
    message: str = Field(min_length=1, max_length=1500)
    progress_step: int | None = Field(default=None, ge=0)
    project_id: int | None = None
    params: DesignParams | None = None


router = APIRouter(prefix="/ai")


@router.get("/status")
def status(user: Current):
    return {"name": get_provider().name}


@router.post("/agent")
@router.post("/compose")
def reply(user: Current, db: Db, data: Message):
    p = get(db, user, data.project_id) if data.project_id else None
    params = data.params or (
        DesignParams(**p.params)
        if p
        else generate(
            Settings(
                layout="checks",
                palette=["madder", "natural"],
                width_cm=30,
                length_cm=45,
                threads_per_cm=4,
                stripe_widths=[8, 4],
            )
        )
    )
    try:
        text, proposal = get_provider().respond(
            data.message,
            params,
            data.progress_step
            if data.progress_step is not None
            else (p.progress_step if p else 0),
        )
    except ValidationError as exc:
        text, proposal = (
            str(exc.errors()[0]["loc"][0]) + ": " + exc.errors()[0]["msg"],
            None,
        )
    return StreamingResponse(events(text, proposal), media_type="text/event-stream")


async def events(text, proposal):
    for word in text.split():
        yield "event: token\ndata: " + json.dumps({"text": word + " "}) + "\n\n"
        await asyncio.sleep(0.025)
    if proposal:
        yield "event: proposal\ndata: " + json.dumps(proposal) + "\n\n"
    yield "event: done\ndata: {}\n\n"
