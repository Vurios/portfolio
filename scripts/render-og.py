"""Render the Open Graph card (assets/profile/og.jpg) in Blender.

The card is the site's stage-select board built as a real model: ten blocks
climbing a base plate from 00 Start to the 09 flag. The first five are
explored, and the marker hovers over 04. It sits beside Kim's portrait, name
and roles, set in Geist.

It is drawn the way js/stages.js draws the board: flat tones per face, fine
edges that are dashed on stages not explored yet, and the same 38 degree yaw
and 35 degree pitch. A shared link therefore previews exactly what the page
opens on. Every surface is an emission shader read through the Standard view
transform, so the site's palette lands on the card unchanged.

Blender 5 dropped Freestyle. The edges are thin camera-facing ribbons, built
from the same visible-face test the site uses.

Run headless from the repository root (Blender 4.2 or later):

    blender --background --factory-startup --python scripts/render-og.py -- \
        --fonts <folder with the Geist static instances> \
        --out og-render.png [--preview]

The fonts folder needs these static instances, cut with fontTools from Google
Fonts' variable Geist[wght].ttf and GeistMono[wght].ttf:

    Geist-Medium.ttf      Geist at wght 500
    Geist-Regular.ttf     Geist at wght 400
    GeistMono-Medium.ttf  Geist Mono at wght 500

Geist is licensed under the SIL Open Font License.

Then convert the PNG to the published JPEG:

    ffmpeg -i og-render.png -q:v 2 assets/profile/og.jpg
"""

import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

# --------------------------------------------------------------- arguments
argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


def arg(name, default=None):
    if name in argv:
        i = argv.index(name)
        if i + 1 < len(argv) and not argv[i + 1].startswith("--"):
            return argv[i + 1]
        return True
    return default


ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FONTS = arg("--fonts")
OUT = os.path.abspath(arg("--out", os.path.join(ROOT, "og-render.png")))
PREVIEW = bool(arg("--preview", False))
PORTRAIT = os.path.join(ROOT, "assets", "profile", "kim.png")
W, H = 1200, 630

if not FONTS:
    raise SystemExit("--fonts <folder> is required")

# ----------------------------------------------------------------- palette
# The night theme's tokens from css/styles.css, as sRGB 0-255. Strokes the
# site draws at partial opacity are pre-mixed over what sits behind them.
BG = (12, 12, 15)
INK = (244, 244, 245)
GRAY_300 = (58, 58, 66)
GRAY_100 = (30, 30, 34)
GRAY_400 = (138, 138, 146)
GRAY_500 = (160, 160, 168)
GRAY_600 = (184, 184, 190)
EXPLORED = {"t": (36, 36, 42), "l": (25, 25, 30), "r": (17, 17, 21)}
GHOST = {"t": (21, 21, 25), "l": (15, 15, 18), "r": (15, 15, 18)}
PLATE_TONES = {"t": (19, 19, 23), "l": (14, 14, 17), "r": (14, 14, 17)}
EDGE = (134, 134, 137)  # ink at 0.5 over a block
GHOST_EDGE = (120, 120, 127)  # gray-400 at 0.85, dashed
PLATE_EDGE = (67, 67, 70)  # ink at 0.225 over the plate
GRID = GRAY_300
TRAIL_OFF = (84, 84, 89)  # gray-400 at 0.55 over the plate
MARKER = [INK, (199, 199, 200), (154, 154, 156), (114, 114, 116)]  # lit to unlit
SHADOW_ON_INK = (166, 166, 167)  # black at 0.32 over an ink top


def lin(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def rgba(col):
    return (lin(col[0]), lin(col[1]), lin(col[2]), 1.0)


# ------------------------------------------------------------------- board
# Copied from js/stages.js: block positions in model units (y runs away from
# you), heights climbing 0.13 per stage, and what stands on each block.
STAGES = [
    ("top", "00", 0.0, 0.0, 1.0),
    ("about", "01", 1.6, 0.0, 1.0),
    ("education", "02", 3.2, 0.0, 1.0),
    ("skills", "03", 3.2, 1.6, 1.0),
    ("internships", "04", 1.6, 1.6, 1.0),
    ("organizations", "05", 0.0, 1.6, 1.0),
    ("projects", "06", 0.0, 3.2, 1.2),
    ("achievements", "07", 1.6, 3.2, 1.0),
    ("certificates", "08", 3.2, 3.2, 1.0),
    ("contact", "09", 3.2, 4.8, 1.0),
]
PROPS = {
    "top": {"nx": -0.22, "ny": -0.22, "ring": 0.25, "rx": 0.12, "ry": 0.12},
    "about": {
        "nx": -0.2,
        "ny": -0.2,
        "boxes": [
            {"dx": 0.04, "dy": 0.16, "hx": 0.032, "hy": 0.04, "h": 0.13},
            {"dx": 0.15, "dy": 0.16, "hx": 0.032, "hy": 0.04, "h": 0.13},
            {"dx": 0.095, "dy": 0.16, "hx": 0.09, "hy": 0.055, "z": 0.13, "h": 0.15},
            {"dx": 0.095, "dy": 0.16, "hx": 0.06, "hy": 0.06, "z": 0.28, "h": 0.11},
        ],
        "lift": 0.3,
    },
    "education": {
        "nx": -0.22,
        "ny": -0.22,
        "boxes": [
            {"dx": 0.1, "dy": 0.14, "hx": 0.1, "hy": 0.1, "h": 0.11},
            {"dx": 0.1, "dy": 0.14, "hx": 0.21, "hy": 0.21, "z": 0.11, "h": 0.028},
            {"dx": 0.1, "dy": 0.14, "hx": 0.03, "hy": 0.03, "z": 0.138, "h": 0.02},
        ],
        "lift": 0.14,
    },
    "skills": {
        "nx": -0.17,
        "ny": -0.17,
        "boxes": [
            {"dx": 0.17, "dy": 0.17, "hx": 0.12, "hy": 0.12, "h": 0.22},
            {"dx": 0.2, "dy": -0.12, "hx": 0.1, "hy": 0.1, "h": 0.15},
            {"dx": -0.1, "dy": 0.2, "hx": 0.09, "hy": 0.09, "h": 0.12},
        ],
    },
    "projects": {
        "nx": -0.28,
        "ny": -0.28,
        "boxes": [
            {"dx": 0.14 + k * 0.022, "dy": 0.12 - k * 0.018, "hx": 0.25, "hy": 0.19, "z": k * 0.075, "h": 0.045}
            for k in range(5)
        ],
    },
    "achievements": {
        "nx": -0.2,
        "ny": -0.24,
        "boxes": [
            {"dx": -0.16, "dy": 0.18, "hx": 0.1, "hy": 0.11, "h": 0.18},
            {"dx": 0.06, "dy": 0.18, "hx": 0.1, "hy": 0.11, "h": 0.3},
            {"dx": 0.28, "dy": 0.18, "hx": 0.1, "hy": 0.11, "h": 0.12},
        ],
    },
    "internships": {
        "nx": -0.2,
        "ny": -0.24,
        "boxes": [
            {"dx": 0.12, "dy": 0.16, "hx": 0.2, "hy": 0.075, "h": 0.2},
            {"dx": 0.12, "dy": 0.16, "hx": 0.07, "hy": 0.022, "z": 0.2, "h": 0.05},
        ],
        "lift": 0.2,
    },
    "organizations": {
        "nx": -0.2,
        "ny": -0.24,
        "boxes": [
            {"dx": -0.04, "dy": 0.2, "hx": 0.04, "hy": 0.04, "h": 0.32},
            {"dx": 0.28, "dy": 0.2, "hx": 0.04, "hy": 0.04, "h": 0.32},
            {"dx": 0.12, "dy": 0.2, "hx": 0.22, "hy": 0.055, "z": 0.32, "h": 0.06},
        ],
        "lift": 0.32,
    },
    "certificates": {"nx": -0.12, "ny": -0.2, "boxes": [{"dx": 0.06, "dy": 0.26, "hx": 0.27, "hy": 0.035, "h": 0.36}]},
    "contact": {"nx": -0.18, "ny": -0.18, "flag": {"dx": 0.2, "dy": 0.2, "h": 0.92}},
}
EXPLORED_UPTO = 4  # stages 00 to 04 explored
SELECTED = 4  # the marker is over 04
PLATE = {"x": 1.6, "y": 2.4, "hx": 2.55, "hy": 3.35, "z0": -0.18, "z1": 0.0}

YAW, PITCH = math.radians(38), math.radians(35)
c, sn = math.cos(YAW), math.sin(YAW)
sp, cp = math.sin(PITCH), math.cos(PITCH)
RIGHT = Vector((c, -sn, 0.0))
UP = Vector((sn * sp, c * sp, cp))
TOWARD = Vector((-sn * cp, -c * cp, sp))  # from the board toward the viewer
CENTRE = Vector((1.6, 2.4, 0.0))

# ------------------------------------------------------------------- scene
scene = bpy.context.scene
for obj in list(scene.objects):
    bpy.data.objects.remove(obj, do_unlink=True)

try:
    bpy.ops.preferences.addon_enable(module="cycles")
except Exception as e:  # already on, or built in
    print("cycles add-on:", e)
try:
    scene.render.engine = "CYCLES"
except TypeError as e:
    print("Cycles unavailable, keeping", scene.render.engine, e)
if scene.render.engine == "CYCLES":
    scene.cycles.device = "CPU"
    scene.cycles.samples = 24 if PREVIEW else 128
    scene.cycles.use_denoising = False
else:
    scene.eevee.taa_render_samples = 24 if PREVIEW else 128
scene.render.resolution_x = W
scene.render.resolution_y = H
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = OUT
scene.render.film_transparent = False
try:
    scene.view_settings.view_transform = "Standard"
except TypeError as e:
    print("Standard view transform unavailable:", e)
try:
    scene.view_settings.look = "None"
except TypeError:
    pass

world = bpy.data.worlds.new("Night ground")
scene.world = world
try:
    world.use_nodes = True
except AttributeError:
    pass
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = rgba(BG)
bg.inputs[1].default_value = 1.0

# --------------------------------------------------------------- materials
_mats = {}


def node_material(name):
    mat = bpy.data.materials.new(name)
    try:
        mat.use_nodes = True
    except AttributeError:
        pass
    nt = mat.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    return mat, nt, out


def emit(col):
    key = tuple(col)
    if key not in _mats:
        mat, nt, out = node_material("Flat %d %d %d" % key)
        em = nt.nodes.new("ShaderNodeEmission")
        em.inputs["Color"].default_value = rgba(col)
        em.inputs["Strength"].default_value = 1.0
        nt.links.new(em.outputs[0], out.inputs["Surface"])
        _mats[key] = mat
    return _mats[key]


# ---------------------------------------------------------------- geometry
# Polygons are gathered per colour and built as one mesh each at the end.
_geo = {}
_bounds = []


def poly(col, pts):
    verts, faces = _geo.setdefault(tuple(col), ([], []))
    base = len(verts)
    verts.extend(tuple(p) for p in pts)
    faces.append(tuple(range(base, base + len(pts))))


def screen(p):
    d = Vector(p) - CENTRE
    return d.dot(RIGHT), d.dot(UP)


_lines = []  # (a, b, colour, dashed, dash, gap); built once the scale is known


def line(a, b, col, dashed=False, dash=3.0, gap=3.0):
    _lines.append((Vector(a), Vector(b), col, dashed, dash, gap))


def disc(x, y, z, r, col, n=20):
    poly(col, [(x + math.cos(2 * math.pi * k / n) * r, y + math.sin(2 * math.pi * k / n) * r, z) for k in range(n)])


def box(x, y, hx, hy, z0, z1, tones, edge, dashed, top_tone=None, top_edge=None):
    """A block drawn like the site's boxGeo: only faces turned to the viewer,
    tones by which way they face, and the outline of each visible face."""
    x0, x1, y0, y1 = x - hx, x + hx, y - hy, y + hy
    faces = [
        ((0, 0, 1), [(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], "t"),
        ((-1, 0, 0), [(x0, y0, z0), (x0, y1, z0), (x0, y1, z1), (x0, y0, z1)], None),
        ((1, 0, 0), [(x1, y0, z0), (x1, y0, z1), (x1, y1, z1), (x1, y1, z0)], None),
        ((0, -1, 0), [(x0, y0, z0), (x0, y0, z1), (x1, y0, z1), (x1, y0, z0)], None),
        ((0, 1, 0), [(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], None),
    ]
    seen = {}
    for n, pts, kind in faces:
        if Vector(n).dot(TOWARD) <= 0:
            continue
        if kind is None:
            kind = "l" if n[0] * c - n[1] * sn < 0 else "r"
        tone = top_tone if (kind == "t" and top_tone) else tones[kind]
        poly(tone, pts)
        for k in range(4):
            a, b = pts[k], pts[(k + 1) % 4]
            key = tuple(sorted((tuple(round(v, 5) for v in a), tuple(round(v, 5) for v in b))))
            col = top_edge if (kind == "t" and top_edge) else edge
            if key not in seen or col == top_edge:
                seen[key] = (a, b, col)
        _bounds.extend(pts)
    for a, b, col in seen.values():
        line(a, b, col, dashed and col != top_edge)


def text_obj(body, font, size, col, align_x="CENTER", align_y="CENTER", tracking=1.0):
    curve = bpy.data.curves.new("Text", "FONT")
    curve.body = body
    curve.font = bpy.data.fonts.load(os.path.join(FONTS, font), check_existing=True)
    curve.size = size
    curve.align_x = align_x
    curve.align_y = align_y
    curve.space_character = tracking
    obj = bpy.data.objects.new("Text " + body[:16], curve)
    scene.collection.objects.link(obj)
    obj.data.materials.append(emit(col))
    return obj


# The plate, its dot grid and the trail
box(PLATE["x"], PLATE["y"], PLATE["hx"], PLATE["hy"], PLATE["z0"], PLATE["z1"], PLATE_TONES, PLATE_EDGE, False)
gx = -0.7
while gx <= 3.95:
    gy = -0.7
    while gy <= 5.55:
        disc(gx, gy, 0.001, 0.011, GRID, 10)
        gy += 0.465
    gx += 0.465

for i in range(len(STAGES) - 1):
    a, b = STAGES[i], STAGES[i + 1]
    dx, dy = b[2] - a[2], b[3] - a[3]
    length = abs(dx) + abs(dy)
    start, end = a[4] / 2 + 0.08, length - b[4] / 2 - 0.08
    on = i + 1 <= EXPLORED_UPTO
    for k in range(4):
        t = start + (end - start) * k / 3
        disc(a[2] + dx / length * t, a[3] + dy / length * t, 0.002, 0.019, INK if on else TRAIL_OFF)

# The blocks and what stands on them
for i, (sid, no, x, y, size) in enumerate(STAGES):
    half = size / 2
    top = 0.34 + i * 0.13
    explored = i <= EXPLORED_UPTO
    selected = i == SELECTED
    tones = EXPLORED if explored else GHOST
    edge = EDGE if explored else GHOST_EDGE
    box(
        x, y, half, half, 0.0, top, tones, edge, not explored,
        top_tone=INK if selected else None,
        top_edge=INK if selected else None,
    )
    spec = PROPS.get(sid, {"nx": -0.18, "ny": -0.18})
    num_col = BG if selected else (INK if explored else GRAY_400)
    num = text_obj(no, "GeistMono-Medium.ttf", 0.3, num_col)
    num.location = (x + spec["nx"] * size, y + spec["ny"] * size, top + 0.003)

    for bx in spec.get("boxes", []):
        z0 = top + bx.get("z", 0.0)
        box(x + bx["dx"], y + bx["dy"], bx["hx"], bx["hy"], z0, z0 + bx["h"], tones, edge, not explored)

    if "ring" in spec:
        cx, cy, r = x + spec["rx"], y + spec["ry"], spec["ring"]
        pts = [(cx + math.cos(2 * math.pi * k / 48) * r, cy + math.sin(2 * math.pi * k / 48) * r, top + 0.002) for k in range(49)]
        for k in range(48):
            if k % 2 == 0:  # the site dashes the landing ring
                line(pts[k], pts[k + 1], edge)

    if "flag" in spec:
        fl = spec["flag"]
        px, py = x + fl["dx"], y + fl["dy"]
        base, tip = (px, py, top), (px, py, top + fl["h"])
        line(base, tip, edge, not explored)
        cloth = [tip, (px - 0.42, py, top + fl["h"] - 0.13), (px, py, top + fl["h"] - 0.27)]
        poly(INK if explored else GRAY_400, cloth)
        _bounds.extend([tip])

# The marker: an octahedron hovering over the selected block, its shadow on the top
sid, no, x, y, size = STAGES[SELECTED]
ground = 0.34 + SELECTED * 0.13
mx, my = x + 0.1, y + 0.1
# It floats clear of whatever stands on the block, as on the site
mz = ground + 0.7 + PROPS.get(sid, {}).get("lift", 0.0)
R_EQ, HH, SPIN = 0.23, 0.33, 0.5
disc(mx, my, ground + 0.004, 0.186, SHADOW_ON_INK, 32)
T, B = Vector((mx, my, mz + HH)), Vector((mx, my, mz - HH))
ring = [Vector((mx + math.cos(SPIN + q * math.pi / 2) * R_EQ, my + math.sin(SPIN + q * math.pi / 2) * R_EQ, mz)) for q in range(4)]
LIGHT = Vector((-0.42, -0.55, 0.72))
for q in range(4):
    for tri in ([T, ring[q], ring[(q + 1) % 4]], [B, ring[(q + 1) % 4], ring[q]]):
        n = (tri[1] - tri[0]).cross(tri[2] - tri[0]).normalized()
        if n.dot(TOWARD) <= 0:
            continue
        n1 = Vector((n.x * c - n.y * sn, n.x * sn + n.y * c, n.z))
        light = n1.dot(LIGHT)
        level = 0 if light > 0.45 else 1 if light > 0.1 else 2 if light > -0.25 else 3
        poly(MARKER[level], tri)
_bounds.append(T)

# ------------------------------------------------------------------ camera
# Fit the board into the right of the card, then place everything else in
# pixels on the camera's own plane.
xs, ys = zip(*(screen(p) for p in _bounds))
BOARD = (580, 24, 1236, 606)  # left, top, right, bottom, in pixels; the plate's far corner runs off the right edge
S = max((max(xs) - min(xs)) / (BOARD[2] - BOARD[0]), (max(ys) - min(ys)) / (BOARD[3] - BOARD[1]))
mid_x, mid_y = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
want_x, want_y = (BOARD[0] + BOARD[2]) / 2 - W / 2, H / 2 - (BOARD[1] + BOARD[3]) / 2

cam_data = bpy.data.cameras.new("Camera")
cam_data.type = "ORTHO"
cam_data.ortho_scale = W * S
cam_data.sensor_fit = "HORIZONTAL"
cam_data.clip_start = 0.01
cam_data.clip_end = 200
cam = bpy.data.objects.new("Camera", cam_data)
eye = CENTRE + RIGHT * (mid_x - want_x * S) + UP * (mid_y - want_y * S) + TOWARD * 40
rot = Matrix((RIGHT, UP, TOWARD)).transposed()
cam.matrix_world = Matrix.Translation(eye) @ rot.to_4x4()
scene.collection.objects.link(cam)
scene.camera = cam

# ------------------------------------------------------- the name and face
def at(px, py, depth=1.0):
    """Camera-local position of a pixel on the card."""
    return Vector(((px - W / 2) * S, (H / 2 - py) * S, -depth))


def card_text(body, font, px_size, px, py, col, tracking=1.0):
    obj = text_obj(body, font, px_size * S, col, align_x="LEFT", align_y="BOTTOM_BASELINE", tracking=tracking)
    obj.parent = cam
    obj.location = at(px, py)
    return obj


def rounded(name, px, py, w, h, radius, col=None, image=None, depth=1.0):
    """A w x h rectangle with rounded corners, its top-left at (px, py)."""
    mesh = bpy.data.meshes.new(name)
    hw, hh = w * S / 2, h * S / 2
    mesh.from_pydata([(-hw, -hh, 0), (hw, -hh, 0), (hw, hh, 0), (-hw, hh, 0)], [], [(0, 1, 2, 3)])
    uv = mesh.uv_layers.new()
    for i, co in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = co
    obj = bpy.data.objects.new(name, mesh)
    obj.parent = cam
    obj.location = at(px + w / 2, py + h / 2, depth)
    scene.collection.objects.link(obj)

    mat, nt, out = node_material(name)
    coord = nt.nodes.new("ShaderNodeTexCoord")

    def vmath(op, a, b=None):
        n = nt.nodes.new("ShaderNodeVectorMath")
        n.operation = op
        nt.links.new(a, n.inputs[0])
        if b is not None:
            n.inputs[1].default_value = b
        return n.outputs["Value"] if op == "LENGTH" else n.outputs["Vector"]

    # Signed distance to the rounded rectangle, in pixels
    p = vmath("SUBTRACT", coord.outputs["UV"], (0.5, 0.5, 0.0))
    p = vmath("MULTIPLY", p, (w, h, 1.0))
    p = vmath("ABSOLUTE", p)
    p = vmath("SUBTRACT", p, (w / 2 - radius, h / 2 - radius, 0.0))
    p = vmath("MAXIMUM", p, (0.0, 0.0, 0.0))
    dist = vmath("LENGTH", p)
    inside = nt.nodes.new("ShaderNodeMath")
    inside.operation = "LESS_THAN"
    nt.links.new(dist, inside.inputs[0])
    inside.inputs[1].default_value = radius
    fac = inside.outputs[0]

    em = nt.nodes.new("ShaderNodeEmission")
    if image:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(image, check_existing=True)
        tex.interpolation = "Cubic"
        nt.links.new(coord.outputs["UV"], tex.inputs["Vector"])
        nt.links.new(tex.outputs["Color"], em.inputs["Color"])
        both = nt.nodes.new("ShaderNodeMath")
        both.operation = "MULTIPLY"
        nt.links.new(fac, both.inputs[0])
        nt.links.new(tex.outputs["Alpha"], both.inputs[1])
        fac = both.outputs[0]
    else:
        em.inputs["Color"].default_value = rgba(col)
    clear = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(fac, mix.inputs[0])
    nt.links.new(clear.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs["Surface"])
    obj.data.materials.append(mat)
    return obj


LEFT = 72
# The avatar, as the hero draws it: a 1px gray-300 border, a 2px lip at the
# foot, the portrait over gray-100, 16px corners (scaled 1.5x here)
AV, AX, AY = 96, LEFT, 132
rounded("Avatar border", AX - 1.5, AY - 1.5, AV + 3, AV + 3, 25.5, GRAY_300, depth=1.004)
rounded("Avatar ground", AX, AY, AV, AV - 3, 24, GRAY_100, depth=1.002)
rounded("Avatar", AX, AY, AV, AV, 24, image=PORTRAIT, depth=1.0)

card_text("Adrian Kim P.", "Geist-Medium.ttf", 62, LEFT - 3, 318, INK, tracking=0.97)
card_text("De Guzman", "Geist-Medium.ttf", 62, LEFT - 3, 386, INK, tracking=0.97)
card_text("Full-stack developer · Mobile developer · QA tester", "Geist-Regular.ttf", 22, LEFT, 438, GRAY_600)
card_text("kim-deguzman.vercel.app", "GeistMono-Medium.ttf", 17, LEFT + 28, 500, GRAY_500)

# The brand tile beside the address: a small block in the board's own
# projection, top in ink, placed through the camera so it lands on a pixel
TILE_PX = (LEFT + 9, 494)
tile_at = cam.matrix_world @ at(*TILE_PX, depth=30.0)
TS = 6.5 * S
box(tile_at.x, tile_at.y, TS, TS, tile_at.z - TS, tile_at.z + TS, {"t": INK, "l": GRAY_400, "r": (70, 70, 76)}, GRAY_400, False)

# Edges, now that a pixel has a size: about 1.2px wide, dashes 3px on 3px
LINE_W = 1.2 * S
for a, b, col, dashed, dash, gap in _lines:
    d = b - a
    dx, dy = d.dot(RIGHT), d.dot(UP)
    length = math.hypot(dx, dy)
    if length < 1e-9:
        continue
    ux, uy = dx / length, dy / length
    side = (RIGHT * -uy + UP * ux) * (LINE_W / 2)
    along = (RIGHT * ux + UP * uy) * (LINE_W / 2)
    lift = TOWARD * 0.006
    pieces = [(0.0, 1.0)]
    if dashed:
        period = (dash + gap) * S
        pieces = []
        t = 0.0
        while t < length:
            pieces.append((t / length, min(t + dash * S, length) / length))
            t += period
    for t0, t1 in pieces:
        p0 = a + d * t0 - along + lift
        p1 = a + d * t1 + along + lift
        poly(col, [p0 - side, p1 - side, p1 + side, p0 + side])

for col, (verts, faces) in _geo.items():
    mesh = bpy.data.meshes.new("Board %d %d %d" % col)
    mesh.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new(mesh.name, mesh)
    scene.collection.objects.link(obj)
    obj.data.materials.append(emit(col))

bpy.ops.render.render(write_still=True)
print("rendered", OUT, "engine", scene.render.engine)
