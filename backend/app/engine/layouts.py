from .params import Band, DesignParams, Settings


def mirrored(bands: list[Band]) -> list[Band]:
    """Reflect a repeat about its end bands: A B C becomes A B C B."""
    return bands + bands[-2:0:-1]


def unit(bands: list[Band], mirror: bool) -> list[int]:
    threads = []
    for band in mirrored(bands) if mirror else bands:
        threads.extend([band.colour] * band.width)
    return threads


def generate(s: Settings):
    def sequence(axis, n):
        if s.layout == "bands":
            bands = (s.weft_bands if axis == "weft" else None) or s.warp_bands
            repeat = unit(bands, s.mirror)
            return [repeat[i % len(repeat)] for i in range(n)]
        if s.layout not in ("checks", axis + "_stripes"):
            return [0] * n
        values = []
        i = 0
        while len(values) < n:
            values.extend(
                [i % len(s.palette)] * s.stripe_widths[i % len(s.stripe_widths)]
            )
            i += 1
        return values[:n]

    return DesignParams(
        **s.model_dump(include=set(Settings.model_fields)),
        warp_sequence=sequence("warp", s.ends),
        weft_sequence=sequence("weft", s.picks),
    )
