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
