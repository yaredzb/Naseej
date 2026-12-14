from typing import Protocol


class AIProvider(Protocol):
    name: str

    def respond(self, message, params, step): ...


def get_provider() -> AIProvider:
    from .providers.standin.provider import BuiltIn

    return BuiltIn()
