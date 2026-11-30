"""Draw the pixel frames for Kim TV, the television in the hero.

Every frame is 96 x 72 (a 4:3 screen):
  channel 01   Kim on the Kim TV set: a studio wall, a video wall with
               code on it, the ON AIR sign, a shelf with a small trophy
               and the anchor desk, drawn here pixel by pixel, with Kim
               from assets/profile/kim.png (kim.png, and kim-blink.png)
  channels 02+ a title card for each project, cut from its real pictures

The page draws a little on top (the blinking cursor on the video wall);
see js/pixel.js. Run from the repository root:

    python tools/tv-frames.py

Needs Pillow.
"""
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "tv"
W, H = 96, 72

# The lower third covers rows 54..66; the desk shows under it (67..71)
LOWER = (54, 66)

# Kim: source px -> screen px, and where the photo's top-left lands
KIM_SCALE = 0.116
KIM_AT = (23, 6)
# Eyes in the photo (source px): left x 180..218, right x 263..302, rows 160..184
EYES = [(180, 218), (263, 302)]
EYE_ROWS = (160, 184)

# Where the page draws the cursor after the code on the video wall
CURSOR = (30, 27, 2, 3)


# ------------------------------------------------------------- drawing
def rgb(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)


BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]


class Canvas:
    def __init__(self, w, h, fill):
        self.im = Image.new("RGBA", (w, h), rgb(fill))
        self.px = self.im.load()
        self.w, self.h = w, h

    def set(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[x, y] = rgb(c) if isinstance(c, str) else c

    def rect(self, x, y, w, h, c):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.set(xx, yy, c)

    def sprite(self, x, y, rows, palette):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch in palette:
                    self.set(x + i, y + j, palette[ch])

    def text(self, x, y, s, c):
        for ch in s:
            glyph = FONT[ch]
            self.sprite(x, y, glyph, {"#": c})
            x += len(glyph[0]) + 1


FONT = {
    "O": ["###", "#.#", "#.#", "#.#", "###"],
    "N": ["#..#", "##.#", "#.##", "#..#", "#..#"],
    "A": [".#.", "#.#", "###", "#.#", "#.#"],
    "I": ["###", ".#.", ".#.", ".#.", "###"],
    "R": ["##.", "#.#", "##.", "#.#", "#.#"],
    " ": ["..", "..", "..", "..", ".."],
}


def dither(c, x, y, x0, y0, rx, ry, tones):
    """A dithered pool of light, brightest at (x0, y0)."""
    dx, dy = (x - x0) / rx, (y - y0) / ry
    v = max(0.0, 1 - (dx * dx + dy * dy) ** 0.5) * (len(tones) - 1)
    i = min(len(tones) - 1, int(v + BAYER[(y & 3) * 4 + (x & 3)] / 16))
    c.set(x, y, tones[i])


# ---------------------------------------------------------- the studio
def studio():
    c = Canvas(W, H, "#0f1630")
    # the wall: deep blue, a pool of light behind Kim, darker at the floor
    wall = ["#111a35", "#16224a", "#1c2c5c", "#233870", "#2b4583"]
    for y in range(H):
        for x in range(W):
            dither(c, x, y, 52, 22, 50, 40, wall)
    # light from the rig: thin beams, every fourth pixel
    for lx in (14, 52, 84):
        for y in range(3, 30):
            spread = y // 5
            for x in range(lx - spread, lx + spread + 1):
                if (x + y) % 4 == 0 and 0 <= x < W:
                    r, g, b, _ = c.px[x, y]
                    c.set(x, y, (min(255, r + 14), min(255, g + 16), min(255, b + 22), 255))
    # the rig across the top, three lamps hanging from it
    c.rect(0, 0, W, 2, "#090d1c")
    c.rect(0, 2, W, 1, "#1b2340")
    for lx in (14, 52, 84):
        c.rect(lx - 2, 2, 5, 2, "#2c3352")
        c.rect(lx - 1, 4, 3, 1, "#ffe7a6")
        c.set(lx, 5, "#fff7d6")

    # the video wall: a screen in the screen, with code on it
    vx, vy, vw, vh = 3, 15, 30, 24
    c.rect(vx - 1, vy - 1, vw + 2, vh + 2, "#070a14")
    top, bottom = rgb("#3b2f86"), rgb("#1b5d93")
    for y in range(vh):
        t = y / (vh - 1)
        row = tuple(round(top[k] + (bottom[k] - top[k]) * t) for k in range(3)) + (255,)
        for x in range(vw):
            shade = 0.86 if y % 2 else 1.0  # its own scanlines
            c.set(vx + x, vy + y, tuple(int(v * shade) for v in row[:3]) + (255,))
    c.rect(vx, vy, vw, 1, "#5b55b8")  # lit top edge
    code = [
        "...##........##...##...",
        "..##........##.....##..",
        ".##........##.......##.",
        "##........##.........##",
        ".##......##.........##.",
        "..##....##.........##..",
        "...##..##.........##...",
    ]
    # "<" "/" ">" in teal, with a dark drop under each stroke
    for j, row in enumerate(code):
        for i, ch in enumerate(row):
            if ch == "#":
                c.set(vx + 3 + i + 1, vy + 8 + j + 1, "#0c2440")
    for j, row in enumerate(code):
        for i, ch in enumerate(row):
            if ch == "#":
                c.set(vx + 3 + i, vy + 8 + j, "#5cdbc4")
    c.rect(vx + 3, vy + vh + 1, vw - 6, 1, "#0a0f20")  # its mount, in shadow

    # ON AIR, lit
    ox, oy = 4, 5
    c.rect(ox - 1, oy - 1, 31, 11, "#3d1418")  # a faint halo
    c.rect(ox, oy, 29, 9, "#2a0a0e")
    c.rect(ox + 1, oy + 1, 27, 7, "#b3242a")
    c.rect(ox + 1, oy + 1, 27, 1, "#d8463f")
    c.rect(ox + 1, oy + 7, 27, 1, "#8f1b20")
    c.text(ox + 3, oy + 2, "ON AIR", "#fff0e8")

    # a shelf on the right wall, with the trophy (and its own small light)
    sx, sy = 74, 43
    for y in range(sy - 14, sy):
        for x in range(sx + 1, sx + 19):
            dx, dy = (x - (sx + 10)) / 10, (y - sy) / 14
            if dx * dx + dy * dy < 1 and (x + y) % 3 == 0:
                r, g, b, _ = c.px[x, y]
                c.set(x, y, (min(255, r + 18), min(255, g + 18), min(255, b + 10), 255))
    c.rect(sx, sy, 20, 2, "#6b4a35")
    c.rect(sx, sy, 20, 1, "#9a6c4c")
    c.rect(sx + 1, sy + 2, 18, 1, "#0b1124")
    TROPHY = {"Y": "#f5b82e", "H": "#fff1b8", "s": "#c4800f", "B": "#2a1d2a", "W": "#e9e2ef"}
    # a small cup, the same on both sides of its centre column
    c.sprite(sx + 6, sy - 11, [
        ".YYYYYYY.",
        "Y.YHYYs.Y",
        "Y.YHYYs.Y",
        ".YYHYYsY.",
        "..YYYYs..",
        "...YYs...",
        "...YYs...",
        "..YYYYs..",
        ".BBBBBBB.",
        ".BWWWWWB.",
        ".BBBBBBB.",
    ], TROPHY)
    return c


def desk(c):
    """The anchor desk, in front of Kim; mostly behind the lower third."""
    y0 = 54
    c.rect(0, y0, W, 2, "#e9dccb")
    c.rect(0, y0 + 2, W, 1, "#8f2a22")
    c.rect(0, y0 + 3, W, H - y0 - 3, "#c63d31")
    for x in range(0, W, 12):
        c.rect(x, y0 + 3, 1, H - y0 - 3, "#a5322a")
    c.rect(0, H - 3, W, 3, "#7a231d")
    # the stripe in the station's colours, under the lower third
    bars = ["#ffd452", "#5cdbc4", "#6cc66a", "#d95bb3", "#ff644f", "#4f6fd6"]
    for i, col in enumerate(bars):
        c.rect(30 + i * 6, H - 5, 6, 1, col)


# --------------------------------------------------------------- Kim
def quantize(rgb_im, colors):
    return rgb_im.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")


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


def kim_cutout():
    src = Image.open(ROOT / "assets" / "profile" / "kim.png").convert("RGBA")
    # Soften the shine on the skin so the highlights stay skin, not white
    r, g, b, a = src.split()
    knee = lambda v: v if v < 185 else int(185 + (v - 185) * 0.35)
    src = Image.merge("RGBA", (r.point(knee), g.point(knee), b.point(knee), a))
    size = round(src.width * KIM_SCALE)
    small = src.resize((size, size), Image.LANCZOS)
    small = small.filter(ImageFilter.UnsharpMask(radius=1, percent=30, threshold=2))
    alpha = small.getchannel("A").point(lambda a: 255 if a >= 128 else 0)
    flat = Image.new("RGB", small.size, (40, 36, 48))
    flat.paste(small.convert("RGB"), mask=small.getchannel("A"))
    q = quantize(flat, 28).convert("RGBA")
    q.putalpha(alpha)
    despeckle(q)
    return q


def blink_of(cut):
    """The dark of each eye becomes eyelid, with a lash line under it."""
    b = cut.copy()
    px = b.load()
    y0 = int(EYE_ROWS[0] * KIM_SCALE)
    y1 = int(EYE_ROWS[1] * KIM_SCALE) + 1
    for a, e in EYES:
        x0 = int(a * KIM_SCALE)
        x1 = int(e * KIM_SCALE) + 1
        lid = px[(x0 + x1) // 2, max(0, y0 - 2)]
        lash = None
        lowest = {}
        for y in range(y0, y1 + 1):
            for x in range(x0, x1):
                r, g, bl, al = px[x, y]
                if al and luma((r, g, bl)) < 96:
                    lash = lash or (r, g, bl, 255)
                    px[x, y] = lid
                    lowest[x] = y
        for x, y in lowest.items():
            px[x, y] = lash
    return b


def portrait():
    cut = kim_cutout()
    for name, who in (("kim", cut), ("kim-blink", blink_of(cut))):
        c = studio()
        c.im.alpha_composite(who, KIM_AT)
        desk(c)
        c.im.convert("RGB").save(OUT / f"{name}.png", optimize=True)


# ------------------------------------------------------------ channels
def logo_card(src, bg=None, fill=0.86):
    """A logo on its own colour, as large as the screen allows."""
    im = Image.open(src).convert("RGB")
    bg = bg or im.getpixel((4, 4))
    # where the picture is not the background colour
    mask = Image.new("L", im.size, 0)
    mp, ip = mask.load(), im.load()
    for y in range(0, im.height, 2):
        for x in range(0, im.width, 2):
            p = ip[x, y]
            if abs(p[0] - bg[0]) + abs(p[1] - bg[1]) + abs(p[2] - bg[2]) > 60:
                mp[x, y] = 255
    box = mask.getbbox()
    logo = im.crop(box)
    k = min(W * fill / logo.width, H * 0.62 / logo.height)
    logo = logo.resize((max(1, round(logo.width * k)), max(1, round(logo.height * k))), Image.LANCZOS)
    card = Image.new("RGB", (W, H), bg)
    card.paste(logo, ((W - logo.width) // 2, (H - logo.height) // 2 - 4))
    return card


def crop_card(src, box):
    """A 4:3 window of a picture (box in fractions: x0, y0, x1)."""
    im = Image.open(src).convert("RGB")
    x0, y0, x1 = (round(box[0] * im.width), round(box[1] * im.height), round(box[2] * im.width))
    w = x1 - x0
    h = round(w * H / W)
    return im.crop((x0, y0, x1, y0 + h)).resize((W, H), Image.LANCZOS)


def finish(card, colors=28):
    card = ImageEnhance.Contrast(card).enhance(1.08)
    card = ImageEnhance.Color(card).enhance(1.12)
    card = card.filter(ImageFilter.UnsharpMask(radius=1, percent=50, threshold=3))
    return quantize(card, colors)


P = ROOT / "assets" / "images" / "projects"
CHANNELS = [
    ("pieces-of-home", lambda: crop_card(P / "pieces-of-home/01-title-screen.webp", (0.08, 0.0, 0.86))),
    ("devtayo", lambda: crop_card(ROOT / "assets/films/devtayo-launch-film-poster.webp", (0.22, 0.07, 0.78))),
    ("saro", lambda: logo_card(P / "saro/01-logo.webp")),
    ("argusph", lambda: logo_card(P / "argusph/01-logo.webp")),
    ("library-assistant", lambda: logo_card(P / "library-assistant/01-logo.webp")),
]


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    portrait()
    for slug, make in CHANNELS:
        finish(make()).save(OUT / f"{slug}.png", optimize=True)
    print("frames:", ", ".join(sorted(p.name for p in OUT.glob("*.png"))))
