"""Draw the pixel frames for Kim TV, the television in the hero.

Every frame is 96 x 72 (a 4:3 screen). The page lays its lower third over
rows 54 to 66, so each picture is composed for the 54 rows above it.

  channel 01   Kim at the anchor desk of a late-night show: the studio
               window behind, with the city at night in it, the ON AIR
               sign, a monitor on the desk with code on it and a small
               trophy at the end of the desk. Kim comes from
               assets/profile/kim.png, redrawn in a fixed palette with a
               rim of light, so it reads as pixel art and not as a shrunken
               photo (kim.png, and kim-blink.png)
  channels 02+ a title card for each project, cut from its real pictures
               and centred in the picture above the lower third

The page draws a little on top: the cursor on the monitor, the light on
the radio mast, and now and then a glint on the trophy (js/pixel.js).
Run from the repository root:

    python -I tools/tv-frames.py

Needs Pillow.
"""
import random
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "tv"
W, H = 96, 72
VISIBLE = 54  # rows above the lower third

# Kim: source px -> screen px, and where the photo's top-left lands (the
# face is centred on column 48)
KIM_SCALE = 0.118
KIM_AT = (20, 4)
# Landmarks in the photo (source px): the centre of each eye, and the mouth
EYE_AT = [(199, 172), (282, 172)]
MOUTH_AT = (243, 251)
NOSE_Y = 222
COLLAR_Y = 352

# What the page draws on top (js/pixel.js keeps the same numbers)
CURSOR = (20, 42, 2, 5)  # after the code on the desk monitor
MAST = (87, 13)  # the red light on top of the radio mast
GLINT = (82, 43)  # where the trophy's rim catches the light


# ------------------------------------------------------------- drawing
def rgb(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)


BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]


def bayer(x, y):
    return BAYER[(y & 3) * 4 + (x & 3)] / 16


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
    # for DevTayo's address
    "D": ["##.", "#.#", "#.#", "#.#", "##."],
    "E": ["###", "#..", "##.", "#..", "###"],
    "V": ["#.#", "#.#", "#.#", "#.#", ".#."],
    "T": ["###", ".#.", ".#.", ".#.", ".#."],
    "Y": ["#.#", "#.#", ".#.", ".#.", ".#."],
    "P": ["##.", "#.#", "##.", "#..", "#.."],
    "G": [".##", "#..", "#.#", "#.#", ".##"],
    "S": [".##", "#..", ".#.", "..#", "##."],
    ".": [".", ".", ".", ".", "#"],
}


def vgrad(c, x0, y0, x1, y1, stops):
    """A vertical gradient through (row, colour) stops, dithered between them."""
    for y in range(y0, y1):
        i = max(k for k in range(len(stops)) if stops[k][0] <= y or k == 0)
        if i + 1 < len(stops):
            (ya, ca), (yb, cb) = stops[i], stops[i + 1]
            t = (y - ya) / max(1, yb - ya)
        else:
            ca = cb = stops[i][1]
            t = 0
        for x in range(x0, x1):
            c.set(x, y, cb if t > bayer(x, y) else ca)


def lift(c, x, y, amount):
    r, g, b, a = c.px[x, y]
    c.px[x, y] = (min(255, r + amount[0]), min(255, g + amount[1]), min(255, b + amount[2]), a)


# ---------------------------------------------------------- the studio
GLASS = (3, 6, 93, 46)  # the window behind the desk: x0, y0, x1, y1
MULLIONS = (23, 72)


def studio():
    c = Canvas(W, H, "#0c1130")
    x0, y0, x1, y1 = GLASS

    # the wall around the window, darker towards the floor
    vgrad(c, 0, 0, W, H, [(0, "#080c22"), (30, "#0c1130"), (46, "#161d48"), (54, "#202860")])

    # the night through the window: deep blue overhead, warm city glow low
    vgrad(c, x0, y0, x1, y1, [
        (y0, "#090f30"), (13, "#111746"), (21, "#1b1d5a"),
        (28, "#2b2367"), (34, "#422870"), (40, "#5c3075"), (y1, "#6f3a78"),
    ])
    # a softer pool of light behind Kim's head, so the hair stands off it
    for y in range(y0, y1):
        for x in range(x0, x1):
            d = ((x - 48) / 24) ** 2 + ((y - 22) / 20) ** 2
            if d < 1 and (1 - d) * 0.9 > bayer(x, y):
                lift(c, x, y, (14, 10, 22))
    rnd = random.Random(7)
    for _ in range(26):
        sx, sy = rnd.randrange(x0, x1), rnd.randrange(y0, 24)
        c.set(sx, sy, rnd.choice(["#8d96e8", "#b7bdf4", "#ffffff", "#6f76c9"]))

    # the city: a far row of towers, a near row with lit windows, a mast
    def towers(seed, top, bottom, body, lit, rate, wmin, wmax):
        r = random.Random(seed)
        x = x0
        while x < x1:
            w = r.randint(wmin, wmax)
            h_top = r.randint(top, bottom)
            for yy in range(h_top, y1):
                for xx in range(x, min(x + w, x1)):
                    c.set(xx, yy, body)
            if r.random() < 0.35 and w >= 5:  # a stepped roof
                c.rect(x + 1, h_top - 2, w - 2, 2, body)
            for yy in range(h_top + 2, y1 - 1, 2):
                for xx in range(x + 1, min(x + w - 1, x1), 2):
                    if r.random() < rate:
                        c.set(xx, yy, r.choice(lit))
            x += w + r.choice([0, 0, 1])

    towers(3, 25, 34, "#1f2457", ["#3f4690", "#8a73c8", "#c39a5c"], 0.22, 4, 8)
    towers(11, 31, 40, "#121637", ["#ffd27a", "#ffb35c", "#ffd27a", "#7fe3d4", "#ff8fb0"], 0.34, 5, 10)
    # the radio mast on the right, with its light on top (the page blinks it)
    mx, my = MAST
    c.rect(mx - 1, my + 2, 3, y1 - my - 2, "#121637")
    for yy in range(my + 3, y1, 3):
        c.set(mx - 1, yy, "#1f2457")
        c.set(mx + 1, yy + 1, "#1f2457")
    c.rect(mx, my + 1, 1, 1, "#121637")
    c.set(mx, my, "#ff5a4f")

    # the frame: a top rail, two mullions and the sill
    c.rect(x0 - 1, y0 - 1, x1 - x0 + 2, 1, "#060918")
    c.rect(x0 - 1, y0, 1, y1 - y0, "#060918")
    c.rect(x1, y0, 1, y1 - y0, "#060918")
    for mxl in MULLIONS:
        c.rect(mxl, y0, 2, y1 - y0, "#070a1c")
        c.rect(mxl, y0, 1, y1 - y0, "#1c2350")  # lit from the city
    c.rect(x0 - 1, y1, x1 - x0 + 2, 1, "#3a4585")
    c.rect(x0 - 1, y1 + 1, x1 - x0 + 2, 1, "#1b2148")

    # the rig across the top, with three warm lamps
    c.rect(0, 0, W, 2, "#05070f")
    for lx in (12, 48, 84):
        c.rect(lx - 2, 2, 5, 1, "#252b48")
        c.rect(lx - 1, 3, 3, 1, "#ffe1a0")

    # ON AIR, lit, hanging in front of the window
    ox, oy = 5, 8
    c.rect(ox - 1, oy - 1, 31, 11, "#3a1220")  # a faint halo
    c.rect(ox, oy, 29, 9, "#22080c")
    c.rect(ox + 1, oy + 1, 27, 7, "#b3242a")
    c.rect(ox + 1, oy + 1, 27, 1, "#d8463f")
    c.rect(ox + 1, oy + 7, 27, 1, "#8f1b20")
    c.text(ox + 3, oy + 2, "ON AIR", "#fff0e8")
    c.rect(ox + 6, oy - 3, 1, 2, "#252b48")  # its wires
    c.rect(ox + 22, oy - 3, 1, 2, "#252b48")
    return c


def props(c):
    """In front of Kim: the monitor and the trophy, standing on the desk."""
    # the monitor, its back to the window, code on its screen
    bx, by, bw, bh = 5, 39, 22, 12
    c.rect(bx, by, bw, bh, "#05070f")
    sx, sy, sw, sh = bx + 1, by + 1, bw - 2, bh - 2
    top, bottom = rgb("#3b2f86"), rgb("#1b5d93")
    for y in range(sh):
        t = y / (sh - 1)
        row = tuple(round(top[k] + (bottom[k] - top[k]) * t) for k in range(3))
        shade = 0.86 if y % 2 else 1.0  # its own scanlines
        for x in range(sw):
            c.set(sx + x, sy + y, tuple(int(v * shade) for v in row) + (255,))
    c.rect(sx, sy, sw, 1, "#5b55b8")  # the lit top edge
    code = [
        "..#...#.#..",
        ".#....#..#.",
        "#....#....#",
        ".#..#....#.",
        "..#.#...#..",
    ]
    c.sprite(sx + 3, sy + 3, code, {"#": "#0c2440"})
    c.sprite(sx + 2, sy + 2, code, {"#": "#5cdbc4"})
    c.rect(bx + 9, by + bh, 4, 2, "#141a36")  # its neck
    c.rect(bx + 6, by + bh + 2, 10, 1, "#252b48")  # and foot, on the desk

    # the trophy at the end of the desk, in its own small light
    tx, ty = 80, 42
    for y in range(ty - 4, ty + 12):
        for x in range(tx - 3, tx + 13):
            d = ((x - tx - 4) / 8) ** 2 + ((y - ty - 4) / 9) ** 2
            if d < 1 and (x + y) % 3 == 0:
                lift(c, x, y, (22, 18, 8))
    c.sprite(tx, ty, [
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
        "..BBBBB..",
    ], {"Y": "#f5b82e", "H": "#fff1b8", "s": "#c4800f", "B": "#2a1d2a", "W": "#e9e2ef"})


def desk(c):
    """The anchor desk, in front of Kim; mostly behind the lower third."""
    y0 = VISIBLE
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
# Kim's palette: every pixel of the portrait is one of these
HAIR = ["#0c0809", "#191214", "#2a1f21", "#47302f"]
SKIN = ["#6f4139", "#a0675a", "#c08676", "#d6a192"]
MOUTH = ["#8a4a40", "#9c5a4e"]
SHIRT = ["#fafcff", "#dcdde6", "#a9abbb"]
SUIT = ["#0d0c10", "#17161c", "#24232c", "#36343f"]
KIM_PAL = HAIR + SKIN + MOUTH + SHIRT + SUIT
RIM_HAIR, RIM_SUIT = "#55497a", "#3b3a58"
LASH, IRIS, EYE_WHITE = "#1c1213", "#2e1e1d", "#d9c6c1"


def lab(c):
    def lin(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4

    r, g, b = (lin(v) for v in c[:3])
    x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089

    def f(t):
        return t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116

    return (116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z)))


def luma(c):
    return (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000


def despeckle(im):
    """A lone pixel unlike all four neighbours takes their most common colour."""
    px = im.load()
    for y in range(1, im.height - 1):
        for x in range(1, im.width - 1):
            c = px[x, y]
            if not c[3]:
                continue
            around = [px[x - 1, y], px[x + 1, y], px[x, y - 1], px[x, y + 1]]
            if all(n[3] for n in around) and c not in around:
                common = max(set(around), key=around.count)
                if around.count(common) >= 3:
                    px[x, y] = common


def smooth(im, colours):
    """Inside the skin, a pixel outvoted by its eight neighbours joins them,
    so the face shades in broad, calm areas instead of a speckle."""
    px = im.load()
    snap = im.copy().load()
    for y in range(1, im.height - 1):
        for x in range(1, im.width - 1):
            if snap[x, y] not in colours:
                continue
            nb = [snap[x + dx, y + dy] for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]
            nb = [n for n in nb if n in colours]
            if len(nb) >= 6:
                m = max(set(nb), key=nb.count)
                if nb.count(m) >= 5:
                    px[x, y] = m


def kim_cutout():
    src = Image.open(ROOT / "assets" / "profile" / "kim.png").convert("RGBA")
    # clarity first, so the eyes, brows and mouth survive the shrink
    clear = src.convert("RGB").filter(ImageFilter.UnsharpMask(radius=6, percent=60, threshold=0))
    size = round(src.width * KIM_SCALE)
    small = clear.resize((size, size), Image.BOX)
    alpha = src.getchannel("A").resize((size, size), Image.BOX).point(lambda a: 255 if a >= 140 else 0)

    pal = [(rgb(h), lab(rgb(h))) for h in KIM_PAL]
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    sp, ap, op = small.load(), alpha.load(), out.load()
    for y in range(size):
        for x in range(size):
            if not ap[x, y]:
                continue
            L = lab(sp[x, y])
            best = min(pal, key=lambda p: (p[1][0] - L[0]) ** 2 + (p[1][1] - L[1]) ** 2 + (p[1][2] - L[2]) ** 2)
            op[x, y] = best[0]
    despeckle(out)

    # the skin, cel-shaded: three tones from a softened map of the light on
    # the face, so it shades in calm bands instead of a speckle
    skin_set = {rgb(h) for h in SKIN}
    light = src.convert("L").filter(ImageFilter.GaussianBlur(9)).resize((size, size), Image.BOX).load()
    cells = [(x, y) for y in range(size) for x in range(size) if op[x, y] in skin_set]
    levels = sorted(light[x, y] for x, y in cells)
    lo, hi = levels[int(len(levels) * 0.2)], levels[int(len(levels) * 0.55)]
    for x, y in cells:
        v = light[x, y]
        op[x, y] = rgb(SKIN[1] if v < lo else SKIN[2] if v < hi else SKIN[3])
    # under the chin the photo's shadow is as dark as hair: it is skin in shade
    hair_set = {rgb(h) for h in HAIR}
    chin0, chin1 = round((MOUTH_AT[1] + 20) * KIM_SCALE), round(COLLAR_Y * KIM_SCALE)
    for y in range(chin0, chin1):
        for x in range(size):
            if op[x, y] in hair_set:
                op[x, y] = rgb(SKIN[0])
    smooth(out, skin_set)

    # the eyes, drawn: a lash line, the iris under it, white at the corners
    for ex, ey in EYE_AT:
        x, y = round(ex * KIM_SCALE) - 2, round(ey * KIM_SCALE) - 1
        for i in range(4):
            op[x + i, y] = rgb(LASH)
        op[x, y + 1] = op[x + 3, y + 1] = rgb(EYE_WHITE)
        op[x + 1, y + 1] = op[x + 2, y + 1] = rgb(IRIS)
    # the nose: two soft shadows under it
    nx, ny = round(MOUTH_AT[0] * KIM_SCALE), round(NOSE_Y * KIM_SCALE)
    op[nx - 1, ny] = op[nx + 1, ny] = rgb(SKIN[1])
    # the smile, drawn: a short line with its corners turned up
    mx, my = round(MOUTH_AT[0] * KIM_SCALE), round(MOUTH_AT[1] * KIM_SCALE)
    for x in range(mx - 2, mx + 3):
        op[x, my] = rgb(MOUTH[0])
    op[mx - 3, my - 1] = op[mx + 3, my - 1] = rgb(MOUTH[1])

    # a rim of light along the top and sides of the hair and the shoulders,
    # and a darker edge where skin meets the night
    hair, suit, skin = {rgb(h) for h in HAIR}, {rgb(h) for h in SUIT}, {rgb(h) for h in SKIN}
    edge = []
    for y in range(size):
        for x in range(size):
            if not op[x, y][3]:
                continue
            outside = [(dx, dy) for dx, dy in ((-1, 0), (1, 0), (0, -1)) if not (0 <= x + dx < size and 0 <= y + dy < size) or not op[x + dx, y + dy][3]]
            if outside:
                edge.append((x, y))
    for x, y in edge:
        c = op[x, y]
        if c in hair:
            op[x, y] = rgb(RIM_HAIR)
        elif c in suit:
            op[x, y] = rgb(RIM_SUIT)
        elif c in skin:
            op[x, y] = rgb(SKIN[0])
    return out


def blink_of(cut):
    """Each eye closes: the lash line drops a row and the lid covers the iris."""
    b = cut.copy()
    px = b.load()
    lid = rgb(SKIN[3])
    for ex, ey in EYE_AT:
        x, y = round(ex * KIM_SCALE) - 2, round(ey * KIM_SCALE) - 1
        for i in range(4):
            px[x + i, y] = lid
            px[x + i, y + 1] = rgb(LASH)
    return b


def portrait():
    cut = kim_cutout()
    for name, who in (("kim", cut), ("kim-blink", blink_of(cut))):
        c = studio()
        c.im.alpha_composite(who, KIM_AT)
        props(c)
        desk(c)
        c.im.convert("RGB").save(OUT / f"{name}.png", optimize=True)


# ------------------------------------------------------------ channels
def quantize(rgb_im, colors):
    return rgb_im.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")


def logo_card(src, bg=None, fill=0.86):
    """A logo on its own colour, as large as the picture above the lower
    third allows, centred in it."""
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
    return centred(im.crop(mask.getbbox()), bg, W * fill, VISIBLE * 0.8)


def centred(art, bg, max_w, max_h):
    """Scale `art` to fit max_w x max_h and centre it above the lower third."""
    k = min(max_w / art.width, max_h / art.height)
    art = art.resize((max(1, round(art.width * k)), max(1, round(art.height * k))), Image.LANCZOS)
    card = Image.new("RGB", (W, H), bg)
    card.paste(art, ((W - art.width) // 2, (VISIBLE - art.height) // 2))
    return card


def window_card(src, cx, top, height):
    """A 4:3 window of a picture: centred on column cx (source px), from row
    `top`, `height` rows tall."""
    im = Image.open(src).convert("RGB")
    w = round(height * W / H)
    x0 = max(0, min(im.width - w, round(cx - w / 2)))
    return im.crop((x0, top, x0 + w, top + height)).resize((W, H), Image.LANCZOS)


def finish(card, colors=28):
    card = ImageEnhance.Contrast(card).enhance(1.08)
    card = ImageEnhance.Color(card).enhance(1.12)
    card = card.filter(ImageFilter.UnsharpMask(radius=1, percent=50, threshold=3))
    return quantize(card, colors)


P = ROOT / "assets" / "images" / "projects"
FILMS = ROOT / "assets" / "films"


def devtayo():
    """DevTayo's mark and its line, Tara, build tayo., from the launch film's
    poster, over the address bar of its landing page, redrawn in pixels."""
    im = Image.open(FILMS / "devtayo-launch-film-poster.webp").convert("RGB")
    bg = im.getpixel((4, 4))
    head = im.crop((338, 90, 927, 326))
    k = min(84 / head.width, 31 / head.height)
    head = head.resize((round(head.width * k), round(head.height * k)), Image.LANCZOS)
    url = "DEVTAYO.PAGES.DEV"
    text_w = sum(len(FONT[ch][0]) + 1 for ch in url) - 1
    pill_w, pill_h = text_w + 16, 9
    gap = 5
    top = (VISIBLE - (head.height + gap + pill_h)) // 2
    card = Image.new("RGB", (W, H), bg)
    card.paste(head, ((W - head.width) // 2, top))
    c = Canvas(W, H, "#000000")
    c.im = card.convert("RGBA")
    c.px = c.im.load()
    px0, py0 = (W - pill_w) // 2, top + head.height + gap
    c.rect(px0 + 1, py0, pill_w - 2, pill_h, "#f4f2ee")  # the bar, its corners rounded
    c.rect(px0, py0 + 1, pill_w, pill_h - 2, "#f4f2ee")
    c.sprite(px0 + 3, py0 + 2, [".###.", "#.#.#", "#####", "#.#.#", ".###."], {"#": "#7b8096"})  # the globe
    c.text(px0 + 11, py0 + 2, url, "#1d2033")
    c.rect(px0 + 11, py0 + 8, text_w, 1, "#e48f86")  # underlined, as on the page
    return c.im.convert("RGB")


CHANNELS = [
    # the title screen, centred on its title, the little planet under it
    ("pieces-of-home", lambda: window_card(P / "pieces-of-home/01-title-screen.webp", 817, 20, 720)),
    ("devtayo", devtayo),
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
