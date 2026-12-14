import json
import os
import tempfile
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

tmp = tempfile.TemporaryDirectory()
os.environ.update(
    DATABASE_URL="sqlite:///" + tmp.name + "/test.db", UPLOAD_DIR=tmp.name
)
from app.main import app


@pytest.fixture
def client():
    with TestClient(app, headers={"X-Requested-With": "naseej"}) as c:
        yield c


@pytest.fixture
def design():
    return {
        "name": "Sample",
        "params": json.loads(
            (Path(__file__).parents[1] / "fixtures/weave/cases.json").read_text()
        )[-1]["params"],
    }


def pytest_sessionfinish(session, exitstatus):
    from app.core.db import engine

    engine.dispose()
