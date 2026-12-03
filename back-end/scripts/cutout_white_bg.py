"""Tách nền trắng của hình minh hoạ (gen sẵn trên nền trắng) → PNG trong suốt, cắt sát, 900px.
Chỉ xoá vùng trắng NỐI với mép ảnh (flood fill) → váy cưới trắng bên trong hình vẫn giữ nguyên.

Chạy:  back-end/.venv/bin/python back-end/scripts/cutout_white_bg.py <thư_mục_raw> <thư_mục_ra>
"""
from __future__ import annotations

import sys
from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter

TOL = 8  # chỉ xoá trắng gần tuyệt đối — váy cưới màu nước gần trắng nối nền không bị khoét


def cutout(src: Path, dst: Path, size: int = 900) -> None:
    im = Image.open(src).convert("RGB")
    w, h = im.size
    px = im.load()
    bg = bytearray(w * h)  # 1 = nền

    def white(x: int, y: int) -> bool:
        r, g, b = px[x, y]
        return 255 - min(r, g, b) <= TOL

    q: deque[tuple[int, int]] = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if bg[i] or not white(x, y):
            continue
        bg[i] = 1
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))

    alpha = Image.frombytes("L", (w, h), bytes(0 if v else 255 for v in bg))
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))  # mép mềm, không viền trắng
    out = im.convert("RGBA")
    out.putalpha(alpha)
    box = alpha.point(lambda v: 255 if v > 8 else 0).getbbox()
    if box:
        pad = 12
        out = out.crop((max(0, box[0] - pad), max(0, box[1] - pad), min(w, box[2] + pad), min(h, box[3] + pad)))
    out.thumbnail((size, size), Image.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True)
    out.save(dst, optimize=True)


if __name__ == "__main__":
    src_dir, out_dir = Path(sys.argv[1]), Path(sys.argv[2])
    for f in sorted(src_dir.glob("*.png")):
        name = f.stem.rsplit("-s", 1)[0]
        cutout(f, out_dir / f"{name}.png")
        print(name)
