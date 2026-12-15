"""Placeholder for Google Gemini. See provider.py for the contract."""


class GeminiProvider:
    # Shown in Settings so testers know which engine answered.
    name = "Gemini"

    def respond(self, message, params, step):
        raise NotImplementedError(
            "GeminiProvider is not connected yet. Set AI_PROVIDER=standin."
        )
