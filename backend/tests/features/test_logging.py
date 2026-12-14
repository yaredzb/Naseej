import asyncio
import json

from app.core.logging import trace
from starlette.requests import Request


def test_unhandled(caplog):
    async def fail(_):
        raise RuntimeError("secret@example.org")

    r = asyncio.run(trace(Request({"type": "http", "method": "GET"}), fail))
    record = json.loads(caplog.records[-1].message)
    assert record["request_id"] == r.headers["X-Request-ID"]
    assert "secret@example.org" not in caplog.text and record["status"] == 500
