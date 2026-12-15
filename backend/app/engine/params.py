from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

# Naturally dyed and undyed wool tones. The first seven keep their original
# names and values so existing designs are unchanged.
YARNS = {
    # Reds
    "madder": "#A33A2C",
    "rust": "#B5582F",
    "rose": "#C98A82",
    # Yellows and browns
    "saffron": "#D19A33",
    "ochre": "#A27531",
    "camel": "#C2A27A",
    "brown": "#6A4A33",
    # Blues and greens
    "indigo": "#2F4A6D",
    "sky": "#7FA1BE",
    "teal": "#2F6B6A",
    "olive": "#6B6E3A",
    "sage": "#9AA586",
    # Neutrals
    "natural": "#E6DCC8",
    "white": "#F5F1E8",
    "grey": "#9C978E",
    "charcoal": "#45413D",
    "black": "#23201D",
}
MAX_COLOURS = 8


class Band(BaseModel):
    """A run of threads in one colour. ``colour`` indexes the palette."""

    model_config = ConfigDict(extra="forbid", strict=True)
    colour: int = Field(ge=0, lt=MAX_COLOURS)
    width: int = Field(ge=1, le=64)


Bands = Annotated[list[Band], Field(min_length=1, max_length=64)]


class Settings(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    palette: list[str] = Field(min_length=1, max_length=MAX_COLOURS)
    layout: Literal["plain", "warp_stripes", "weft_stripes", "checks", "bands"]
    stripe_widths: list[Annotated[int, Field(ge=1, le=64)]] = Field(
        min_length=1, max_length=480
    )
    width_cm: float = Field(ge=5, le=60)
    length_cm: float = Field(ge=5, le=120)
    threads_per_cm: float = Field(ge=2, le=8)
    # Used when layout is "bands". weft_bands None means the weft repeats the
    # warp. mirror reflects each repeat about its last band, as in a tartan
    # sett: A B C becomes A B C B.
    warp_bands: Bands | None = None
    weft_bands: Bands | None = None
    mirror: bool = False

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
        if self.layout == "bands" and not self.warp_bands:
            raise ValueError("bands layout needs warp_bands")
        for band in (self.warp_bands or []) + (self.weft_bands or []):
            if band.colour >= len(self.palette):
                raise ValueError(
                    f"band colour must be from 0 to {len(self.palette) - 1}"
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
