import re

words = {
    "red": "madder",
    "crimson": "madder",
    "madder": "madder",
    "rust": "rust",
    "orange": "rust",
    "terracotta": "rust",
    "rose": "rose",
    "pink": "rose",
    "yellow": "saffron",
    "gold": "saffron",
    "saffron": "saffron",
    "ochre": "ochre",
    "mustard": "ochre",
    "camel": "camel",
    "tan": "camel",
    "beige": "camel",
    "brown": "brown",
    "blue": "indigo",
    "indigo": "indigo",
    "navy": "indigo",
    "sky": "sky",
    "teal": "teal",
    "turquoise": "teal",
    "green": "olive",
    "olive": "olive",
    "sage": "sage",
    "mint": "sage",
    "cream": "natural",
    "natural": "natural",
    "sand": "natural",
    "white": "white",
    "grey": "grey",
    "gray": "grey",
    "silver": "grey",
    "charcoal": "charcoal",
    "black": "black",
    "dark": "black",
}


def parse(text, p):
    s = " ".join(text.lower().split())
    for i, w in enumerate(
        [
            "ten",
            "twenty",
            "thirty",
            "forty",
            "fifty",
            "sixty",
            "seventy",
            "eighty",
            "ninety",
        ],
        1,
    ):
        s = re.sub(r"\b" + w + r"\b", str(10 * i), s)
    edits = {}
    colours = list(
        dict.fromkeys(words[k] for k in re.findall("[a-z]+", s) if k in words)
    )
    if colours:
        edits["palette"] = colours[:8]
    layouts = re.findall(
        r"\b(checks?|checked|plaid|grid|plain|solid|(?:vertical |horizontal )?stripes?)\b",
        s,
    )
    if layouts:
        k = layouts[-1]
        edits["layout"] = (
            ("warp_stripes" if "vertical" in k else "weft_stripes")
            if "stripe" in k
            else "plain"
            if k in ("plain", "solid")
            else "checks"
        )
    for key, positive, negative in [
        ("width_cm", "wider", "narrower"),
        ("length_cm", "longer", "shorter"),
    ]:
        if positive in s or negative in s:
            edits[key] = round(getattr(p, key) * (1.25 if positive in s else 0.8), 2)
    if "thicker" in s or "thinner" in s:
        scale = 1.5 if "thicker" in s else 0.67

        def resize(n):
            return max(1, min(64, round(n * scale)))

        edits["stripe_widths"] = [resize(n) for n in p.stripe_widths]
        if p.layout == "bands" and "layout" not in edits:
            for key in ("warp_bands", "weft_bands"):
                if bands := getattr(p, key):
                    edits[key] = [
                        {"colour": b.colour, "width": resize(b.width)} for b in bands
                    ]
    sizes = re.findall(r"(\d+(?:\.\d+)?)\s*(?:x|by|×)\s*(\d+(?:\.\d+)?)", s)
    if sizes:
        edits["width_cm"], edits["length_cm"] = map(float, sizes[-1])
    return edits
