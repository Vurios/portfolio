"""Render the Open Graph card (assets/profile/og.jpg) in Blender.

The card is the site's entrance wall built as a real room: a gallery wall
after hours, the name set in vinyl capitals under one track light, and the
portrait matted and framed under another, with its label beside it.

Run headless from the repository root (Blender 4.2 or later):

    blender --background --factory-startup --python scripts/render-og.py -- \
        --fonts <folder with the Archivo static instances> \
        --out og-render.png [--preview]

The fonts folder needs Archivo-Expanded-Bold.ttf, Archivo-SemiBold.ttf and
Archivo-Regular.ttf: static instances cut from Google Fonts' variable
Archivo[wdth,wght].ttf with fontTools (wdth 125 wght 700, wdth 100 wght 600,
wdth 100 wght 400). Archivo is licensed under the SIL Open Font License.

Then convert the PNG to the published JPEG:

    ffmpeg -i og-render.png -q:v 2 assets/profile/og.jpg
"""

import math
import os
import sys

import bpy
from mathutils import Vector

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

if not FONTS:
    raise SystemExit("--fonts <folder> is required")

# ------------------------------------------------------------------- scene
scene = bpy.context.scene
for obj in list(scene.objects):
    bpy.data.objects.remove(obj, do_unlink=True)

try:
    scene.render.engine = "CYCLES"
except TypeError as e:
    print("Cycles unavailable:", e)
scene.cycles.device = "CPU"
scene.cycles.samples = 48 if PREVIEW else 256
scene.cycles.use_denoising = True
scene.render.resolution_x = 1200
scene.render.resolution_y = 630
scene.render.resolution_percentage = 50 if PREVIEW else 100
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = OUT

# The colour-management enums are dynamic, so try names instead of listing them
try:
    scene.view_settings.view_transform = "AgX"
except TypeError as e:
    print("AgX unavailable, keeping the default view:", e)
for want in ("AgX - Medium High Contrast", "Medium High Contrast"):
    try:
        scene.view_settings.look = want
        break
    except TypeError:
        continue

world = bpy.data.worlds.new("Gallery after hours")
world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = (0.002, 0.002, 0.0025, 1)
bg.inputs[1].default_value = 1.0
scene.world = world


# ----------------------------------------------------------------- helpers
def principled(name, color, roughness=0.6):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = roughness
    return mat, bsdf


def quad(name, w, h, loc, mat=None):
    """A w x h rectangle standing in the XZ plane, facing the camera (-Y)."""
    mesh = bpy.data.meshes.new(name)
    x, z = w / 2, h / 2
    mesh.from_pydata([(-x, 0, -z), (x, 0, -z), (x, 0, z), (-x, 0, z)], [], [(0, 1, 2, 3)])
    uv = mesh.uv_layers.new()
    for i, co in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = co
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    scene.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def box(name, size, loc, mat):
    mesh = bpy.data.meshes.new(name)
    sx, sy, sz = (s / 2 for s in size)
    verts = [(x, y, z) for x in (-sx, sx) for y in (-sy, sy) for z in (-sz, sz)]
    faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    mesh.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


def text(name, body, font_file, size, loc, mat, spacing=1.0, tracking=0.0):
    curve = bpy.data.curves.new(name, "FONT")
    curve.body = body
    curve.font = bpy.data.fonts.load(os.path.join(FONTS, font_file))
    curve.size = size
    curve.space_line = spacing
    curve.space_character = 1.0 + tracking
    curve.align_x = "LEFT"
    curve.align_y = "TOP"
    curve.extrude = 0.0006
    obj = bpy.data.objects.new(name, curve)
    obj.location = loc
    obj.rotation_euler = (math.radians(90), 0, 0)
    scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


def spot(name, loc, target, power, size_deg, blend, radius=0.06):
    light = bpy.data.lights.new(name, "SPOT")
    light.energy = power
    light.spot_size = math.radians(size_deg)
    light.spot_blend = blend
    light.shadow_soft_size = radius
    obj = bpy.data.objects.new(name, light)
    obj.location = loc
    direction = Vector(target) - Vector(loc)
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(obj)
    return obj


# -------------------------------------------------------------------- wall
wall_mat, wall_bsdf = principled("Wall paint", (0.05, 0.05, 0.055), 0.92)
nt = wall_mat.node_tree
noise = nt.nodes.new("ShaderNodeTexNoise")
noise.inputs["Scale"].default_value = 220.0
noise.inputs["Detail"].default_value = 3.0
bump = nt.nodes.new("ShaderNodeBump")
bump.inputs["Strength"].default_value = 0.035
bump.inputs["Distance"].default_value = 0.0015
nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
nt.links.new(bump.outputs["Normal"], wall_bsdf.inputs["Normal"])
quad("Wall", 9, 5, (0, 0, 1.6), wall_mat)

# ----------------------------------------------------- the name, in vinyl
vinyl, _ = principled("Vinyl", (0.86, 0.86, 0.86), 0.5)
grey_vinyl, _ = principled("Vinyl, grey", (0.42, 0.42, 0.44), 0.5)
LEFT = -1.78
text("Name", "ADRIAN KIM\nP. DE GUZMAN", "Archivo-Expanded-Bold.ttf", 0.25, (LEFT, -0.0015, 2.32), vinyl, spacing=0.86)
text("Roles", "FULL-STACK DEVELOPER   —   MOBILE DEVELOPER   —   QA TESTER", "Archivo-SemiBold.ttf", 0.056, (LEFT, -0.0015, 1.6), vinyl, tracking=0.06)
text(
    "Wall text",
    "BSIT student at Bicol University Polangui. Full-stack,\nAI-integrated platforms, from the database to the interface.",
    "Archivo-Regular.ttf",
    0.05,
    (LEFT, -0.0015, 1.43),
    grey_vinyl,
    spacing=1.25,
)
text("Address", "kim-deguzman.vercel.app", "Archivo-SemiBold.ttf", 0.05, (LEFT, -0.0015, 0.9), grey_vinyl, tracking=0.02)

# ------------------------------------------------- the portrait, framed
FX, FZ = 1.2, 1.62  # frame centre
OUTER, BAR, DEPTH = 0.74, 0.028, 0.034
OPEN = 0.5

moulding, _ = principled("Frame moulding", (0.012, 0.012, 0.013), 0.38)
for name, size, off in [
    ("Frame top", (OUTER, DEPTH, BAR), (0, 0, OUTER / 2 - BAR / 2)),
    ("Frame bottom", (OUTER, DEPTH, BAR), (0, 0, -OUTER / 2 + BAR / 2)),
    ("Frame left", (BAR, DEPTH, OUTER - 2 * BAR), (-OUTER / 2 + BAR / 2, 0, 0)),
    ("Frame right", (BAR, DEPTH, OUTER - 2 * BAR), (OUTER / 2 - BAR / 2, 0, 0)),
]:
    box(name, size, (FX + off[0], -DEPTH / 2, FZ + off[2]), moulding)

mat_board, _ = principled("Mat board", (0.82, 0.82, 0.8), 0.85)
quad("Mat", OUTER - 2 * BAR, OUTER - 2 * BAR, (FX, -0.006, FZ), mat_board)
bevel, _ = principled("Bevel core", (0.95, 0.95, 0.94), 0.8)
quad("Bevel", OPEN + 0.006, OPEN + 0.006, (FX, -0.0063, FZ), bevel)

photo_mat = bpy.data.materials.new("Portrait")
photo_mat.use_nodes = True
pnt = photo_mat.node_tree
pbsdf = next(n for n in pnt.nodes if n.type == "BSDF_PRINCIPLED")
pbsdf.inputs["Roughness"].default_value = 0.55
img = pnt.nodes.new("ShaderNodeTexImage")
img.image = bpy.data.images.load(PORTRAIT)
backdrop = pnt.nodes.new("ShaderNodeRGB")
backdrop.outputs[0].default_value = (0.62, 0.62, 0.6, 1)
mix = pnt.nodes.new("ShaderNodeMix")
mix.data_type = "RGBA"
pnt.links.new(img.outputs["Alpha"], mix.inputs[0])
pnt.links.new(backdrop.outputs[0], mix.inputs[6])
pnt.links.new(img.outputs["Color"], mix.inputs[7])
pnt.links.new(mix.outputs[2], pbsdf.inputs["Base Color"])
quad("Photograph", OPEN, OPEN, (FX, -0.0066, FZ), photo_mat)

# Its label, hung to the left of the frame at the frame's foot
label_x = FX - OUTER / 2
text("Label title", "Adrian Kim P. De Guzman", "Archivo-SemiBold.ttf", 0.034, (label_x, -0.0015, FZ - OUTER / 2 - 0.07), vinyl)
text(
    "Label lines",
    "Full-stack developer, mobile developer, QA tester\nOpen to internships and freelance work",
    "Archivo-Regular.ttf",
    0.028,
    (label_x, -0.0015, FZ - OUTER / 2 - 0.125),
    grey_vinyl,
    spacing=1.3,
)

# ------------------------------------------------------------------ lights
spot("Track light, name", (-0.75, -1.7, 3.6), (-0.75, 0, 1.85), 500, 60, 0.9, 0.08)
spot("Track light, portrait", (FX, -1.45, 3.35), (FX, 0, FZ - 0.05), 300, 34, 0.6, 0.05)
spot("Track light, wash", (0.2, -2.6, 3.9), (0.2, 0, 1.2), 30, 90, 1.0, 0.3)

# ------------------------------------------------------------------ camera
cam_data = bpy.data.cameras.new("Camera")
cam_data.lens = 40
cam_data.sensor_width = 36
cam = bpy.data.objects.new("Camera", cam_data)
cam.location = (0.02, -4.15, 1.6)
cam.rotation_euler = (math.radians(90), 0, 0)
scene.collection.objects.link(cam)
scene.camera = cam

bpy.ops.render.render(write_still=True)
print("rendered", OUT)
