from app.engine.params import DesignParams
from app.features.ai.provider import get_provider


def test_assistant(client, design):
    p = DesignParams(**design["params"])
    _, v = get_provider().respond("red and black checks 40 by 60 cm", p, 0)
    assert [x["name"] for x in v["tool_calls"]] == [
        "set_palette",
        "set_layout",
        "set_size",
    ]
    assert v["new_params"]["width_cm"] == 40
    client.post(
        "/api/auth/register",
        json={
            "email": "ask@example.org",
            "password": "Testing123",
            "account_type": "student",
        },
    )
    stream = client.post("/api/ai/compose", json={"message": "make it wider"}).text
    assert (
        stream.index("event: token")
        < stream.index("event: proposal")
        < stream.index("event: done")
    )
    assert "37.5" in stream


def test_provider_switch(monkeypatch):
    import pytest

    monkeypatch.setenv("AI_PROVIDER", "standin")
    assert get_provider().name == "Built-in assistant"
    for key, name in [("dgx", "DGX model"), ("gemini", "Gemini")]:
        monkeypatch.setenv("AI_PROVIDER", key)
        assert get_provider().name == name
    monkeypatch.setenv("AI_PROVIDER", "unknown")
    with pytest.raises(ValueError):
        get_provider()
