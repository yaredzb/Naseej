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


def test_avatar(client):
    c = client
    creds = {
        "email": "photo@example.net",
        "password": "12345678",
        "account_type": "business",
    }
    c.post("/api/auth/register", json=creds)
    b = BytesIO()
    image = Image.new("RGB", (20, 20))
    exif = Image.Exif()
    exif[270] = "private"
    image.save(b, "JPEG", exif=exif)
    aid = c.post("/api/assets", files={"file": ("a.jpg", b.getvalue())}).json()["id"]
    path = "/api/assets/" + str(aid)
    assert not Image.open(BytesIO(c.get(path).content)).getexif()
    data = {"avatar_asset_id": aid, "public_fields": ["avatar_asset_id"]}
    assert c.put("/api/profile", json=data).is_success
    c.post("/api/auth/logout")
    assert c.get(path).is_success
    c.post("/api/auth/login", json=creds)
    c.put("/api/profile", json={"avatar_asset_id": aid})
    c.post("/api/auth/register", json={**creds, "email": "no@example.net"})
    assert c.get(path).status_code == 404
    assert c.put("/api/profile", json=data).status_code == 404
    assert (
        c.post("/api/assets", files={"file": ("large.jpg", b"x" * 8388609)}).status_code
        == 413
    )
