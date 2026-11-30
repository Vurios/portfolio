"""Draw the pixel frames for Kim TV, the television in the hero.

Every frame is 96 x 72 (a 4:3 screen). The page lays its lower third over
rows 54 to 66, so each picture is composed for the 54 rows above it.

  channel 01   Kim at the anchor desk of a late-night show: the studio
               window behind, with the city at night in it, the ON AIR
               sign, a monitor on the desk with code on it and a small
               trophy at the end of the desk. Kim comes from
               assets/profile/kim.png: the shapes and the light are the
               photo's own, painted in a fixed palette of a few tones a
               region, with a rim of light from the window; the eyes, the
               brows and the smile are drawn where the photo has them, so
               it is Kim and still reads as pixel art (kim.png, and
               kim-blink.png)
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
KIM_SCALE = 0.13
KIM_AT = (16, 1)
# In the photo (source px): the chin, the collar, and the face below the
# fringe and between the sideburns, where anything dark is a feature and
# not hair
CHIN_Y = 311
COLLAR_Y = 352
FACE = (170, 141, 318, 318)
# Where the features fall in the cutout at KIM_SCALE (cutout px), measured
# on the photo shrunk to that size: each eye's left column (6 px wide, the
# lash line on EYE_ROW), the brows' row, the nostrils' row, and the lip
# line's left end and row
EYES = (22, 34)
EYE_ROW = 21
BROW_ROW = 19
NOSE_ROW = 29
SMILE = (28, 32)

# What the page draws on top (js/pixel.js keeps the same numbers)
CURSOR = (11, 47, 1, 3)  # after the closing brace on the desk monitor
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
    # for the projects' lines
    "M": ["#.#", "###", "###", "#.#", "#.#"],
    "C": [".##", "#..", "#..", "#..", ".##"],
    "H": ["#.#", "#.#", "###", "#.#", "#.#"],
    "B": ["##.", "#.#", "##.", "#.#", "##."],
    "K": ["#.#", "#.#", "##.", "#.#", "#.#"],
    "L": ["#..", "#..", "#..", "#..", "###"],
    # for Bicol University, on the library's channel
    "U": ["#.#", "#.#", "#.#", "#.#", "###"],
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
    ox, oy = 3, 8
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
    # the monitor: an editor filling the screen, a few lines of code in
    # colour, the cursor (drawn by the page) after the closing brace
    bx, by, bw, bh = 5, 39, 22, 12
    c.rect(bx, by, bw, bh, "#05070f")
    sx, sy, sw, sh = bx + 1, by + 1, bw - 2, bh - 2
    c.rect(sx, sy, sw, sh, "#111a3a")
    c.rect(sx, sy, sw, 1, "#27305e")  # the title bar, with its three dots
    for i, col in enumerate(("#ff5f57", "#febc2e", "#28c840")):
        c.set(sx + 1 + i * 2, sy, col)
    kw, name, plain, text, brace = "#ff7ab2", "#5cdbc4", "#c9cbe0", "#9be38a", "#ffd452"
    code = [
        (2, [(3, 4, kw), (8, 3, name), (12, 1, plain), (14, 1, brace)]),  # const kim = {
        (4, [(5, 4, plain), (10, 7, text)]),  # build: 'web, mobile'
        (6, [(5, 3, plain), (9, 4, kw)]),  # ship: true
        (8, [(3, 1, brace)]),  # }
    ]
    for row, tokens in code:
        c.set(sx + 1, sy + row, "#3a4472")  # the line number
        for x, n, col in tokens:
            c.rect(sx + x, sy + row, n, 1, col)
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
# Kim's palette: every pixel of the portrait is one of these. Each region
# has its own few tones, darkest first.
TONES = {
    "skin": ["#764139", "#a76a5e", "#c98f82", "#e0ac9f", "#f1c8bc"],
    "hair": ["#09070a", "#171116", "#281d23", "#423038"],
    "shirt": ["#9c98a8", "#d3d0da", "#f7f5f3"],
    "suit": ["#0c0b0f", "#18161c", "#26242c", "#3a3843"],
    "tie": ["#0a090c", "#24222a"],
}
# where each region's tones break, as shares of its pixels from the darkest
BREAKS = {"skin": (0.05, 0.2, 0.55, 0.88), "hair": (0.3, 0.75, 0.95), "suit": (0.35, 0.8, 0.96)}
RIM = {"hair": "#4f4378", "suit": "#36345a"}  # the window's light on the edges
LASH, IRIS, EYE_WHITE, BROW = "#160d10", "#2c1b1e", "#d9c3bd", "#3b2a2d"
LIP_LINE, LIP_UP, LIP_LOW = "#8a434b", "#b46f72", "#d39598"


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


def regions(photo, size, s=4):
    """What each pixel of the cutout is (hair, skin, shirt, tie or suit),
    decided at s times the size and settled by a vote of the s x s block."""
    n = size * s
    px = photo.resize((n, n), Image.BOX).load()
    k = n / photo.width
    chin, collar = CHIN_Y * k, COLLAR_Y * k
    fx0, fy0, fx1, fy1 = (v * k for v in FACE)
    fine = [[None] * n for _ in range(n)]
    for y in range(n):
        for x in range(n):
            r, g, b, a = px[x, y]
            if a < 128:
                continue
            L, A, B = lab((r, g, b))
            C = (A * A + B * B) ** 0.5
            if y < chin:
                dark = L < 34 and C < 20
                face = fx0 <= x <= fx1 and fy0 <= y <= fy1
                v = "hair" if dark and not face else "skin"
            elif L > 68 and C < 14:
                v = "shirt"
            elif C >= 14 and L > 20 and y < collar + 6 * s:
                v = "skin"  # the neck
            elif L < 34 and abs(x - 250 * k) < 24 * k and y > collar:
                v = "tie"
            else:
                v = "suit"
            fine[y][x] = v
    kind = [[None] * size for _ in range(size)]
    for y in range(size):
        for x in range(size):
            votes = {}
            for yy in range(y * s, y * s + s):
                for xx in range(x * s, x * s + s):
                    votes[fine[yy][xx]] = votes.get(fine[yy][xx], 0) + 1
            best = max(votes, key=votes.get)
            if best is None and votes[None] < s * s * 0.6:
                best = max((v for v in votes if v), key=votes.get)  # an edge leans in
            kind[y][x] = best
    return kind


def light(photo, size):
    """The photo's lightness at the cutout's size, its local detail lifted a
    little so the nose, the eye sockets and the jaw keep their shape."""
    base = photo.convert("RGB").filter(ImageFilter.GaussianBlur(2)).resize((size, size), Image.BOX)
    soft = base.filter(ImageFilter.GaussianBlur(2.2))
    bp, sp = base.load(), soft.load()
    out = []
    for y in range(size):
        row = []
        for x in range(size):
            L = lab(bp[x, y])[0]
            row.append(L + 0.6 * (L - lab(sp[x, y])[0]))
        out.append(row)
    return out


def kim_base():
    """Kim from the photo: each region painted in its own tones by the
    photo's own light, then tidied so no tone is a lone speck. Returns the
    picture and the region map."""
    photo = Image.open(ROOT / "assets" / "profile" / "kim.png").convert("RGBA")
    size = round(photo.width * KIM_SCALE)
    kind = regions(photo, size)
    lit = light(photo, size)
    chin = round(CHIN_Y * KIM_SCALE)

    def at(x, y):
        return kind[y][x] if 0 <= x < size and 0 <= y < size else None

    breaks = {}
    for k, shares in BREAKS.items():
        vals = sorted(lit[y][x] for y in range(size) for x in range(size) if kind[y][x] == k and (k != "skin" or y < chin))
        breaks[k] = [vals[min(len(vals) - 1, int(len(vals) * s))] for s in shares]
    tone = [[None] * size for _ in range(size)]
    for y in range(size):
        for x in range(size):
            k, v = kind[y][x], lit[y][x]
            if k in breaks:
                t = sum(v >= b for b in breaks[k])
                tone[y][x] = max(1, min(t, 2)) if k == "skin" and y >= chin else t  # the neck, in shade
            elif k == "shirt":
                tone[y][x] = 2 if v > 80 else (1 if v > 62 else 0)
            elif k == "tie":
                tone[y][x] = 1 if v > 14 else 0
    for _ in range(2):  # a tone none of its neighbours share joins theirs
        nxt = [row[:] for row in tone]
        for y in range(size):
            for x in range(size):
                k = kind[y][x]
                if k not in breaks:
                    continue
                nb = sorted(tone[y + dy][x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if at(x + dx, y + dy) == k)
                if len(nb) >= 3 and tone[y][x] not in nb:
                    nxt[y][x] = nb[len(nb) // 2]
        tone = nxt
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    op = out.load()
    for y in range(size):
        for x in range(size):
            if kind[y][x]:
                op[x, y] = rgb(TONES[kind[y][x]][tone[y][x]])
    # the window's light along the top of the hair and on the shoulders
    top = min(y for y in range(size) for x in range(size) if kind[y][x])
    for y in range(size):
        for x in range(size):
            k = kind[y][x]
            if k in RIM and (k == "suit" or y < top + 14):
                if any(at(x + dx, y + dy) is None for dx, dy in ((-1, 0), (1, 0), (0, -1))):
                    op[x, y] = rgb(RIM[k])
    return out, kind


def features(base, kind, blink=False):
    """The eyes (narrow and smiling, or shut), the brows, the nostrils and
    the smile, drawn where the photo has them."""
    im = base.copy()
    px = im.load()

    def put(x, y, c):
        if kind[y][x] == "skin":
            px[x, y] = rgb(c)

    skin, y0 = TONES["skin"], EYE_ROW
    for i, x0 in enumerate(EYES):
        if blink:  # the lid down: a line where the eye was
            for j in range(6):
                put(x0 + j, y0, skin[3])
                put(x0 + j, y0 + 1, LASH)
            continue
        for j in range(1, 5):  # an arch: the lash line, its ends turning down
            put(x0 + j, y0, LASH)
        put(x0, y0 + 1, LASH)
        put(x0 + 5, y0 + 1, LASH)
        put(x0 + 2, y0 + 1, IRIS)
        put(x0 + 3, y0 + 1, IRIS)
        outer, inner = (x0 + 1, x0 + 4) if i == 0 else (x0 + 4, x0 + 1)
        put(outer, y0 + 1, EYE_WHITE)
        put(inner, y0 + 1, IRIS)
    for x0 in EYES:  # the brows, a row under the fringe
        for x in range(x0 - 1, x0 + 6):
            put(x, BROW_ROW, BROW)
    sx, sy = SMILE
    mid = sx + 3.5
    put(round(mid - 2.5), NOSE_ROW, skin[1])  # the nostrils, and the shade between
    put(round(mid + 1.5), NOSE_ROW, skin[1])
    for x in range(round(mid - 1.5), round(mid + 1.5)):
        put(x, NOSE_ROW, skin[2])
    for x in range(sx, sx + 8):  # the smile: the lip line, its corners up
        put(x, sy, LIP_LINE)
    put(sx - 1, sy - 1, LIP_LINE)
    put(sx + 8, sy - 1, LIP_LINE)
    for x in range(sx + 1, sx + 7):
        put(x, sy - 1, LIP_UP)
        put(x, sy + 1, LIP_LOW)
    for x in range(sx + 2, sx + 6):
        put(x, sy + 2, skin[2])  # the shade under the lower lip
    return im


def portrait():
    base, kind = kim_base()
    for name, blink in (("kim", False), ("kim-blink", True)):
        c = studio()
        c.im.alpha_composite(features(base, kind, blink), KIM_AT)
        props(c)
        desk(c)
        c.im.convert("RGB").save(OUT / f"{name}.png", optimize=True)


# ------------------------------------------------------------ channels
def quantize(rgb_im, colors):
    return rgb_im.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")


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


def stack_card(src, mark_x, word_x, line, line_colour):
    """A title card in a centred stack: the project's mark, its name under
    it and one line about it in pixel type, all centred above the lower
    third. mark_x and word_x are the columns (source px) of each part; the
    name's can carry its rows too, to leave a subtitle out, or be text, set
    in white pixel type."""
    im = Image.open(src).convert("RGB")
    bg = im.getpixel((4, 4))
    px = im.load()

    def part(x0, x1, y0=0, y1=None):
        y1 = y1 or im.height
        ys = [y for y in range(y0, y1) for x in range(x0, x1, 3) if sum(abs(px[x, y][k] - bg[k]) for k in range(3)) > 60]
        return im.crop((x0, min(ys), x1, max(ys) + 1))

    def fit(art, h, max_w):
        k = min(h / art.height, max_w / art.width)
        return art.resize((max(1, round(art.width * k)), max(1, round(art.height * k))), Image.LANCZOS)

    def width(s):
        return sum(len(FONT[ch][0]) + 1 for ch in s) - 1

    mark = fit(part(*mark_x), 18, 40)
    named = isinstance(word_x, str)
    word = None if named else fit(part(*word_x), 9, 64)
    word_h = 5 if named else word.height
    total = mark.height + 4 + word_h + 5 + 5
    top = (VISIBLE - total) // 2
    card = Image.new("RGB", (W, H), bg)
    card.paste(mark, ((W - mark.width) // 2, top))
    if word:
        card.paste(word, ((W - word.width) // 2, top + mark.height + 4))
    c = Canvas(W, H, "#000000")
    c.im = card.convert("RGBA")
    c.px = c.im.load()
    if named:
        c.text((W - width(word_x)) // 2, top + mark.height + 4, word_x, "#f7f8fc")
    c.text((W - width(line)) // 2, top + mark.height + 4 + word_h + 5, line, line_colour)
    return c.im.convert("RGB")


CHANNELS = [
    # the title screen, centred on its title, the little planet under it
    ("pieces-of-home", lambda: window_card(P / "pieces-of-home/01-title-screen.webp", 817, 20, 720)),
    ("devtayo", devtayo),
    ("saro", lambda: stack_card(P / "saro/01-logo.webp", (213, 496), (614, 1392), "EMERGENCY DISPATCH", "#9fb3ff")),
    ("argusph", lambda: stack_card(P / "argusph/01-logo.webp", (282, 493), (562, 1361), "INCIDENT REPORTING", "#f5c542")),
    # the library says Bicol University in full, never BU
    ("library-assistant", lambda: stack_card(P / "library-assistant/01-logo.webp", (307, 709), "BICOL UNIVERSITY", "AI BOOK COLLECTION", "#ffa65c")),
]


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    portrait()
    for slug, make in CHANNELS:
        finish(make()).save(OUT / f"{slug}.png", optimize=True)
    print("frames:", ", ".join(sorted(p.name for p in OUT.glob("*.png"))))
