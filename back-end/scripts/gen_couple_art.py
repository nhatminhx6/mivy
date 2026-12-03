"""Gen hình cô dâu chú rể (mẫu cho thiệp cưới) qua HF Space Z-Image-Turbo — OFFLINE, 1 lần, lưu tĩnh.
Máy chạy script chỉ gửi prompt + tải ảnh (không gen local).

Chạy:  back-end/.venv/bin/python back-end/scripts/gen_couple_art.py <thư_mục_ra> [id ...]
Ra:    <thư_mục_ra>/<id>-s<seed>.png  (1024², nền trắng — bước sau tách nền thành PNG trong suốt)
"""
from __future__ import annotations

import sys
import time
from pathlib import Path

from gradio_client import Client

TAIL = ", full body, centered, isolated on a pure plain white background, no text, no watermark, no border"
JOBS: dict[str, str] = {
    "watercolor": "soft watercolor illustration of an Asian bride and groom embracing, bride in white wedding gown with long veil holding a bouquet of blush roses, groom in navy suit, romantic, pastel pink and sage green, loose delicate brush strokes",
    "aodai": "elegant illustration of a Vietnamese bride and groom in traditional red ao dai wedding attire with khan van headdress, bride holding red roses, groom smiling beside her, gold accents, refined flat vector style",
    "lineart": "minimalist single continuous line drawing of a bride and groom about to kiss, bride with veil, black ink only, elegant thin line, lots of white space",
    "chibi": "cute chibi cartoon bride and groom holding hands, big heads, happy smiling faces, bride in white dress with veil, groom in black tuxedo with bow tie, a few small pink hearts around, kawaii flat illustration",
    "silhouette": "elegant solid black silhouette of a bride and groom facing each other holding hands, bride with long flowing veil and gown, groom in tuxedo, clean graphic silhouette",
    "floral": "romantic storybook illustration of a bride and groom slow dancing under a small arch of white roses and greenery, soft dreamy pastel colors, gentle shading",
}
SEEDS = [11]

_client: Client | None = None


def fetch(prompt: str, seed: int) -> bytes:
    global _client
    last: Exception | None = None
    for attempt in range(4):
        try:
            if _client is None:
                _client = Client("Tongyi-MAI/Z-Image-Turbo", verbose=False)
            r = _client.predict(prompt=prompt, resolution="1024x1024 ( 1:1 )", seed=seed, steps=9, shift=3.0,
                                random_seed=False, gallery_images=[], api_name="/generate")
            g = r[0] if isinstance(r, (list, tuple)) else r
            item = g[-1] if isinstance(g, list) else g
            path = item.get("image") if isinstance(item, dict) else item
            path = path.get("path") if isinstance(path, dict) else path
            return Path(path).read_bytes()
        except Exception as e:  # Space bận / hết quota: chờ rồi thử lại
            last = e
            _client = None
            time.sleep(20 * (attempt + 1))
    raise RuntimeError(f"gen failed: {last}")


def main() -> None:
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    only = set(sys.argv[2:])
    for name, desc in JOBS.items():
        if only and name not in only:
            continue
        for seed in SEEDS:
            dst = out / f"{name}-s{seed}.png"
            if dst.exists():
                continue
            t = time.time()
            dst.write_bytes(fetch(desc + TAIL, seed))
            print(f"{dst.name} {time.time() - t:.0f}s", flush=True)


if __name__ == "__main__":
    main()
