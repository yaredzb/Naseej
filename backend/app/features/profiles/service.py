from app.features.assets.service import avatar_visibility

from .models import Profile, StudioSettings
from .schemas import Preferences, ProfileData


def profile(db, user_id, data=None):
    item = db.get(Profile, user_id)
    if data:
        if item:
            avatar_visibility(db, user_id, item.data.get("avatar_asset_id"), False)
        avatar_visibility(
            db, user_id, data.avatar_asset_id, "avatar_asset_id" in data.public_fields
        )
        item = db.merge(Profile(user_id=user_id, data=data.model_dump()))
        db.commit()
    return item.data if item else ProfileData().model_dump()


def public(db, user_id):
    d = profile(db, user_id)
    return {
        k: d[k]
        for k in [
            "avatar_asset_id",
            "display_name",
            "location",
            "business_name",
            "craft",
            "techniques",
            "description",
            "contact_links",
        ]
        if k in d["public_fields"] and d.get(k)
    }


def preferences(db, user_id, data=None):
    if data is not None:
        db.merge(StudioSettings(user_id=user_id, data=data.model_dump()))
        db.commit()
        return data
    row = db.get(StudioSettings, user_id)
    return Preferences.model_validate(row.data) if row else Preferences()
