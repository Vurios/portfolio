"""Draw the pixel frames for Kim TV, the television in the hero.

Every frame is 96 x 72 (a 4:3 screen) and comes from a real picture:
  assets/profile/kim.png                 -> assets/tv/kim.png, kim-blink.png
  assets/images/projects/<slug>/<file>   -> assets/tv/<slug>.png

The portrait keeps a transparent background (the page paints the studio
behind it in the theme's colours); the channels are opaque. Run from the
repository root:

    python tools/tv-frames.py

Needs Pillow.
"""
from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "tv"
W, H = 96, 72

# Kim sits right of centre, like a news anchor, leaving room for a graphic
KIM_SCALE = 0.192  # source px -> screen px (rows 0..375 of the photo fill the screen)
KIM_DX = 12
# Eyes in the photo (source px): left x 180..218, right x 263..302, rows 160..184
EYES = [(180, 218), (263, 302)]
EYE_ROWS = (160, 184)

CHANNELS = [
    ("pieces-of-home", "pieces-of-home/01-title-screen.webp", "cover", (0.5, 0.5)),
    ("devtayo", "devtayo/02-landing.webp", "cover", (0.5, 0.3)),
    ("saro", "saro/02-operations-hero.webp", "cover", (0.62, 0.4)),
    ("argusph", "argusph/01-logo.webp", "letterbox", None),
    ("library-assistant", "library-assistant/01-logo.webp", "letterbox", None),
]


def quantize(rgb, colors):
    return rgb.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")


def luma(c):
    return (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000


def despeckle(im):
    """A lone pixel much lighter than all four neighbours (or a lone grey one)
    is a glint: it takes the neighbours' colour."""
    px = im.load()
    for y in range(1, im.height - 1):
        for x in range(1, im.width - 1):
            c = px[x, y]
            if not c[3]:
                continue
            around = [px[x - 1, y], px[x + 1, y], px[x, y - 1], px[x, y + 1]]
            grey = max(c[:3]) - min(c[:3]) < 30
            if all(n[3] and luma(c) - luma(n) > (30 if grey else 40) for n in around):
                px[x, y] = max(set(around), key=around.count)


def portrait():
    src = Image.open(ROOT / "assets" / "profile" / "kim.png").convert("RGBA")
    src = ImageEnhance.Contrast(src).enhance(1.05)
    # Soften the shine on the skin so the highlights stay skin, not white
    r, g, b, a = src.split()
    knee = lambda v: v if v < 180 else int(180 + (v - 180) * 0.35)
    src = Image.merge("RGBA", (r.point(knee), g.point(knee), b.point(knee), a))
    size = round(src.width * KIM_SCALE)
    small = src.resize((size, size), Image.LANCZOS)
    alpha = small.getchannel("A").point(lambda a: 255 if a >= 128 else 0)
    flat = Image.new("RGB", small.size, (40, 36, 48))
    flat.paste(small.convert("RGB"), mask=small.getchannel("A"))
    q = quantize(flat, 16).convert("RGBA")
    q.putalpha(alpha)
    frame = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    frame.alpha_composite(q.crop((0, 0, min(size, W - KIM_DX), H)), (KIM_DX, 0))
    despeckle(frame)
    frame.save(OUT / "kim.png", optimize=True)

    # The blink: the dark of each eye becomes eyelid, with a lash line under it
    blink = frame.copy()
    px = blink.load()
    y0 = int(EYE_ROWS[0] * KIM_SCALE)
    y1 = int(EYE_ROWS[1] * KIM_SCALE) + 1
    for a, b in EYES:
        x0 = int(a * KIM_SCALE) + KIM_DX
        x1 = int(b * KIM_SCALE) + KIM_DX + 1
        lid = px[(x0 + x1) // 2, y0 - 2]
        lash = None
        lowest = {}
        for y in range(y0, y1):
            for x in range(x0, x1):
                r, g, bl, al = px[x, y]
                if al and (r * 299 + g * 587 + bl * 114) / 1000 < 92:
                    lash = lash or (r, g, bl, 255)
                    px[x, y] = lid
                    lowest[x] = y
        for x, y in lowest.items():
            px[x, y] = lash
    blink.save(OUT / "kim-blink.png", optimize=True)


def channel(slug, rel, fit, centering):
    im = Image.open(ROOT / "assets" / "images" / "projects" / rel).convert("RGB")
    if fit == "cover":
        im = ImageOps.fit(im, (W, H), Image.LANCZOS, centering=centering)
    else:
        corner = im.getpixel((4, 4))
        h = round(im.height * W / im.width)
        logo = im.resize((W, h), Image.LANCZOS)
        im = Image.new("RGB", (W, H), corner)
        im.paste(logo, (0, (H - h) // 2))
    quantize(im, 16).save(OUT / f"{slug}.png", optimize=True)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    portrait()
    for c in CHANNELS:
        channel(*c)
    print("frames:", ", ".join(sorted(p.name for p in OUT.glob("*.png"))))
