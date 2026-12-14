from pydantic import BaseModel, ConfigDict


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
