import os
import secrets
from pathlib import Path

production = os.getenv("ENVIRONMENT") == "production"
secret = (
    os.environ["SECRET_KEY"]
    if production
    else os.getenv("SECRET_KEY") or secrets.token_hex(32)
)
base = (
    os.environ["BASE_URL"]
    if production
    else os.getenv("BASE_URL", "http://localhost:8000")
)
uploads = Path(os.getenv("UPLOAD_DIR", "data/uploads"))
database = os.getenv("DATABASE_URL", "sqlite:///./data/naseej.db")
