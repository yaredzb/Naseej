import re

from app.engine.instructions import row_start, steps

from ...tools import plan
from .parser import parse


class BuiltIn:
    name = "Built-in assistant"

    def respond(self, message, params, step):
        if row := re.search(r"row\s*(\d{1,5})", message.lower()):
            n = int(row[1])
            if not 1 <= n <= params.picks:
                return f"Choose row 1 to {params.picks}.", None
            return (
                f"Row {n}: use {params.palette[params.weft_sequence[n - 1]]}. Pass the weft {row_start(n)} the leftmost warp, then alternate at each crossing.",
                None,
            )
        if "step" in message.lower():
            items = steps(params)
            return items[min(step + int("next" in message.lower()), len(items) - 1)][
                "detail"
            ], None
        edits = parse(message, params)
        if not edits:
            return (
                "Try “red and black checks 40 by 60 cm”, “make it wider” or “explain row 3”.",
                None,
            )
        calls, p = plan(params, edits)
        title = (
            " and ".join(p.palette)
            + " "
            + p.layout.replace("_", " ").replace("bands", "pattern")
        )
        summary = f"{title.capitalize()}, {p.width_cm:g} × {p.length_cm:g} cm. Applying regenerates threads and resets progress."
        return summary, {
            "summary": summary,
            "tool_calls": calls,
            "new_params": p.model_dump(),
            "name": title.capitalize(),
        }
