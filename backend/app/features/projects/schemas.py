from typing import Literal

from app.engine.params import DesignParams
from pydantic import BaseModel, Field


class Design(BaseModel):
    name: str = Field(min_length=1, max_length=100, pattern=r"\S")
    params: DesignParams
    stage: Literal["design", "manufacture", "publish"] = "design"
    progress_step: int = Field(ge=0, default=0)
