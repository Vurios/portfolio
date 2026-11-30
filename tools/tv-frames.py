"""Draw the pixel frames for Kim TV, the television in the hero.

The screen is 96 x 72 (4:3). The page lays its lower third over rows 54 to
66, so each picture is composed for the 54 rows above it.

  channel 01   Kim at the anchor desk of a late-night show: the studio
               window behind, with the city at night in it, the ON AIR
               sign, a monitor on the desk with code on it and a small
               trophy at the end of the desk (kim.png, and kim-blink.png).
               This channel has twice the density, 192 x 144: the set is
               drawn in 2 x 2 dots like every other channel, and Kim, from
               assets/profile/kim.png, in single ones. At 96 x 72 Kim's
               face had 25 dots across and no way to look like Kim; at
               twice that, the photo shrunk into a palette of 32 colours
               is Kim, and still pixel art
  channels 02+ a title card for each project, 96 x 72, cut from its real
               pictures and centred in the picture above the lower third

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

# Channel 01 has DENSITY dots to a screen pixel. Kim: photo px -> dots,
# and where the photo's top-left lands, in dots (the face is centred on
# column 48 of the screen)
DENSITY = 2
KIM_SCALE = 0.26
KIM_AT = (32, 2)
KIM_COLOURS = 32
# the photo's eyes (photo px), to shut them for the blink
EYES = [(176, 160, 222, 182), (259, 160, 309, 182)]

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
    """A picture drawn in screen pixels, each `scale` x `scale` dots."""

    def __init__(self, w, h, fill, scale=1):
        self.im = Image.new("RGBA", (w * scale, h * scale), rgb(fill))
        self.px = self.im.load()
        self.w, self.h, self.s = w, h, scale

    def dots(self, x, y):
        s = self.s
        return [(xx, yy) for yy in range(y * s, y * s + s) for xx in range(x * s, x * s + s)]

    def set(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            c = rgb(c) if isinstance(c, str) else c
            for d in self.dots(x, y):
                self.px[d] = c

    def lift(self, x, y, amount):
        """Lighten a pixel by (r, g, b)."""
        for d in self.dots(x, y):
            r, g, b, a = self.px[d]
            self.px[d] = (min(255, r + amount[0]), min(255, g + amount[1]), min(255, b + amount[2]), a)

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
    # for Pieces of Home's address, on its cover (tools/covers.py)
    "F": ["###", "#..", "##.", "#..", "#.."],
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
    c.lift(x, y, amount)


# ---------------------------------------------------------- the studio
GLASS = (3, 6, 93, 46)  # the window behind the desk: x0, y0, x1, y1
MULLIONS = (23, 72)


def studio(scale=1):
    c = Canvas(W, H, "#0c1130", scale)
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
BACK = (30, 30, 78)  # about the window behind Kim's head, for the edge dots
RIM = (79, 67, 120)  # the window's light on the top of the hair


def kim_cutout():
    """Kim from the photo at KIM_SCALE, in a palette of KIM_COLOURS colours
    with no dither, so the face keeps its shape and its light and reads as
    pixel art: lightly sharpened first so the eyes and the smile survive the
    shrink, then each lone speck joins its neighbours, and the top of the
    hair catches the window's light."""
    photo = Image.open(ROOT / "assets" / "profile" / "kim.png").convert("RGBA")
    size = round(photo.width * KIM_SCALE)
    flat = Image.new("RGBA", photo.size, BACK + (255,))
    flat.alpha_composite(photo)
    sharp = flat.convert("RGB").filter(ImageFilter.UnsharpMask(radius=3, percent=50, threshold=2))
    small = sharp.resize((size, size), Image.BOX)
    cut = small.quantize(colors=KIM_COLOURS, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")
    alpha = photo.getchannel("A").resize((size, size), Image.BOX).point(lambda a: 255 if a >= 128 else 0)
    px, on = cut.load(), alpha.load()
    was = cut.copy().load()
    for y in range(1, size - 1):  # a dot none of its four neighbours share takes the colour of most of its eight
        for x in range(1, size - 1):
            c = was[x, y]
            four = [was[x + 1, y], was[x - 1, y], was[x, y + 1], was[x, y - 1]]
            if not on[x, y] or c in four:
                continue
            eight = four + [was[x + 1, y + 1], was[x - 1, y - 1], was[x + 1, y - 1], was[x - 1, y + 1]]
            best = max(set(eight), key=eight.count)
            if eight.count(best) >= 4:
                px[x, y] = best
    cut.putalpha(alpha)
    px = cut.load()
    top = min(y for y in range(size) for x in range(size) if on[x, y])
    for y in range(top, top + 34):  # the rim, two thirds of the way to the light
        for x in range(size):
            r, g, b, a = px[x, y]
            open_side = any(not on[x + dx, y + dy] for dx, dy in ((-1, 0), (1, 0), (0, -1)) if 0 <= x + dx < size and 0 <= y + dy < size)
            if a and open_side and r + g + b < 160:
                px[x, y] = tuple(v + (l - v) * 2 // 3 for v, l in zip((r, g, b), RIM)) + (255,)
    return cut


def blink_of(cut):
    """The eyes shut: in each eye the dark dots take the colour of the lid
    above them, and the lid's edge runs across as one soft line, its ends a
    dot higher, the way a closed eye curves."""
    b = cut.copy()
    px = b.load()
    k = KIM_SCALE
    for x0, y0, x1, y1 in EYES:
        box = [(x, y) for y in range(int(y0 * k), int(y1 * k) + 1) for x in range(int(x0 * k), int(x1 * k) + 1)]
        dark = {(x, y) for x, y in box if sum(px[x, y][:3]) < 300}
        if not dark:
            continue
        cols = {}
        for x, y in dark:
            cols.setdefault(x, []).append(y)
        xa, xb = min(cols), max(cols)
        lows = sorted(max(ys) for ys in cols.values())
        row = lows[len(lows) // 2]
        deepest = min((px[d] for d in dark), key=lambda c: sum(c[:3]))
        for x, ys in cols.items():
            lid = px[x, min(ys) - 1]
            for y in range(min(ys), max(ys) + 1):
                px[x, y] = lid
        for x in range(xa, xb + 1):
            y = row - 1 if x in (xa, xb) else row
            lid = px[x, y]
            px[x, y] = tuple((d * 3 + l * 2) // 5 for d, l in zip(deepest[:3], lid[:3])) + (255,)
    return b


def portrait():
    """Channel 01 at DENSITY dots a pixel: the set as on every channel, Kim
    in single dots in front of it."""
    cut = kim_cutout()
    for name, who in (("kim", cut), ("kim-blink", blink_of(cut))):
        c = studio(DENSITY)
        c.im.alpha_composite(who, KIM_AT)
        props(c)
        desk(c)
        c.im.convert("RGB").save(OUT / f"{name}.png", optimize=True)


# ------------------------------------------------------------ channels
def quantize(rgb_im, colors):
    return rgb_im.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE).convert("RGB")


def centred(art, bg, max_w, max_h):
    """Scale `art` to fit max_w x max_h and centre it above the lower third."""
    k = min(max_w / art.width, max_h / art.height)
    art = art.resize((max(1, round(art.width * k)), max(1, round(art.height * k))), Image.LANCZOS)
    card = Image.new("RGB", (W, H), bg)
    card.paste(art, ((W - art.width) // 2, (VISIBLE - art.height) // 2))
    return card


def window_card(src, cx, top, height):
    """A 4:3 window of a picture (a path, or the picture): centred on column
    cx (source px), from row `top`, `height` rows tall."""
    im = src if isinstance(src, Image.Image) else Image.open(src).convert("RGB")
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


def paint_out(im, masks, rounds=60):
    """Fill the dots each mask picks (a test on the colour, inside a box)
    from what surrounds them, by averaging inwards, then smoothing."""
    px = im.load()
    picked = set()
    for test, (x0, y0, x1, y1) in masks:
        for y in range(y0, y1):
            for x in range(x0, x1):
                if test(px[x, y]):
                    picked |= {(x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)}  # and their soft edges
    vals = dict.fromkeys(picked)
    order = sorted(picked, key=lambda d: (d[1], d[0]))
    for _ in range(rounds):
        for x, y in order:
            near = [vals[q] if q in vals else px[q] for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))]
            near = [v for v in near if v is not None]
            if near:
                vals[(x, y)] = tuple(sum(v[i] for v in near) / len(near) for i in range(3))
    for d, v in vals.items():
        if v is not None:
            px[d] = tuple(round(c) for c in v)
    return im


_TITLE = []


def title_screen():
    """Pieces of Home's title screen without the hints the game lays over
    it: the dashed box round BEGIN, "Pull the chain" and its arrow, and the
    Sound key in the corner."""
    if not _TITLE:
        im = Image.open(P / "pieces-of-home" / "01-title-screen.webp").convert("RGB")
        _TITLE.append(paint_out(im, [
            (lambda c: True, (928, 468, 1132, 536)),  # the label and its shadow
            (lambda c: sum(c) > 600, (850, 476, 940, 520)),  # its arrow
            (lambda c: sum(c) > 600, (696, 446, 850, 560)),  # the dashed box
            (lambda c: True, (14, 918, 160, 990)),  # the Sound key
        ]))
    return _TITLE[0].copy()


GLOBE = [".###.", "#.#.#", "#####", "#.#.#", ".###."]
ARROW = ["..###", "...##", "..#.#", ".#...", "#...."]  # opens elsewhere


def address_bar(rect, url):
    """A site's address as a pixel address bar that reads as a link: a
    globe, the address in dark pixel type, underlined in coral, and the
    arrow of a link that opens elsewhere, on a white rounded bar with a hard
    shadow. rect(x, y, w, h, colour) fills in pixels from the bar's top
    left. Gives the bar's size, its shadow included."""
    tw = sum(len(FONT[ch][0]) + 1 for ch in url) - 1
    w, h = tw + 22, 10
    for d, colour in ((1, "#0b0d18"), (0, "#fbf9f5")):  # the shadow, then the bar
        rect(d + 1, d, w - 2, h, colour)
        rect(d, d + 1, w, h - 2, colour)

    def dots(x0, y0, rows, colour):
        for j, row in enumerate(rows):
            for i, dot in enumerate(row):
                if dot == "#":
                    rect(x0 + i, y0 + j, 1, 1, colour)

    dots(3, 2, GLOBE, "#5d6380")
    x = 11
    for ch in url:
        dots(x, 2, FONT[ch], "#141826")
        x += len(FONT[ch][0]) + 1
    rect(11, 8, tw, 1, "#e5604f")  # underlined, as links are
    dots(11 + tw + 3, 2, ARROW, "#e5604f")
    return w + 1, h + 1


def devtayo():
    """DevTayo's mark and its line, Tara, build tayo., from the launch film's
    poster, over its address bar, redrawn in pixels."""
    im = Image.open(FILMS / "devtayo-launch-film-poster.webp").convert("RGB")
    bg = im.getpixel((4, 4))
    head = im.crop((338, 90, 927, 326))
    k = min(84 / head.width, 31 / head.height)
    head = head.resize((round(head.width * k), round(head.height * k)), Image.LANCZOS)
    url = "DEVTAYO.PAGES.DEV"
    bar_w, bar_h = address_bar(lambda *a: None, url)
    gap = 4
    top = (VISIBLE - (head.height + gap + bar_h)) // 2
    card = Image.new("RGB", (W, H), bg)
    card.paste(head, ((W - head.width) // 2, top))
    c = Canvas(W, H, "#000000")
    c.im = card.convert("RGBA")
    c.px = c.im.load()
    x0, y0 = (W - bar_w) // 2, top + head.height + gap
    address_bar(lambda x, y, w, h, colour: c.rect(x0 + x, y0 + y, w, h, colour), url)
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
    ("pieces-of-home", lambda: window_card(title_screen(), 817, 20, 720)),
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
