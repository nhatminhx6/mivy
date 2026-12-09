"""Cấp quyền admin (mở /studio/admin) cho 1 tài khoản theo SĐT đăng nhập hoặc email.

Đăng ký web giờ chỉ cần SĐT, mà ADMIN_EMAILS chỉ khớp email lúc đăng ký → dùng script này
sau khi tự đăng ký tài khoản trên web:

    cd back-end && .venv/bin/python scripts/make_admin.py 0901234567
    cd back-end && .venv/bin/python scripts/make_admin.py 0901234567 --off   # gỡ quyền
"""
import argparse
import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import or_, select  # noqa: E402

from app.core.config import get_settings  # noqa: E402
from app.db.database import Database  # noqa: E402
from app.db.models import User  # noqa: E402
from app.services.account_service import normalize_phone  # noqa: E402


async def main(who: str, on: bool) -> int:
    db = Database(get_settings().database_url)
    await db.create_tables()
    try:
        phone = normalize_phone(who)
        async with db.sessions() as s, s.begin():
            conds = [User.email == who.strip().lower()]
            if phone:
                conds.append(User.login_phone == phone)
            u = await s.scalar(select(User).where(or_(*conds)))
            if not u:
                print(f"Không thấy tài khoản '{who}'. Đăng ký trên web trước rồi chạy lại.")
                return 1
            u.is_admin = on
            print(f"{'Đã cấp' if on else 'Đã gỡ'} quyền admin: id={u.id} phone={u.login_phone} email={u.email}")
    finally:
        await db.close()
    return 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("who", help="SĐT đăng nhập hoặc email")
    ap.add_argument("--off", action="store_true", help="gỡ quyền admin")
    a = ap.parse_args()
    raise SystemExit(asyncio.run(main(a.who, not a.off)))
