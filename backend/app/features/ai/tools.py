from app.engine.layouts import generate
from app.engine.params import Settings


def plan(p, edits):
    calls = []
    for name, keys in [
        ("set_palette", ["palette"]),
        ("set_layout", ["layout", "stripe_widths", "warp_bands", "weft_bands"]),
        ("set_size", ["width_cm", "length_cm", "threads_per_cm"]),
    ]:
        args = {k: edits[k] for k in keys if k in edits}
        if args:
            calls.append({"name": name, "arguments": args})
    settings = Settings(**p.model_dump(include=set(Settings.model_fields)))
    for call in calls:
        settings = Settings(**fit({**settings.model_dump(), **call["arguments"]}))
    return calls, generate(settings)


def fit(values):
    """Keep band colours inside a palette that may have shrunk."""
    size = len(values["palette"])
    for key in ("warp_bands", "weft_bands"):
        if values.get(key):
            values[key] = [
                {**band, "colour": band["colour"] % size} for band in values[key]
            ]
    return values
