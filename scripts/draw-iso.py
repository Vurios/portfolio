"""Draw the isometric pieces of index.html from the board's own projection.

js/stages.js draws the board live. The other 3D drawings on the page are
static SVG cut from the same orthographic projection (yaw 38, pitch 35), so
they match it exactly:

  - one <symbol id="blk-..."> per stage: the stage's block and the prop that
    stands on it, used as the glyph in each stage head;
  - the podium in 07 Achievements: second, first and third place, numbered
    on their front faces, with the marker over first place.

Run it from the repository root after changing a prop in js/stages.js (the
PROPS table below mirrors it) or the podium; it rewrites the two blocks in
index.html in place:

    python scripts/draw-iso.py

Polygons carry the board's face classes and variables, so both themes come
from css/styles.css.
"""

import math
import re
import sys

DEG = math.pi / 180
YAW, PITCH = 38 * DEG, 35 * DEG
C, SN, SP, CP = math.cos(YAW), math.sin(YAW), math.sin(PITCH), math.cos(PITCH)


def P(X, Y, Z, s):
    x1 = X * C - Y * SN
    y1 = X * SN + Y * C
    return (x1 * s, -(y1 * SP + Z * CP) * s, y1 * CP - Z * SP)


# A box's four sides by outward normal, with the corner indices of each
SIDES = [((0, -1), (0, 1, 5, 4)), ((1, 0), (1, 2, 6, 5)), ((0, 1), (2, 3, 7, 6)), ((-1, 0), (3, 0, 4, 7))]


def box(x, y, hx, hy, z0, z1, s):
    """The top and the sides that face the viewer: l is lit, r is shaded."""
    cs = [(x - hx, y - hy), (x + hx, y - hy), (x + hx, y + hy), (x - hx, y + hy)]
    p = [P(a, b, z0, s) for a, b in cs] + [P(a, b, z1, s) for a, b in cs]
    sides = []
    for n, k in SIDES:
        ny = n[0] * SN + n[1] * C
        if ny < -1e-4:
            nx = n[0] * C - n[1] * SN
            sides.append(([p[i] for i in k], "l" if nx < 0 else "r"))
    return {"top": [p[4], p[5], p[6], p[7]], "sides": sides, "d": P(x, y, (z0 + z1) / 2, s)[2]}


def f(n):
    t = ("%.2f" % round(n, 2)).rstrip("0").rstrip(".")
    return "0" if t in ("-0", "") else t


def pts(lst, dx=0.0, dy=0.0):
    return " ".join(f(p[0] + dx) + "," + f(p[1] + dy) for p in lst)


# ------------------------------------------------------------------ glyphs
# What stands on each block, in block-local offsets (dx, dy from the
# block's centre, z above its top). Mirrors PROPS in js/stages.js.
PROPS = {
    "top": {"ring": (0.12, 0.12, 0.25)},
    "about": {"boxes": [
        {"dx": 0.04, "dy": 0.16, "hx": 0.032, "hy": 0.04, "h": 0.13},
        {"dx": 0.15, "dy": 0.16, "hx": 0.032, "hy": 0.04, "h": 0.13},
        {"dx": 0.095, "dy": 0.16, "hx": 0.09, "hy": 0.055, "z": 0.13, "h": 0.15},
        {"dx": 0.095, "dy": 0.16, "hx": 0.06, "hy": 0.06, "z": 0.28, "h": 0.11},
    ]},
    "education": {"boxes": [
        {"dx": 0.1, "dy": 0.14, "hx": 0.1, "hy": 0.1, "h": 0.11},
        {"dx": 0.1, "dy": 0.14, "hx": 0.21, "hy": 0.21, "z": 0.11, "h": 0.028},
        {"dx": 0.1, "dy": 0.14, "hx": 0.03, "hy": 0.03, "z": 0.138, "h": 0.02},
    ]},
    "skills": {"boxes": [
        {"dx": 0.17, "dy": 0.17, "hx": 0.12, "hy": 0.12, "h": 0.22},
        {"dx": 0.2, "dy": -0.12, "hx": 0.1, "hy": 0.1, "h": 0.15},
        {"dx": -0.1, "dy": 0.2, "hx": 0.09, "hy": 0.09, "h": 0.12},
    ]},
    "internships": {"boxes": [
        {"dx": 0.12, "dy": 0.16, "hx": 0.2, "hy": 0.075, "h": 0.2},
        {"dx": 0.12, "dy": 0.16, "hx": 0.07, "hy": 0.022, "z": 0.2, "h": 0.05},
    ]},
    "organizations": {"boxes": [
        {"dx": -0.04, "dy": 0.2, "hx": 0.04, "hy": 0.04, "h": 0.32},
        {"dx": 0.28, "dy": 0.2, "hx": 0.04, "hy": 0.04, "h": 0.32},
        {"dx": 0.12, "dy": 0.2, "hx": 0.22, "hy": 0.055, "z": 0.32, "h": 0.06},
    ]},
    "projects": {"boxes": [
        {"dx": 0.14 + k * 0.022, "dy": 0.12 - k * 0.018, "hx": 0.25, "hy": 0.19, "z": k * 0.075, "h": 0.045} for k in range(5)
    ]},
    "achievements": {"boxes": [
        {"dx": -0.16, "dy": 0.18, "hx": 0.1, "hy": 0.11, "h": 0.18},
        {"dx": 0.06, "dy": 0.18, "hx": 0.1, "hy": 0.11, "h": 0.3},
        {"dx": 0.28, "dy": 0.18, "hx": 0.1, "hy": 0.11, "h": 0.12},
    ]},
    "certificates": {"boxes": [{"dx": 0.06, "dy": 0.26, "hx": 0.27, "hy": 0.035, "h": 0.36}]},
    "contact": {"flag": (0.2, 0.2, 0.92)},
}
ORDER = ["top", "about", "education", "skills", "internships", "organizations", "projects", "achievements", "certificates", "contact"]

# The block's top is --tile-t-fill (ink once its stage is explored); the
# props keep their own top tone
FILL = {"t": "var(--tile-t-fill)", "l": "var(--tile-l-fill)", "r": "var(--tile-r-fill)", "pt": "var(--tile-pt-fill)"}


def glyph_parts(sid, s):
    H = 0.5
    out = []
    blk = box(0, 0, 0.5, 0.5, 0, H, s)
    for poly, side in blk["sides"]:
        out.append(("polygon", poly, FILL[side]))
    out.append(("polygon", blk["top"], FILL["t"]))
    spec = PROPS.get(sid, {})
    if "ring" in spec:
        rx, ry, r = spec["ring"]
        ring = [P(rx + math.cos(a / 32 * 2 * math.pi) * r, ry + math.sin(a / 32 * 2 * math.pi) * r, H + 0.002, s) for a in range(33)]
        out.append(("ring", ring, "none"))
    bxs = []
    for b in spec.get("boxes", []):
        z0 = H + b.get("z", 0)
        bxs.append(box(b["dx"], b["dy"], b["hx"], b["hy"], z0, z0 + b["h"], s))
    bxs.sort(key=lambda g: -g["d"])
    for g in bxs:
        for poly, side in g["sides"]:
            out.append(("polygon", poly, FILL[side]))
        out.append(("polygon", g["top"], FILL["pt"]))
    if "flag" in spec:
        dx, dy, h = spec["flag"]
        base, tip = P(dx, dy, H, s), P(dx, dy, H + h, s)
        c1, c2 = P(dx - 0.42, dy, H + h - 0.13, s), P(dx, dy, H + h - 0.27, s)
        out.append(("line", [base, tip], "none"))
        out.append(("polygon", [tip, c1, c2], "var(--tile-flag-fill)"))
    return out


def glyphs():
    s = 20.0
    parts = {sid: glyph_parts(sid, s) for sid in ORDER}
    xs = [p[0] for v in parts.values() for _, poly, _ in v for p in poly]
    ys = [p[1] for v in parts.values() for _, poly, _ in v for p in poly]
    pad = 1.0
    ox, oy = -min(xs) + pad, -min(ys) + pad
    W, H = max(xs) - min(xs) + 2 * pad, max(ys) - min(ys) + 2 * pad
    nse = ' vector-effect="non-scaling-stroke"'
    lines = []
    for sid in ORDER:
        lines.append('      <symbol id="blk-%s" viewBox="0 0 %s %s">' % (sid, f(W), f(H)))
        for kind, poly, fill in parts[sid]:
            if kind == "polygon":
                lines.append('        <polygon points="%s" style="fill: %s"%s />' % (pts(poly, ox, oy), fill, nse))
            elif kind == "ring":
                d = "M" + " L".join(f(p[0] + ox) + " " + f(p[1] + oy) for p in poly) + "Z"
                lines.append('        <path d="%s" style="fill: none; stroke-dasharray: 2 2.5"%s />' % (d, nse))
            else:
                a, b = poly
                lines.append('        <line x1="%s" y1="%s" x2="%s" y2="%s"%s />' % (f(a[0] + ox), f(a[1] + oy), f(b[0] + ox), f(b[1] + oy), nse))
        lines.append("      </symbol>")
    return "\n".join(lines), "0 0 %s %s" % (f(W), f(H))


# ------------------------------------------------------------------ podium
def podium():
    s = 100.0
    HY = 0.46
    steps = [  # place, x, height, the trophy it leads to
        (2, 0.0, 0.62, "trophy-ai4ai"),
        (1, 1.0, 0.92, "trophy-nasa"),
        (3, 2.0, 0.44, "trophy-ibalong"),
    ]
    plate = box(1.0, 0.0, 1.78, 0.86, -0.07, 0.0, s)
    geo = []
    for place, x, h, anchor in steps:
        g = box(x, 0.0, 0.5, HY, 0.0, h, s)
        g.update(place=place, x=x, h=h, anchor=anchor)
        geo.append(g)
    geo.sort(key=lambda g: -g["d"])

    # The marker over first place, lit like the board's in four tones
    mx, my, top1 = 1.06, 0.06, 0.92
    mz, r, hh, spin = top1 + 0.62, 0.25, 0.36, 0.42
    T, B = (mx, my, mz + hh), (mx, my, mz - hh)
    ring = [(mx + math.cos(spin + q * math.pi / 2) * r, my + math.sin(spin + q * math.pi / 2) * r, mz) for q in range(4)]
    faces = []
    for q in range(4):
        faces.append((T, ring[q], ring[(q + 1) % 4]))
        faces.append((B, ring[(q + 1) % 4], ring[q]))
    L = (-0.42, -0.55, 0.72)
    mk = []
    for fc in faces:
        u = [fc[1][i] - fc[0][i] for i in range(3)]
        v = [fc[2][i] - fc[0][i] for i in range(3)]
        n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
        nl = math.sqrt(sum(k * k for k in n)) or 1
        n1 = ((n[0] * C - n[1] * SN) / nl, (n[0] * SN + n[1] * C) / nl, n[2] / nl)
        if -n1[1] * CP + n1[2] * SP <= 0:
            continue
        light = n1[0] * L[0] + n1[1] * L[1] + n1[2] * L[2]
        level = 0 if light > 0.45 else 1 if light > 0.1 else 2 if light > -0.25 else 3
        mk.append(([P(*fc[0], s), P(*fc[1], s), P(*fc[2], s)], level))
    shadow = [P(mx + math.cos(a / 20 * 2 * math.pi) * 0.17, my + math.sin(a / 20 * 2 * math.pi) * 0.17, top1 + 0.004, s) for a in range(21)]

    every = [plate["top"]] + [p for p, _ in plate["sides"]]
    for g in geo:
        every += [g["top"]] + [p for p, _ in g["sides"]]
    every += [p for p, _ in mk]
    xs = [p[0] for poly in every for p in poly]
    ys = [p[1] for poly in every for p in poly]
    pad = 6
    ox, oy = -min(xs) + pad, -min(ys) + pad
    W, H = max(xs) - min(xs) + 2 * pad, max(ys) - min(ys) + 2 * pad

    out = ['<svg class="podium-art__svg" viewBox="0 0 %s %s" aria-hidden="true" focusable="false">' % (f(W), f(H)), '  <g class="pd-plate">']
    for poly, _ in plate["sides"]:
        out.append('    <polygon class="b-plate-s" points="%s" />' % pts(poly, ox, oy))
    out.append('    <polygon class="b-plate-t" points="%s" />' % pts(plate["top"], ox, oy))
    out.append("  </g>")
    for g in geo:
        out.append('  <g class="u pd-step" data-place="%d" data-target="%s">' % (g["place"], g["anchor"]))
        for poly, side in g["sides"]:
            out.append('    <polygon class="f-%s" points="%s" />' % (side, pts(poly, ox, oy)))
        out.append('    <polygon class="f-t" points="%s" />' % pts(g["top"], ox, oy))
        # The place, printed flat on the front face
        o = P(g["x"], -HY, g["h"] * 0.5, s)
        ex = P(g["x"] + 1, -HY, g["h"] * 0.5, s)
        ez = P(g["x"], -HY, g["h"] * 0.5 - 1, s)
        k = 0.01
        m = [(ex[0] - o[0]) * k, (ex[1] - o[1]) * k, (ez[0] - o[0]) * k, (ez[1] - o[1]) * k, o[0] + ox, o[1] + oy]
        out.append('    <text class="pd-n" transform="matrix(%s)">%d</text>' % (" ".join(f(v) if abs(v) > 0.05 else ("%.4f" % v) for v in m), g["place"]))
        if g["place"] == 1:
            out.append('    <path class="mk-shadow pd-shadow" d="M%s Z" />' % " L".join(f(p[0] + ox) + " " + f(p[1] + oy) for p in shadow))
        out.append("  </g>")
    out.append('  <g class="pd-marker">')
    for poly, level in mk:
        out.append('    <polygon class="mk-f m%d" points="%s" />' % (level, pts(poly, ox, oy)))
    out.append("  </g>")
    out.append("</svg>")
    return out


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else "index.html"
    html = open(path, encoding="utf-8").read()
    sym, vb = glyphs()
    html, n1 = re.subn(r"      <symbol id=\"blk-top\".*?<symbol id=\"blk-contact\".*?</symbol>", lambda m: sym, html, flags=re.S)
    # Every glyph's <svg> carries the symbols' viewBox
    html = re.sub(r'(<svg class="tile glyph[^"]*"[^>]*?viewBox=")[^"]*(")', lambda m: m.group(1) + vb + m.group(2), html)
    ind = " " * 14
    pod = "\n".join(ind + line for line in podium())
    html, n2 = re.subn(r" *<svg class=\"podium-art__svg\".*?</svg>", lambda m: pod, html, flags=re.S)
    open(path, "w", encoding="utf-8", newline="\n").write(html)
    print("glyphs %d, podium %d, viewBox %s" % (n1, n2, vb))


if __name__ == "__main__":
    main()
