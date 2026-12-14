from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

YARNS = {
    "black": "#23201D",
    "madder": "#A33A2C",
    "natural": "#E6DCC8",
    "indigo": "#2F4A6D",
    "saffron": "#D19A33",
    "olive": "#6B6E3A",
    "brown": "#6A4A33",
}


class Settings(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    palette: list[str] = Field(min_length=1, max_length=6)
    layout: Literal["plain", "warp_stripes", "weft_stripes", "checks"]
    stripe_widths: list[Annotated[int, Field(ge=1, le=64)]] = Field(
        min_length=1, max_length=480
    )
    width_cm: float = Field(ge=5, le=60)
    length_cm: float = Field(ge=5, le=120)
    threads_per_cm: float = Field(ge=2, le=8)

    @property
    def ends(self):
        return round(self.width_cm * self.threads_per_cm)

    @property
    def picks(self):
        return round(self.length_cm * self.threads_per_cm)

    @model_validator(mode="after")
    def colours(self):
        if (
            len(set(self.palette)) != len(self.palette)
            or not set(self.palette) <= YARNS.keys()
        ):
            raise ValueError(
                "palette must use distinct colours from " + ", ".join(YARNS)
            )
        return self


class DesignParams(Settings):
    warp_sequence: list[int]
    weft_sequence: list[int]

    @model_validator(mode="after")
    def sequences(self):
        for field, n in [("warp_sequence", self.ends), ("weft_sequence", self.picks)]:
            seq = getattr(self, field)
            if len(seq) != n or any(i < 0 or i >= len(self.palette) for i in seq):
                raise ValueError(
                    f"{field} needs {n} entries from 0 to {len(self.palette) - 1}"
                )
        return self
