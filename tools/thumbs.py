"""Make the small files the projects' thumbnail strips show (assets/thumbs/).

Every picture a project card lists in js/images.js, and every film's
poster there, gets a copy 208 px wide (twice the widest thumbnail) as WebP,
at the same path under assets/thumbs/:
assets/images/projects/saro/00-cover.webp becomes
assets/thumbs/images/projects/saro/00-cover.webp. Without them, every
thumbnail fetched and decoded the full-size picture. A strip falls back to
the full picture when a copy is missing, so run this after changing the
pictures; it also clears the copies no card lists any more:

    python -I tools/thumbs.py

Needs Pillow.
"""
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
THUMBS = ASSETS / "thumbs"
WIDTH = 208


def sources():
    """The pictures and posters the project cards list, in js/images.js."""
    text = (ROOT / "js" / "images.js").read_text(encoding="utf-8")
    projects = text[text.index("projects: {"):text.index("achievements: {")]
    for path in re.findall(r'(?:src|poster): "(assets/[^"]+\.(?:jpe?g|png|webp))"', projects):
        yield ROOT / path


def main():
    made, wanted = 0, set()
    for src in sources():
        out = THUMBS / src.relative_to(ASSETS).with_suffix(".webp")
        wanted.add(out)
        if out.exists() and out.stat().st_mtime >= src.stat().st_mtime:
            continue
        out.parent.mkdir(parents=True, exist_ok=True)
        im = Image.open(src).convert("RGB")
        im = im.resize((WIDTH, round(im.height * WIDTH / im.width)), Image.LANCZOS)
        im.save(out, "WEBP", quality=72, method=6)
        made += 1
    stale = [p for p in THUMBS.rglob("*.webp") if p not in wanted]
    for p in stale:
        p.unlink()
    total = sum(p.stat().st_size for p in THUMBS.rglob("*.webp"))
    print(f"thumbnails: {made} made, {len(stale)} cleared, {len(wanted)} in all, {total // 1024} KB")


if __name__ == "__main__":
    main()
