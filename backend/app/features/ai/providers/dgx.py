"""Placeholder for the DGX-hosted model. See provider.py for the contract."""


class DGXProvider:
    # Shown in Settings so testers know which engine answered.
    name = "DGX model"

    def respond(self, message, params, step):
        raise NotImplementedError(
            "DGXProvider is not connected yet. Set AI_PROVIDER=standin."
        )
