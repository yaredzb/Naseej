import numpy as np
from PIL import Image, ImageColor

from .params import YARNS


def suggest(image):
    rgb = image.convert("RGB")
    rgb.thumbnail((128, 128))
    lab = np.array(rgb.convert("LAB"), dtype=float)
    swatches = Image.new("RGB", (len(YARNS), 1))
    swatches.putdata([ImageColor.getrgb(hexcode) for hexcode in YARNS.values()])
    refs = np.asarray(swatches.convert("LAB"), dtype=float)[0]
    nearest = np.linalg.norm(lab[:, :, None] - refs, axis=-1).argmin(axis=-1)
    shares = np.bincount(nearest.ravel()) / nearest.size
    keys = [i for i in np.argsort(-shares, kind="stable") if shares[i] >= 0.05][:4]
    structured = all(
        lab.shape[d] > 1 and np.linalg.norm(np.diff(lab, axis=d), axis=-1).mean() > 12
        for d in (0, 1)
    )
    return {
        "palette": [list(YARNS)[i] for i in keys],
        "stripe_widths": [
            max(1, round(float(24 * shares[i] / shares[keys].sum()))) for i in keys
        ],
        "layout": "checks" if structured else "weft_stripes",
    }
