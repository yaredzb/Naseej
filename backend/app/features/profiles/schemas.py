from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ProfileData(BaseModel):
    model_config = ConfigDict(str_max_length=1200, extra="forbid")
    avatar_asset_id: int | None = None
    display_name: str = ""
    location: str = ""
    business_name: str = ""
    experience_level: str = ""
    interests: str = ""
    craft: str = ""
    techniques: str = ""
    description: str = ""
    contact_links: str = ""
    public_fields: list[str] = []


class Preferences(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    pattern: Literal[
        "gingham",
        "windowpane",
        "plaid",
        "log-cabin",
        "hairline",
        "pinstripe",
        "graded",
        "banded",
    ] = "gingham"
    width_cm: float = Field(default=30, ge=5, le=60)
    length_cm: float = Field(default=45, ge=5, le=120)
    threads_per_cm: float = Field(default=4, ge=2, le=8)
    autosave_ms: Literal[1500, 3000, 5000] = 1500
    texture: bool = True
    streaming: bool = True
