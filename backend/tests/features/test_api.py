from app.core.db import Session, engine
from app.features.auth.models import User


def test_accounts(client, design):
    c = client
    login = {
        "email": "test@example.com",
        "password": "sensitive123",
        "account_type": "student",
    }
    assert c.get("/api/projects").status_code == 401
    assert c.post("/api/auth/register", json=login).is_success
    with Session(engine) as db:
        assert db.query(User).first().password_hash != login["password"]
    assert (
        c.put("/api/profile", json={"display_name": "Test"}).json()["display_name"]
        == "Test"
    )
    pid = c.post("/api/projects", json=design).json()["id"]
    assert c.post("/api/design/preview", json=design["params"]).json()["steps"]
    c.post("/api/auth/logout")
    assert c.post("/api/auth/login", json=login).is_success
    c.post("/api/auth/register", json={**login, "email": "second@example.org"})
    for method in ["GET", "PUT", "DELETE"]:
        r = c.request(method, f"/api/projects/{pid}", json=design)
        assert r.status_code == 404 and r.json()["error"]["request_id"]
    for i in range(6):
        r = c.post("/api/auth/login", json={**login, "password": "incorrect"})
        assert r.status_code == (429 if i == 5 else 401)
    c.headers.clear()
    assert c.post("/api/auth/logout").status_code == 403
