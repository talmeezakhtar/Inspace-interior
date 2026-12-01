"""
Bakes the house lighting into one lightmap with Cycles.

Reads scripts/out/bake.json (written by `node scripts/bake-export.ts`), rebuilds the static
house with identical geometry and lightmap UVs, lights it like the site (dusk sun, sky, room
lamps), bakes diffuse direct + indirect light (no albedo) and writes:
  public/bake/lightmap-4096.jpg, public/bake/lightmap-2048.jpg, public/bake/lightmap.json

Run:
  /Applications/Blender.app/Contents/MacOS/Blender -b -P scripts/build_house.py -- --samples 256
"""
import json
import math
import os
import sys
import time

import bpy
import numpy as np
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
opt = {argv[i].lstrip("-"): argv[i + 1] for i in range(0, len(argv) - 1, 2)}
SAMPLES = int(opt.get("samples", 256))
OUT = os.path.join(ROOT, "public", "bake")

data = json.load(open(os.path.join(ROOT, "scripts", "out", "bake.json")))
SIZE = data["atlas"]
L = data["lights"]


def to_bl(x, y, z):
    """three.js (y up) -> Blender (z up)."""
    return (x, -z, y)


def lin(hexstr):
    h = hexstr.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


# --- Scene ---------------------------------------------------------------------------------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    # GPU only: mixing in the CPU makes huge bakes far slower, not faster.
    for d in prefs.devices:
        d.use = d.type != "CPU"
    print("devices:", [(d.name, d.type, d.use) for d in prefs.devices])
    scene.cycles.device = "GPU"
    print("Cycles device: GPU (Metal)")
except Exception as e:  # noqa: BLE001
    print("Cycles device: CPU", e)
scene.cycles.samples = SAMPLES
scene.cycles.max_bounces = 6
scene.cycles.diffuse_bounces = 4

lightmap = bpy.data.images.new("lightmap", SIZE, SIZE, alpha=False, float_buffer=True)

# --- Materials: albedo for bounces, plus the bake target image node ------------------------
mats = {}
for key, (hexstr, rough) in data["albedo"].items():
    m = bpy.data.materials.new(key)
    try:
        m.use_nodes = True
    except Exception:  # noqa: BLE001 (always node-based in newer Blender)
        pass
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*lin(hexstr), 1)
    bsdf.inputs["Roughness"].default_value = rough
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = lightmap
    for n in nt.nodes:
        n.select = False
    tex.select = True
    nt.nodes.active = tex
    mats[key] = m

# --- Geometry -----------------------------------------------------------------------------
objs = []
for o in data["objects"]:
    pos = o["positions"]
    verts = [to_bl(pos[i], pos[i + 1], pos[i + 2]) for i in range(0, len(pos), 3)]
    idx = o["indices"]
    tris = [(idx[i], idx[i + 1], idx[i + 2]) for i in range(0, len(idx), 3)]
    me = bpy.data.meshes.new(o["mat"])
    me.from_pydata(verts, [], tris)
    me.update()
    uvl = me.uv_layers.new(name="lightmap")
    vi = np.zeros(len(me.loops), dtype=np.int32)
    me.loops.foreach_get("vertex_index", vi)
    uv = np.array(o["uv1"], dtype=np.float32).reshape(-1, 2)
    uvl.data.foreach_set("uv", uv[vi].ravel())
    me.materials.append(mats[o["mat"]])
    ob = bpy.data.objects.new(o["mat"], me)
    scene.collection.objects.link(ob)
    objs.append(ob)

# Ground: bounces light, not baked.
bpy.ops.mesh.primitive_plane_add(size=140, location=(0, 0, -0.3))
ground = bpy.context.active_object
gm = bpy.data.materials.new("ground")
gm.diffuse_color = (*lin("#1a1613"), 1)
try:
    gm.use_nodes = True
    next(n for n in gm.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Base Color"].default_value = (*lin("#1a1613"), 1)
except Exception:  # noqa: BLE001
    pass
ground.data.materials.append(gm)

# Furniture that casts shadows into the bake but is not baked itself: the CC0 models (sources in
# models-src, the site loads compressed copies) and boxes standing in for the procedural sofa and bed.
for pr in data.get("props", []):
    src = os.path.join(ROOT, "models-src", pr["id"], f'{pr["id"]}_1k.gltf')
    if not os.path.exists(src):
        print("missing prop", src)
        continue
    before = set(scene.objects)
    bpy.ops.import_scene.gltf(filepath=src)
    new = [o for o in scene.objects if o not in before]
    root = bpy.data.objects.new("prop_" + pr["id"], None)
    scene.collection.objects.link(root)
    for o in new:
        if o.parent is None:
            o.parent = root
    root.location = to_bl(*pr["p"])
    root.rotation_euler = (0, 0, pr.get("rotY", 0))
    s_ = pr.get("scale", 1)
    root.scale = (s_, s_, s_)
for i, oc in enumerate(data.get("occluders", [])):
    bpy.ops.mesh.primitive_cube_add(size=1, location=to_bl(*oc["p"]))
    ob = bpy.context.active_object
    ob.name = f"occluder{i}"
    ob.scale = (oc["s"][0], oc["s"][2], oc["s"][1])
    ob.data.materials.append(mats["fabric"])

# --- Lights (matched to the realtime scene) ------------------------------------------------
def sun(name, pos, color, strength, angle):
    ld = bpy.data.lights.new(name, "SUN")
    ld.energy = strength
    ld.color = lin(color)
    ld.angle = angle
    ob = bpy.data.objects.new(name, ld)
    ob.location = to_bl(*pos)
    ob.rotation_euler = (Vector((0, 0, 0)) - Vector(ob.location)).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(ob)


sun("sun", L["sun"]["pos"], L["sun"]["color"], L["sun"]["intensity"], math.radians(1.2))
sun("fill", [10, 12, 14], "#9fb2d9", 0.35, math.radians(8))

for i, p in enumerate(L["rooms"]):
    ld = bpy.data.lights.new(f"room{i}", "POINT")
    ld.energy = 4 * math.pi * L["roomIntensity"]
    ld.color = lin(L["roomColor"])
    ld.shadow_soft_size = 0.18
    ob = bpy.data.objects.new(f"room{i}", ld)
    ob.location = to_bl(*p)
    scene.collection.objects.link(ob)

world = bpy.data.worlds.new("dusk")
scene.world = world
try:
    world.use_nodes = True
except Exception:  # noqa: BLE001
    pass
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs["Color"].default_value = (*lin(L["sky"]["color"]), 1)
bg.inputs["Strength"].default_value = L["sky"]["intensity"] / math.pi * 1.6

# --- Bake ----------------------------------------------------------------------------------
for ob in scene.objects:
    ob.select_set(False)
for ob in objs:
    ob.select_set(True)
bpy.context.view_layer.objects.active = objs[0]
scene.render.bake.margin = 6
scene.render.bake.use_clear = True
t0 = time.time()
print(f"Baking {SIZE}px lightmap, {SAMPLES} samples…", flush=True)
bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, margin=6, use_clear=True)
print(f"Bake done in {time.time() - t0:.0f}s", flush=True)

# --- Post: light denoise, normalise, encode as sRGB JPEGs ---------------------------------
px = np.empty(SIZE * SIZE * 4, dtype=np.float32)
lightmap.pixels.foreach_get(px)
rgb = px.reshape(SIZE, SIZE, 4)[:, :, :3]


def blur(a):
    # 3x3 binomial blur; charts have 4px padding filled by the bake margin, so no bleeding.
    k = (a[:-2] + 2 * a[1:-1] + a[2:]) / 4
    a = np.concatenate([a[:1], k, a[-1:]], 0)
    k = (a[:, :-2] + 2 * a[:, 1:-1] + a[:, 2:]) / 4
    return np.concatenate([a[:, :1], k, a[:, -1:]], 1)


# Two binomial passes ~ 5x5 Gaussian (sigma ~1 texel, about 1 cm): removes grain, keeps contact shadows.
rgb = blur(blur(rgb))
lum = rgb.mean(axis=2)
p99 = float(np.percentile(lum[lum > 1e-4], 99.5))
scale = 0.92 / p99
enc = np.clip(rgb * scale, 0, 1)
enc = np.where(enc <= 0.0031308, enc * 12.92, 1.055 * np.power(enc, 1 / 2.4) - 0.055)

os.makedirs(OUT, exist_ok=True)
for size in (SIZE, SIZE // 2):
    img = bpy.data.images.new(f"lm{size}", SIZE, SIZE, alpha=False)
    img.colorspace_settings.name = "sRGB"
    flat = np.concatenate([enc, np.ones((SIZE, SIZE, 1), np.float32)], 2).ravel()
    img.pixels.foreach_set(flat)
    if size != SIZE:
        img.scale(size, size)
    path = os.path.join(OUT, f"lightmap-{size}.jpg")
    img.filepath_raw = path
    img.file_format = "JPEG"
    scene.render.image_settings.quality = 92
    try:
        img.save(filepath=path, quality=92)
    except TypeError:
        img.save()
    print("wrote", path, os.path.getsize(path) // 1024, "KB")

json.dump(
    {"scale": scale, "samples": SAMPLES, "size": SIZE, "density": data["density"], "baked": time.strftime("%Y-%m-%d %H:%M")},
    open(os.path.join(OUT, "lightmap.json"), "w"),
    indent=2,
)
print("lightmap scale", scale)
