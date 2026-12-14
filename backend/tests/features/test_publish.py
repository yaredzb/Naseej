from io import BytesIO

from PIL import Image


def test_publish(client, design):
    c = client

    def signup(email):
        c.post(
            "/api/auth/register",
            json={"email": email, "password": "test12345", "account_type": "business"},
        )

    signup("maker@example.com")
    c.put(
        "/api/profile",
        json={
            "display_name": "Name",
            "location": "Private",
            "public_fields": ["display_name"],
        },
    )
    project = "/api/projects/" + str(c.post("/api/projects", json=design).json()["id"])
    item = c.post(project + "/product").json()
    url = "/api/products/" + str(item["id"])
    page = "/api/public/products/" + item["slug"]
    assert c.get(page).status_code == 404
    assert c.get(url + "/qr.png").content.startswith(b"\x89PNG")
    assert c.post(url + "/publish").status_code == 422
    assert (
        c.post(url + "/photos", files={"file": ("bad.jpg", b"abc")}).status_code == 422
    )
    buf = BytesIO()
    Image.new("RGB", (64, 64)).save(buf, "JPEG")
    aid = c.post(url + "/photos", files={"file": ("ok.jpg", buf.getvalue())}).json()[
        "photos"
    ][0]
    assert c.put(url, json={"story": "Test", "verified": True}).is_success
    assert c.post(url + "/publish").is_success
    c.put(project, json={**design, "name": "Changed"})
    c.post("/api/auth/logout")
    assert c.get("/api/assets/" + str(aid)).is_success
    assert c.get(page).json()["name"] == "Sample"
    assert c.get(page).json()["maker"] == {"display_name": "Name"}
    signup("other@example.com")
    assert c.get(url + "/qr.svg").status_code == 404
    assert c.post(page + "/copy").json()["params"] == design["params"]
