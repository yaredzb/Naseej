"""Choose the assistant behind /api/ai.

Every provider takes the user's message, the current design and the current
manufacturing step, and returns ``(reply_text, proposal_or_None)``. A proposal
is ``{"summary", "tool_calls", "new_params", "name"}`` where ``new_params`` is a
valid ``DesignParams`` dump. Use ``tools.plan`` to turn edits into tool calls so
the preview, apply and undo flow in the studio keeps working unchanged.

Select one with the ``AI_PROVIDER`` environment variable.
"""

import os
from typing import Protocol

from app.engine.params import DesignParams


class AIProvider(Protocol):
    name: str

    def respond(
        self, message: str, params: DesignParams, step: int
    ) -> tuple[str, dict | None]: ...


def _standin():
    from .providers.standin.provider import BuiltIn

    return BuiltIn()


def _dgx():
    from .providers.dgx import DGXProvider

    return DGXProvider()


def _gemini():
    from .providers.gemini import GeminiProvider

    return GeminiProvider()


PROVIDERS = {"standin": _standin, "dgx": _dgx, "gemini": _gemini}


def get_provider() -> AIProvider:
    key = os.getenv("AI_PROVIDER", "standin").strip().lower() or "standin"
    if key not in PROVIDERS:
        raise ValueError(
            f"AI_PROVIDER must be one of {', '.join(PROVIDERS)}, not {key!r}"
        )
    return PROVIDERS[key]()
