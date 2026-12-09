import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app
from app.services.account_service import normalize_phone

PDF = b"%PDF-1.4\n" + b"0" * 2048
JPG = b"\xff\xd8\xff" + b"0" * 512


@pytest.fixture
def client(tmp_path: Path):
    settings = Settings(
        database_url=f"sqlite+aiosqlite:///{tmp_path / 'test.db'}",
        upload_dir=tmp_path / "uploads", output_dir=tmp_path / "outputs", print_dir=tmp_path / "print",
        generation_engine="mock", admin_emails="boss@mivy.vn",
    )
    with TestClient(create_app(settings)) as c:
        yield c


def register(c: TestClient, email: str, phone: str = "") -> dict:
    phones = {"other@gmail.com": "0900000001", "boss@mivy.vn": "0900000002",
              "a@gmail.com": "0900000003", "b@gmail.com": "0900000004"}
    r = c.post("/v1/auth/register", json={"email": email, "password": "matkhau1", "phone": phone or phones[email]},
               headers={"X-Mivy-Client": "fotodocs-ios"})
    assert r.status_code == 200, r.text
    return r.json()


def send_order(c: TestClient, **over):
    data = {
        "product": "card", "title": "Thiệp cưới 12×17cm", "quantity": "300", "material": "Giấy mỹ thuật",
        "contact_name": "Thu Hà", "phone": "+84 909.123.456", "address": "Q. Tân Phú", "need_by": "2026-12-01",
        "note": "In gấp giúp em", "design": json.dumps({"layout": "frame"}),
    }
    data.update(over.pop("data", {}))
    files = over.pop("files", {"file": ("thiep.pdf", PDF, "application/pdf"), "preview": ("p.jpg", JPG, "image/jpeg")})
    return c.post("/v1/print-orders", data=data, files=files)


def test_normalize_phone() -> None:
    assert normalize_phone("+84 909.123.456") == "0909123456"
    assert normalize_phone("0909 123 456") == "0909123456"
    assert normalize_phone("12345") == ""


def test_guest_requests_visible_only_to_admin(client: TestClient) -> None:
    custom = send_order(client, data={"product": "custom"}, files={})
    studio = send_order(client)
    assert custom.status_code == studio.status_code == 200
    assert not custom.json()["has_account"]
    assert custom.json()["file_name"] == ""
    custom_id, studio_id = custom.json()["id"], studio.json()["id"]
    assert client.get(f"/v1/print-orders/{studio_id}/file").status_code == 401

    register(client, "other@gmail.com")
    assert client.get("/v1/me/print-orders").json() == []
    assert client.get(f"/v1/print-orders/{studio_id}/file").status_code == 404

    register(client, "boss@mivy.vn")
    rows = client.get("/v1/admin/print-orders", params={"q": "0909123456"}).json()
    assert {row["id"] for row in rows} == {custom_id, studio_id}
    assert all(row["user_id"] is None for row in rows)
    assert client.get(f"/v1/print-orders/{custom_id}/file").status_code == 404
    assert client.get(f"/v1/print-orders/{studio_id}/file").content == PDF


def test_customer_orders_and_saves_phone(client: TestClient) -> None:
    signup = client.post("/v1/auth/register", json={"name": "Thu Hà", "phone": "0909123456",
                                                        "password": "matkhau1", "password_confirmation": "matkhau1"})
    assert signup.status_code == 200, signup.text
    r = send_order(client)
    assert r.status_code == 200, r.text
    o = r.json()
    assert o["code"] == "IN00001" and o["status"] == "new" and o["phone"] == "0909123456" and "admin_note" not in o
    me = client.get("/v1/me").json()
    assert me["phone"] == "0909123456" and me["name"] == "Thu Hà"
    mine = client.get("/v1/me/print-orders").json()
    assert [x["code"] for x in mine] == ["IN00001"]
    f = client.get(f"/v1/print-orders/{o['id']}/file")
    assert f.status_code == 200 and f.content == PDF and "IN00001-thiep.pdf" in f.headers["content-disposition"]
    assert client.get(f"/v1/print-orders/{o['id']}/preview").content == JPG


def test_order_rejects_bad_input(client: TestClient) -> None:
    register(client, "a@gmail.com")
    assert send_order(client, data={"phone": "abc"}).json()["error"]["code"] == "bad_phone"
    assert send_order(client, data={"quantity": "0"}).json()["error"]["code"] == "bad_quantity"
    assert send_order(client, data={"product": "unknown-product"}).json()["error"]["code"] == "bad_product"
    bad_file = send_order(client, files={"file": ("x.exe", b"MZ", "application/octet-stream")})
    assert bad_file.json()["error"]["code"] == "bad_file"


def test_other_customer_cannot_see_order(client: TestClient) -> None:
    register(client, "a@gmail.com")
    oid = send_order(client).json()["id"]
    client.post("/v1/auth/logout")
    register(client, "b@gmail.com")
    assert client.get(f"/v1/print-orders/{oid}/file").status_code == 404
    assert client.get("/v1/me/print-orders").json() == []


def test_admin_quotes_and_tracks_customers(client: TestClient) -> None:
    register(client, "a@gmail.com", phone="0911222333")
    oid = send_order(client).json()["id"]
    assert client.get("/v1/admin/print-orders").status_code == 403
    client.post("/v1/auth/logout")
    register(client, "boss@mivy.vn")
    rows = client.get("/v1/admin/print-orders").json()
    assert rows[0]["email"] == "a@gmail.com" and rows[0]["admin_note"] == ""
    r = client.patch(f"/v1/admin/print-orders/{oid}", json={"status": "quoted", "price": 900000, "deposit": 450000,
                                                           "admin_note": "Xưởng Tân Phú 2.5k/cái"})
    assert r.status_code == 200 and r.json()["status_label"] == "Đã báo giá"
    assert client.patch(f"/v1/admin/print-orders/{oid}", json={"status": "lost"}).status_code == 400
    assert client.get("/v1/admin/print-orders?status=quoted").json()[0]["price"] == 900000
    assert client.get("/v1/admin/print-orders?q=IN00001").json()[0]["id"] == oid
    assert client.get("/v1/admin/print-orders?q=0911").json() == []  # SĐT của đơn là số khách nhập trong đơn
    cust = {c["email"]: c for c in client.get("/v1/admin/customers").json()}
    a = cust["a@gmail.com"]
    assert a["orders"] == 1 and a["total"] == 900000 and a["phone"] == "0911222333"  # SĐT đăng ký giữ nguyên
    assert client.patch(f"/v1/admin/customers/{a['id']}", json={"note": "Khách quen, thích giấy mỹ thuật"}).json()["note"]
    assert client.get("/v1/admin/customers?q=0911").json()[0]["note"].startswith("Khách quen")
    # admin xem được file của khách
    assert client.get(f"/v1/print-orders/{oid}/file").status_code == 200


def test_profile_phone(client: TestClient) -> None:
    register(client, "a@gmail.com")
    assert client.patch("/v1/me", json={"phone": "123"}).status_code == 400
    assert client.patch("/v1/me", json={"phone": "0909 000 111", "name": "An"}).json()["phone"] == "0909000111"


async def test_old_database_gets_new_columns(tmp_path: Path) -> None:
    import sqlite3

    from app.db.database import Database

    path = tmp_path / "old.db"
    con = sqlite3.connect(path)
    con.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, email VARCHAR(255), name VARCHAR(120), "
                "password_hash VARCHAR(255), balance INTEGER, is_admin BOOLEAN, created_at DATETIME)")
    con.execute("INSERT INTO users (email, name, password_hash, balance, is_admin) VALUES ('cu@gmail.com', '', 'x', 5, 0)")
    con.commit()
    con.close()
    db = Database(f"sqlite+aiosqlite:///{path}")
    await db.create_tables()
    await db.close()
    con = sqlite3.connect(path)
    cols = {r[1] for r in con.execute("PRAGMA table_info(users)")}
    row = con.execute("SELECT phone, note, balance FROM users").fetchone()
    assert {"phone", "note"} <= cols and row == ("", "", 5)

async def test_legacy_print_order_owner_migration(tmp_path: Path) -> None:
    import sqlite3

    from sqlalchemy.dialects.sqlite import dialect
    from sqlalchemy.schema import CreateTable

    from app.db.database import Database
    from app.db.models import PrintOrder

    path = tmp_path / "legacy.db"
    ddl = str(CreateTable(PrintOrder.__table__).compile(dialect=dialect()))
    with sqlite3.connect(path) as con:
        con.execute(ddl.replace("user_id INTEGER,", "user_id INTEGER NOT NULL,"))
        assert any(row[1] == "user_id" and row[3] for row in con.execute("PRAGMA table_info(print_orders)"))
        con.execute("CREATE INDEX ix_print_orders_user_id ON print_orders (user_id)")
        con.execute("""
            INSERT INTO print_orders (id, user_id, product, title, quantity, material, contact_name, phone,
                address, need_by, note, design, file_name, alt_file_name, status, price, deposit, admin_note,
                created_at, updated_at) VALUES
            (42, 7, 'card', 'Thiệp', 100, '', 'Hà', '0909123456', '', '', '',
             '', 'card.pdf', '', 'new', NULL, NULL, '', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        """)

    db = Database(f"sqlite+aiosqlite:///{path}")
    try:
        await db.create_tables()
        await db.create_tables()
    finally:
        await db.close()
    with sqlite3.connect(path) as con:
        assert con.execute("SELECT id, user_id, file_name FROM print_orders").fetchone() == (42, 7, "card.pdf")
        con.execute("UPDATE print_orders SET user_id = NULL WHERE id = 42")
        assert any(row[1] == "ix_print_orders_user_id" for row in con.execute("PRAGMA index_list(print_orders)"))


SVG = b'<svg xmlns="http://www.w3.org/2000/svg"><g id="CutContour"/></svg>'
CUT_PDF = b"%PDF-1.4\n/Separation /CutContour\n" + b"0" * 512


def test_sticker_order_with_cutcontour_pdf(client: TestClient) -> None:
    """Sticker: file chính SVG + bản PDF CutContour đi kèm → khách & admin tải được cả 2."""
    client.post("/v1/auth/register", json={"name": "Shop Nhà Na", "phone": "0911222333",
                                           "password": "matkhau1", "password_confirmation": "matkhau1"})
    r = send_order(client, data={"product": "sticker", "title": "Sticker 50mm"}, files={
        "file": ("tem-50x50mm-file-cat.svg", SVG, "image/svg+xml"),
        "preview": ("p.jpg", JPG, "image/jpeg"),
        "alt_file": ("tem-50x50mm-file-cat-cutcontour.pdf", CUT_PDF, "application/pdf"),
    })
    assert r.status_code == 200, r.text
    o = r.json()
    assert o["file_name"].endswith(".svg") and o["alt_file_name"] == "tem-50x50mm-file-cat-cutcontour.pdf"
    assert client.get(f"/v1/print-orders/{o['id']}/file").content == SVG
    alt = client.get(f"/v1/print-orders/{o['id']}/file/alt")
    assert alt.status_code == 200 and alt.content == CUT_PDF
    assert "IN00001-tem-50x50mm-file-cat-cutcontour.pdf" in alt.headers["content-disposition"]
    assert client.get("/v1/me/print-orders").json()[0]["alt_file_name"].endswith(".pdf")
    client.post("/v1/auth/logout")
    register(client, "boss@mivy.vn")
    row = client.get("/v1/admin/print-orders").json()[0]
    assert row["alt_file_name"].endswith(".pdf")
    assert client.get(f"/v1/print-orders/{o['id']}/file/alt").content == CUT_PDF


def test_alt_file_must_be_pdf(client: TestClient) -> None:
    register(client, "a@gmail.com")
    r = send_order(client, data={"product": "sticker"}, files={
        "file": ("x-file-cat.svg", SVG, "image/svg+xml"),
        "alt_file": ("fake.pdf", b"<html>not a pdf</html>", "application/pdf"),
    })
    assert r.status_code == 200 and r.json()["alt_file_name"] == ""
    assert client.get(f"/v1/print-orders/{r.json()['id']}/file/alt").status_code == 404
    other = send_order(client)  # đơn thường không có file phụ
    assert other.json()["alt_file_name"] == ""


async def test_telegram_notify_new_order(tmp_path: Path, monkeypatch: pytest.MonkeyPatch, caplog) -> None:
    """Có token → gửi ảnh xem trước kèm caption tóm tắt đơn; thiếu token → log cảnh báo, không gửi."""
    import httpx

    from app.db.database import Database
    from app.services.print_order_service import PrintOrderService

    sent: list[tuple[str, dict]] = []

    class FakeClient:
        def __init__(self, *a, **k) -> None: ...
        async def __aenter__(self): return self
        async def __aexit__(self, *a) -> None: ...
        async def post(self, url: str, data=None, files=None):
            sent.append((url, {"data": data, "files": files}))
            return httpx.Response(200, json={"ok": True})

    monkeypatch.setattr(httpx, "AsyncClient", FakeClient)
    db = Database(f"sqlite+aiosqlite:///{tmp_path / 'tg.db'}")
    await db.create_tables()
    try:
        svc = PrintOrderService(db.sessions, tmp_path / "print", "123:abc", "-1009", "https://mivy.vn")
        o = await svc.create(None, product="sticker", title="Sticker 50mm", quantity=200, material="Decal giấy",
                             contact_name="Thu Hà", phone="0909123456", address="Q.1", need_by="", note="",
                             design="", file_name="a-file-cat.svg", file_bytes=SVG, preview=JPG)
        await svc.notify_new(o, "")
        assert len(sent) == 1
        url, body = sent[0]
        assert url == "https://api.telegram.org/bot123:abc/sendPhoto"
        cap = body["data"]["caption"]
        assert body["data"]["chat_id"] == "-1009" and "IN00001" in cap and "200 cái" in cap and "0909123456" in cap
        assert "https://mivy.vn/studio/admin" in cap

        quiet = PrintOrderService(db.sessions, tmp_path / "print", "", "", "")
        with caplog.at_level("WARNING"):
            await quiet.notify_new(o, "")
        assert len(sent) == 1 and "Telegram chưa cấu hình" in caplog.text
    finally:
        await db.close()


def test_make_admin_script(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """Đăng ký web chỉ có SĐT → script cấp quyền admin theo SĐT."""
    import asyncio
    import importlib.util


    db_url = f"sqlite+aiosqlite:///{tmp_path / 'test.db'}"
    settings = Settings(database_url=db_url, upload_dir=tmp_path / "u", output_dir=tmp_path / "o",
                        print_dir=tmp_path / "p", generation_engine="mock")
    with TestClient(create_app(settings)) as c:
        c.post("/v1/auth/register", json={"name": "Quốc Bảo", "phone": "0987000111",
                                          "password": "matkhau1", "password_confirmation": "matkhau1"})
        assert c.get("/v1/admin/print-orders").status_code == 403
    spec = importlib.util.spec_from_file_location("make_admin", Path(__file__).parents[1] / "scripts" / "make_admin.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    monkeypatch.setattr(mod, "get_settings", lambda: settings)
    assert asyncio.run(mod.main("+84 987 000 111", True)) == 0
    assert asyncio.run(mod.main("0900000999", True)) == 1
    with TestClient(create_app(settings)) as c:
        c.post("/v1/auth/login", json={"identifier": "0987000111", "password": "matkhau1"})
        assert c.get("/v1/admin/print-orders").status_code == 200
