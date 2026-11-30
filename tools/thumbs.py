"""Make the small files the projects' thumbnail strips show (assets/thumbs/).

Every picture in a project's folder, and every film poster, gets a copy
208 px wide (twice the widest thumbnail) as WebP, at the same path under
assets/thumbs/: assets/images/projects/saro/01-logo.webp becomes
assets/thumbs/images/projects/saro/01-logo.webp. Without them, every
thumbnail fetched and decoded the full-size picture. A strip falls back to
the full picture when a copy is missing, so run this after adding pictures:

    python -I tools/thumbs.py

Needs Pillow.
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
WIDTH = 208


def sources():
    for src in sorted((ASSETS / "images" / "projects").rglob("*")):
        if src.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp"):
            yield src
    yield from sorted((ASSETS / "films").glob("*-poster.webp"))


def main():
    made = 0
    for src in sources():
        out = ASSETS / "thumbs" / src.relative_to(ASSETS).with_suffix(".webp")
        if out.exists() and out.stat().st_mtime >= src.stat().st_mtime:
            continue
        out.parent.mkdir(parents=True, exist_ok=True)
        im = Image.open(src).convert("RGB")
        im = im.resize((WIDTH, round(im.height * WIDTH / im.width)), Image.LANCZOS)
        im.save(out, "WEBP", quality=72, method=6)
        made += 1
    total = sum(p.stat().st_size for p in (ASSETS / "thumbs").rglob("*.webp"))
    print(f"thumbnails: {made} made, {total // 1024} KB in all")


if __name__ == "__main__":
    main()
