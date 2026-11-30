"""Make the covers: the first picture each project card shows.

A cover is the project's Kim TV channel at full size (tools/tv-frames.py
makes the channels): the project's mark, its name under it and one line in
the set's pixel type, centred on the brand's own colour, the screen a
little darker towards its edges in coarse dither, like the set's walls.
DevTayo's is its mark, its line from the landing page and the address
bar, as on its channel. Pieces of Home's is its title screen in 320 x 200
pixels, finer than its channel so the title reads. The card already names
the channel, so the cover does not.

    python -I tools/covers.py

writes assets/images/projects/<project>/00-cover.webp (1600 x 1000, the
cards' 16:10), and DevTayo's landing page slide, its hero only, from the
capture kept in assets/images/_originals/projects/devtayo/. Run
tools/thumbs.py after it. Needs Pillow; the library's name is set in Segoe
UI, as on its logo (Windows has it).
"""
import importlib.util
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PROJECTS = ROOT / "assets" / "images" / "projects"
ORIGINALS = ROOT / "assets" / "images" / "_originals" / "projects"
W, H = 1600, 1000

# the set's 3 x 5 pixel type, shared with the channels
_spec = importlib.util.spec_from_file_location("tv_frames", Path(__file__).with_name("tv-frames.py"))
_tv = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_tv)
FONT = _tv.FONT
FONTS = Path("C:/Windows/Fonts")


def text_width(s):
    return sum(len(FONT[ch][0]) + 1 for ch in s) - 1


def pixel_text(draw, x, y, s, colour, unit):
    """Pixel type with every dot `unit` px square."""
    for ch in s:
        glyph = FONT[ch]
        for j, row in enumerate(glyph):
            for i, dot in enumerate(row):
                if dot == "#":
                    draw.rectangle([x + i * unit, y + j * unit, x + (i + 1) * unit - 1, y + (j + 1) * unit - 1], fill=colour)
        x += (len(glyph[0]) + 1) * unit


def fit(im, h=None, w=None):
    """Scale to a height or a width (or within both), keeping the shape."""
    k = min(v / d for v, d in ((h, im.height), (w, im.width)) if v)
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def screen(bg, parts, gaps):
    """Stack the parts (pictures, or parts that draw themselves) centred on
    the brand colour, and darken the screen towards its edges."""
    card = Image.new("RGB", (W, H), bg)
    draw = ImageDraw.Draw(card)
    heights = [p.height for p in parts]
    total = sum(heights) + sum(gaps)
    y = round((H - total) / 2) - 12  # a touch above the middle, where the eye puts it
    for i, p in enumerate(parts):
        if isinstance(p, Image.Image):
            card.paste(p, ((W - p.width) // 2, y))
        else:
            p.draw(card, draw, y)
        y += heights[i] + (gaps[i] if i < len(gaps) else 0)
    return edges(card)


BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
CELL = 10  # the size of a dither dot, in px


def edges(card, cell=CELL):
    """The screen a little darker towards its edges, in two steps dithered
    in coarse dots, the way the set's own walls are shaded (a smooth
    gradient would band on these dark colours)."""
    cols, rows = W // cell, H // cell
    mask = Image.new("L", (cols, rows))
    mp = mask.load()
    for y in range(rows):
        for x in range(cols):
            d = ((x + 0.5 - cols / 2) / (cols / 2)) ** 2 + ((y + 0.5 - rows / 2) / (rows / 2)) ** 2
            level = max(0.0, d - 0.55) * 2.6  # 0 in the middle, 2 in the corners
            step = int(level) + (1 if level % 1 > BAYER[(y & 3) * 4 + (x & 3)] / 16 else 0)
            mp[x, y] = (0, 128, 255)[min(2, step)]
    mask = mask.resize((W, H), Image.NEAREST)
    one = ImageEnhance.Brightness(card).enhance(0.86)
    two = ImageEnhance.Brightness(card).enhance(0.74)
    out = Image.composite(one, card, mask.point(lambda v: 255 if v >= 128 else 0))
    return Image.composite(two, out, mask.point(lambda v: 255 if v == 255 else 0))


class Line:
    """One line of pixel type, as a part of the stack."""

    def __init__(self, s, colour, unit=10):
        self.s, self.colour, self.unit = s, colour, unit
        self.width = text_width(s) * unit
        self.height = 5 * unit

    def draw(self, card, draw, y):
        pixel_text(draw, (W - self.width) // 2, y, self.s, self.colour, self.unit)


class Address:
    """DevTayo's address bar in pixels: a globe and the address, underlined
    as on the page, on a light rounded bar."""

    def __init__(self, url, unit=8):
        self.url, self.unit = url, unit
        self.cols = text_width(url) + 16
        self.width, self.height = self.cols * unit, 9 * unit

    def draw(self, card, draw, y):
        u = self.unit
        x = (W - self.width) // 2

        def box(cx, cy, cw, ch, colour):
            draw.rectangle([x + cx * u, y + cy * u, x + (cx + cw) * u - 1, y + (cy + ch) * u - 1], fill=colour)

        box(1, 0, self.cols - 2, 9, "#f4f2ee")  # the bar, its corners rounded
        box(0, 1, self.cols, 7, "#f4f2ee")
        for j, row in enumerate([".###.", "#.#.#", "#####", "#.#.#", ".###."]):  # the globe
            for i, dot in enumerate(row):
                if dot == "#":
                    box(3 + i, 2 + j, 1, 1, "#7b8096")
        pixel_text(draw, x + 11 * u, y + 2 * u, self.url, "#1d2033", u)
        box(11, 8, text_width(self.url), 1, "#e48f86")


def crop(path, box):
    return Image.open(path).convert("RGB").crop(box)


def saro():
    src = ORIGINALS / "saro" / "01-logo.png"
    bg = Image.open(src).convert("RGB").getpixel((4, 4))
    mark = fit(crop(src, (410, 326, 949, 955)), h=290)
    word = fit(crop(src, (1182, 456, 2673, 821)), h=118)
    return screen(bg, [mark, word, Line("EMERGENCY DISPATCH", "#9fb3ff")], [70, 76])


def argusph():
    src = PROJECTS / "argusph" / "01-logo.webp"  # the shield with its glow
    bg = Image.open(src).convert("RGB").getpixel((4, 4))
    mark = fit(crop(src, (226, 166, 550, 514)), h=372)  # the glow takes the margin
    word = fit(crop(src, (562, 282, 1360, 389)), h=100)
    return screen(bg, [mark, word, Line("INCIDENT REPORTING", "#f5c542")], [38, 76])


class Name:
    """The library's name, set like its logo: the name in Segoe UI Bold,
    the campus under it spaced out, and the logo's blue rule."""

    def __init__(self):
        self.bold = ImageFont.truetype(str(FONTS / "segoeuib.ttf"), 112)
        self.light = ImageFont.truetype(str(FONTS / "segoeui.ttf"), 40)
        self.name, self.sub = "Bicol University", "LIBRARY  \u00b7  POLANGUI CAMPUS"
        self.spacing = 9
        a, b, c, d = self.bold.getbbox(self.name)
        self.name_w, self.name_h, self.name_top = c - a, d - b, b
        self.sub_w = sum(self.light.getlength(ch) for ch in self.sub) + self.spacing * (len(self.sub) - 1)
        self.width = max(self.name_w, self.sub_w)
        self.height = self.name_h + 34 + 40 + 30 + 10

    def draw(self, card, draw, y):
        draw.text(((W - self.name_w) // 2, y - self.name_top), self.name, font=self.bold, fill="#f7f8fc")
        x, sy = (W - self.sub_w) / 2, y + self.name_h + 34
        base = sy + 30  # one baseline for the whole line, so the dot sits low
        for ch in self.sub:
            draw.text((x, base), ch, font=self.light, fill="#c3cde2", anchor="ls")
            x += self.light.getlength(ch) + self.spacing
        ry = sy + 40 + 30
        draw.rectangle([(W - 150) // 2, ry, (W + 150) // 2 - 1, ry + 9], fill="#1f9be4")


def library():
    src = ORIGINALS / "library management" / "01-logo-brand.png"
    bg = Image.open(src).convert("RGB").getpixel((4, 4))
    tile = fit(crop(src, (492, 200, 1132, 839)), h=272)
    return screen(bg, [tile, Name(), Line("AI BOOK COLLECTION", "#ffa65c")], [62, 66])


LANDING = ORIGINALS / "devtayo" / "02-landing.webp"  # the page as captured, 1600 x 1000


def landing():
    """DevTayo's landing page, its hero only: the capture showed the top of
    the next section under the hero, cut off. The navigation stays on top,
    the hero is centred in the height that section took, and the campuses
    strip closes the picture; the capture's scrollbar goes."""
    page = Image.open(LANDING).convert("RGB")
    bg = page.getpixel((700, 140))
    out = Image.new("RGB", (W, H), bg)
    nav, hero, strip = page.crop((0, 0, W, 80)), page.crop((0, 80, W, 722)), page.crop((0, 722, W, 790))
    out.paste(nav, (0, 0))
    out.paste(strip, (0, H - strip.height))
    out.paste(hero, (0, 80 + (H - strip.height - 80 - hero.height) // 2))
    bar = 1587  # the scrollbar's first column
    px = out.load()
    for y in range(H):
        edge = px[bar - 1, y]
        for x in range(bar, W):
            px[x, y] = edge
    return out


def devtayo():
    landing = LANDING
    bg = Image.open(landing).convert("RGB").getpixel((700, 140))
    logo = fit(crop(PROJECTS / "devtayo" / "01-logo.webp", (240, 222, 1358, 442)), h=104)
    # the line, Tara, build tayo., as the landing page sets it: two lines,
    # the second under the end of the first
    one = crop(landing, (509, 160, 1080, 289))
    two = crop(landing, (676, 295, 920, 432))
    line = Image.new("RGB", (one.width, one.height + two.height - 6), bg)
    line.paste(one, (0, 0))
    line.paste(two, (676 - 509, one.height - 6))
    line = fit(line, h=318)
    return screen(bg, [logo, line, Address("DEVTAYO.PAGES.DEV")], [64, 72])


def pieces_of_home():
    """Pieces of Home's title screen in pixels, 320 x 200 of them (a dot
    is 5 px): fine enough that the title reads and the houses are houses,
    coarse enough to be pixel art. The game's hints are painted out
    (tools/tv-frames.py), and the view is drawn back a little so the title
    and the planet sit in the middle: the sky carried on above and the haze
    to the sides, from a blurred copy so the new sky has no streaks. A
    palette of 64 colours keeps the orange of OF."""
    shot = _tv.title_screen()
    soft = shot.filter(ImageFilter.GaussianBlur(40))
    left, top = 80, 100  # keeps 16:10: 1760 x 1100
    wide = Image.new("RGB", (shot.width + 2 * left, shot.height + top))
    wide.paste(soft.resize(wide.size, Image.BILINEAR))
    px, sp = wide.load(), soft.load()
    for y in range(wide.height):
        for x in range(wide.width):
            sx, sy = x - left, y - top
            if not (0 <= sx < shot.width and sy >= 0):
                px[x, y] = sp[min(shot.width - 1, max(0, sx)), max(0, sy)]
    wide.paste(shot, (left, top))
    cell = 5
    small = wide.resize((W // cell, H // cell), Image.BOX)
    small = ImageEnhance.Contrast(small).enhance(1.05)
    small = ImageEnhance.Color(small).enhance(1.08)
    small = small.filter(ImageFilter.UnsharpMask(radius=1, percent=50, threshold=2))
    small = small.quantize(colors=64, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE)
    return edges(small.convert("RGB").resize((W, H), Image.NEAREST), cell)


COVERS = {"pieces-of-home": pieces_of_home, "devtayo": devtayo, "saro": saro, "argusph": argusph, "library-assistant": library}


if __name__ == "__main__":
    made = [(PROJECTS / slug / "00-cover.webp", make) for slug, make in COVERS.items()]
    made.append((PROJECTS / "devtayo" / "02-landing.webp", landing))
    for out, make in made:
        make().save(out, "WEBP", quality=90, method=6)
        print(out.relative_to(ROOT), out.stat().st_size // 1024, "KB")
