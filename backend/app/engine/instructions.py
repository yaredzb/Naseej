from itertools import groupby

from .yarn import estimate


def row_start(row):
    return "under" if row % 2 else "over"


def steps(p):
    out = []

    def add(kind, title, detail, rows=None, ends=None):
        out.append(
            {
                "id": len(out),
                "kind": kind,
                "title": title,
                "detail": detail,
                "rows": rows,
                "ends": ends,
            }
        )

    amounts = ", ".join(f"{v['total_m']} m {k}" for k, v in estimate(p).items())
    add(
        "materials",
        "Prepare yarn",
        f"{p.width_cm:g} × {p.length_cm:g} cm · {p.ends} ends. Estimate including spare: {amounts}.",
    )
    for axis, seq in [("ends", p.warp_sequence), ("rows", p.weft_sequence)]:
        first = 1
        for i, run in groupby(seq):
            last = first + len(list(run)) - 1
            colour = p.palette[i]
            span = str(first) if first == last else f"{first}–{last}"
            if axis == "ends":
                add(
                    "warp",
                    f"Ends {span} · {colour}",
                    f"Thread {last - first + 1} {colour} ends from left to right. Maintain even tension.",
                    ends=[first, last],
                )
            else:
                add(
                    "weave",
                    f"Rows {span} · {colour}",
                    f"Row {first}: pass the {colour} weft {row_start(first)} the leftmost warp. Alternate at each crossing. Reverse the pattern each row and beat gently.",
                    rows=[first, last],
                )
            first = last + 1
    add(
        "finish",
        "Finish the piece",
        "Secure the last rows, remove from the loom and tie off loose ends.",
    )
    return out
