from .params import DesignParams, Settings


def generate(s: Settings):
    def sequence(axis, n):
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
