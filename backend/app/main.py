from contextlib import asynccontextmanager
from pathlib import Path

from app.core import config
from app.core.db import Base, engine
from app.core.logging import failure, trace
from app.features.ai.provider import get_provider
from app.features.ai.router import router as ai
from app.features.assets.router import router as assets
from app.features.auth.router import router as auth
from app.features.design.router import router as design
from app.features.products.router import router as products
from app.features.profiles.router import router as profiles
from app.features.projects.router import router as projects
from app.features.public.router import router as public
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse
from starlette.exceptions import HTTPException
from starlette.middleware.sessions import SessionMiddleware


@asynccontextmanager
async def lifespan(app):
    get_provider()  # fail at start-up, not on first use, if AI_PROVIDER is wrong
    config.uploads.mkdir(exist_ok=True, parents=True)
    Base.metadata.create_all(engine)
    yield


app = FastAPI(lifespan=lifespan)
app.add_middleware(
    SessionMiddleware, secret_key=config.secret, https_only=config.production
)
app.middleware("http")(trace)


@app.exception_handler(HTTPException)
async def http_error(req, exc):
    return failure(req, exc.status_code, str(exc.detail))


@app.exception_handler(RequestValidationError)
async def invalid(req, exc):
    e = exc.errors()[0]
    return failure(req, 422, f"{e['loc'][-1]}: {e['msg']}")


for router in (ai, products, assets, public, auth, profiles, projects, design):
    app.include_router(router, prefix="/api")


@app.get("/api/health")
def health():
    return {"ok": True}


static = Path(__file__).parent / "static"


@app.get("/{path:path}")
def spa(path: str, request: Request):
    if path.startswith("api/"):
        raise HTTPException(404)
    file = (static / path).resolve()
    if file.is_relative_to(static.resolve()) and file.is_file():
        return FileResponse(file)
    if not (static / "index.html").exists():
        raise HTTPException(404, "Build the frontend first")
    return FileResponse(static / "index.html")
