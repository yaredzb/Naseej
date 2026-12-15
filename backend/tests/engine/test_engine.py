import json
from io import BytesIO
from pathlib import Path

import pytest
from app.engine.instructions import row_start, steps
from app.engine.layouts import generate
from app.engine.palette import suggest
from app.engine.params import YARNS, Band, DesignParams, Settings
from app.engine.qr import render
from app.engine.weave import weave
from app.engine.yarn import estimate
from PIL import Image


def sample(layout="checks", width=5):
    return generate(
        Settings(
            layout=layout,
            width_cm=width,
            length_cm=5,
            threads_per_cm=2,
            palette=["madder", "black"],
            stripe_widths=[2, 1],
        )
    )


def banded():
    base = {
        "layout": "bands",
        "width_cm": 5,
        "length_cm": 5,
        "threads_per_cm": 2,
        "palette": ["madder", "black", "natural"],
        "stripe_widths": [1],
    }
    warp = [Band(colour=0, width=2), Band(colour=1, width=1), Band(colour=2, width=3)]
    return [
        generate(Settings(**base, warp_bands=warp)),
        generate(Settings(**base, warp_bands=warp, mirror=True)),
        generate(
            Settings(**base, warp_bands=warp, weft_bands=[Band(colour=2, width=4)])
        ),
    ]


def test_bands():
    same, mirror, weft = banded()
    assert same.warp_sequence == [0, 0, 1, 2, 2, 2, 0, 0, 1, 2]
    assert same.weft_sequence == same.warp_sequence
    # A B C mirrors to A B C B, so the repeat is 2 + 1 + 3 + 1 threads.
    assert mirror.warp_sequence == [0, 0, 1, 2, 2, 2, 1, 0, 0, 1]
    assert weft.weft_sequence == [2] * 10
    assert weft.warp_sequence == same.warp_sequence
    with pytest.raises(ValueError):
        Settings(
            **{
                **same.model_dump(include=set(Settings.model_fields)),
                "palette": ["madder"],
            }
        )
    with pytest.raises(ValueError):
        Settings(
            **{
                **same.model_dump(include=set(Settings.model_fields)),
                "warp_bands": None,
            }
        )


def test_contract():
    cases = []
    for layout in ["plain", "checks", "weft_stripes", "warp_stripes"]:
        p = sample(layout)
        stripe = [0, 0, 1] * 3 + [0]
        assert p.warp_sequence == (
            stripe if layout in ["checks", "warp_stripes"] else [0] * 10
        )
        assert p.weft_sequence == (
            stripe if layout in ["checks", "weft_stripes"] else [0] * 10
        )
        up, c = weave(p)
        for r in range(10):
            for col in range(10):
                assert up[r, col] == ((r + col) % 2 == 0)
                assert c[r, col] == (
                    p.warp_sequence[col] if up[r, col] else p.weft_sequence[r]
                )
        cases.append({"params": p.model_dump(), "matrix": c.tolist()})
    for p in banded():
        cases.append({"params": p.model_dump(), "matrix": weave(p)[1].tolist()})
    path = Path(__file__).parents[1] / "fixtures/weave/cases.json"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(cases))
    assert json.loads(path.read_text()) == cases


def test_yarns_fixture():
    # The frontend reads this file to check its yarn colours match.
    path = Path(__file__).parents[1] / "fixtures/weave/yarns.json"
    if not path.exists():
        path.write_text(json.dumps(YARNS, indent=1))
    assert json.loads(path.read_text()) == YARNS


def test_steps():
    p = sample()
    assert [
        r for s in steps(p) if s["rows"] for r in range(s["rows"][0], s["rows"][1] + 1)
    ] == list(range(1, 11))
    assert row_start(1) == "under" and row_start(2) == "over"
    assert estimate(sample("plain"))["madder"]["total_m"] == 5
    assert estimate(sample("plain", 20))["madder"]["total_m"] > 5
    with pytest.raises(ValueError, match="width_cm"):
        sample(width=66)
    with pytest.raises(ValueError, match="weft_sequence"):
        DesignParams(**{**p.model_dump(), "weft_sequence": [2] * 10})


def test_images():
    img = Image.new("RGB", (20, 20), "#A33A2C")
    assert (
        suggest(img)
        == suggest(img.copy())
        == {"palette": ["madder"], "stripe_widths": [24], "layout": "weft_stripes"}
    )
    assert (
        Image.open(BytesIO(render("https://example.org", "foo", "png"))).width >= 1024
    )
    assert "<svg" in render("https://example.org", "foo", "svg")
