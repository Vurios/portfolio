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
CHIN_Y = 311
COLLAR_Y = 352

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
# Kim's palette: every pixel of the portrait is one of these
HAIR = ["#0c0809", "#191214", "#2a1f21", "#47302f"]
SKIN = ["#6f4139", "#a0675a", "#c08676", "#d6a192"]
MOUTH = ["#8f4a42", "#c27d72"]  # the smile, the lower lip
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


def kim_cutout():
    """Kim, redrawn: each pixel of the shrunken photo is sorted into hair,
    skin, shirt or suit, the regions are tidied, and each is painted in its
    own few tones by rule (shade under the fringe, along the far cheek, the
    jaw and the neck). The eyes, brows, nose and smile are drawn on, so the
    face reads clearly at three screen pixels a dot."""
    src = Image.open(ROOT / "assets" / "profile" / "kim.png").convert("RGBA")
    clear = src.convert("RGB").filter(ImageFilter.UnsharpMask(radius=6, percent=60, threshold=0))
    size = round(src.width * KIM_SCALE)
    small = clear.resize((size, size), Image.BOX).load()
    alpha = src.getchannel("A").resize((size, size), Image.BOX).point(lambda a: 255 if a >= 140 else 0).load()
    light = src.convert("L").filter(ImageFilter.GaussianBlur(6)).resize((size, size), Image.BOX).load()

    # 1. what each pixel is: the nearest colour of each kind decides
    kinds = {"hair": HAIR, "skin": SKIN + MOUTH, "shirt": SHIRT, "suit": SUIT}
    pal = [(k, lab(rgb(h)), rgb(h)) for k, hs in kinds.items() for h in hs]
    kind = [[None] * size for _ in range(size)]
    tone = [[None] * size for _ in range(size)]
    for y in range(size):
        for x in range(size):
            if alpha[x, y]:
                L = lab(small[x, y])
                k, _, c = min(pal, key=lambda p: sum((p[1][i] - L[i]) ** 2 for i in range(3)))
                kind[y][x], tone[y][x] = k, c

    # 2. tidy the regions: a pixel outvoted by its neighbours joins them
    for _ in range(2):
        nxt = [row[:] for row in kind]
        for y in range(1, size - 1):
            for x in range(1, size - 1):
                if kind[y][x] is None:
                    continue
                nb = [kind[y + dy][x + dx] for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]
                nb = [n for n in nb if n]
                best = max(set(nb), key=nb.count) if nb else None
                if best and best != kind[y][x] and nb.count(best) >= 6:
                    nxt[y][x] = best
        kind = nxt
    chin, collar = round(CHIN_Y * KIM_SCALE), round(COLLAR_Y * KIM_SCALE)
    mx = round(MOUTH_AT[0] * KIM_SCALE)
    for y in range(size):
        for x in range(size):
            if kind[y][x] == "suit" and y < chin:
                kind[y][x] = "hair"  # no jacket above the chin
            if chin - 1 <= y <= collar and abs(x - mx) <= 6 and kind[y][x] in ("hair", "suit"):
                kind[y][x] = "skin"  # the neck in its own shadow

    # 3. paint each region by rule
    at = lambda x, y: kind[y][x] if 0 <= x < size and 0 <= y < size else None
    face = [light[x, y] for y in range(chin) for x in range(size) if kind[y][x] == "skin"]
    dark = sorted(face)[int(len(face) * 0.12)]
    locks = sorted(light[x, y] for y in range(size) for x in range(size) if kind[y][x] == "hair")
    sheen = locks[int(len(locks) * 0.86)]
    right = {y: max(x for x in range(size) if kind[y][x] == "skin") for y in range(size) if any(kind[y][x] == "skin" for x in range(size))}
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    op = out.load()
    for y in range(size):
        for x in range(size):
            k = kind[y][x]
            if k == "skin":
                c = SKIN[3]
                if y >= chin:
                    c = SKIN[1] if at(x, y - 1) != "skin" or at(x, y - 2) != "skin" else SKIN[2]
                elif at(x, y - 1) == "hair":
                    c = SKIN[2]  # under the fringe
                elif at(x - 1, y) is None or at(x + 1, y) is None:
                    c = SKIN[1]  # the ears' edges
                elif at(x - 1, y) != "skin" or at(x + 1, y) != "skin" or at(x, y + 1) != "skin":
                    c = SKIN[2] if at(x, y + 1) == "skin" else SKIN[1]  # face edge, jaw
                elif x >= right[y] - 2 or light[x, y] < dark:
                    c = SKIN[2]  # the far cheek, and the hollows
                op[x, y] = rgb(c)
            elif k == "hair":
                c = HAIR[1]
                if light[x, y] >= sheen:
                    c = HAIR[3]
                elif at(x, y + 1) == "skin":
                    c = HAIR[0]
                op[x, y] = rgb(c)
            elif k:
                op[x, y] = tone[y][x]
    # a rim of light along the top and sides of the hair and the shoulders
    for y in range(size):
        for x in range(size):
            k = kind[y][x]
            if k in ("hair", "suit") and any(at(x + dx, y + dy) is None for dx, dy in ((-1, 0), (1, 0), (0, -1))):
                op[x, y] = rgb(RIM_HAIR if k == "hair" else RIM_SUIT)

    # 4. the face, drawn on
    for i, (ex, ey) in enumerate(EYE_AT):
        x0, y0 = round(ex * KIM_SCALE) - 2, round(ey * KIM_SCALE) - 1
        for j in range(4):
            op[x0 + j, y0] = rgb(LASH)
        op[x0, y0 + 1] = op[x0 + 3, y0 + 1] = rgb(EYE_WHITE)
        op[x0 + 1, y0 + 1] = op[x0 + 2, y0 + 1] = rgb(IRIS)
        for j in range(4):  # the brow, a little to the outside
            bx = x0 + j + (1 if i == 0 else -1)
            if kind[y0 - 2][bx] == "skin":
                op[bx, y0 - 2] = rgb(SKIN[1])
    nx, ny = mx, round(NOSE_Y * KIM_SCALE)
    op[nx - 1, ny] = op[nx + 1, ny] = rgb(SKIN[1])
    op[nx + 1, ny - 1] = rgb(SKIN[2])
    my = round(MOUTH_AT[1] * KIM_SCALE)
    for x in range(mx - 2, mx + 3):
        op[x, my] = rgb(MOUTH[0])
    op[mx - 3, my - 1] = op[mx + 3, my - 1] = rgb(SKIN[1])
    for x in range(mx - 1, mx + 2):
        op[x, my + 1] = rgb(MOUTH[1])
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
    name's can carry its rows too, to leave a subtitle out."""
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

    mark = fit(part(*mark_x), 18, 40)
    word = fit(part(*word_x), 9, 64)
    line_w = sum(len(FONT[ch][0]) + 1 for ch in line) - 1
    total = mark.height + 4 + word.height + 5 + 5
    top = (VISIBLE - total) // 2
    card = Image.new("RGB", (W, H), bg)
    card.paste(mark, ((W - mark.width) // 2, top))
    card.paste(word, ((W - word.width) // 2, top + mark.height + 4))
    c = Canvas(W, H, "#000000")
    c.im = card.convert("RGBA")
    c.px = c.im.load()
    c.text((W - line_w) // 2, top + mark.height + 4 + word.height + 5, line, line_colour)
    return c.im.convert("RGB")


CHANNELS = [
    # the title screen, centred on its title, the little planet under it
    ("pieces-of-home", lambda: window_card(P / "pieces-of-home/01-title-screen.webp", 817, 20, 720)),
    ("devtayo", devtayo),
    ("saro", lambda: stack_card(P / "saro/01-logo.webp", (213, 496), (614, 1392), "EMERGENCY DISPATCH", "#9fb3ff")),
    ("argusph", lambda: stack_card(P / "argusph/01-logo.webp", (282, 493), (562, 1361), "INCIDENT REPORTING", "#f5c542")),
    ("library-assistant", lambda: stack_card(P / "library-assistant/01-logo.webp", (307, 709), (777, 1297, 236, 350), "AI BOOK COLLECTION", "#ffa65c")),
]


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    portrait()
    for slug, make in CHANNELS:
        finish(make()).save(OUT / f"{slug}.png", optimize=True)
    print("frames:", ", ".join(sorted(p.name for p in OUT.glob("*.png"))))
