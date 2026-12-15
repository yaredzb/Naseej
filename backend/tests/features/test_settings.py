def test_private_settings(client):
    c = client
    assert c.get("/api/settings").status_code == 401
    login = {
        "email": "preferences@example.com",
        "password": "studio123",
        "account_type": "business",
    }
    c.post("/api/auth/register", json=login)
    initial = c.get("/api/settings").json()
    assert initial["pattern"] == "gingham"
    data = {
        **initial,
        "pattern": "plaid",
        "width_cm": 48,
        "texture": False,
        "streaming": False,
        "autosave_ms": 3000,
    }
    assert c.put("/api/settings", json=data).json() == data
    assert c.put("/api/settings", json={**data, "width_cm": 61}).status_code == 422
    assert c.put("/api/settings", json={**data, "user_id": 2}).status_code == 422
    assert c.put("/api/profile", json={"display_name": "Maker"}).is_success
    c.post("/api/auth/logout")
    c.post(
        "/api/auth/register",
        json={**login, "account_type": "student", "email": "learn@example.com"},
    )
    assert c.get("/api/settings").json() == initial
    c.post("/api/auth/login", json=login)
    assert c.get("/api/settings").json() == data
