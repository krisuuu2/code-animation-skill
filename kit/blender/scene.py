"""Starter: six clay rings drop onto a peg, squash and settle. blender -b --factory-startup --python-exit-code 3 -P scene.py -> build/scene.blend
Replace the objects; keep the order: materials, objects, keys, light, camera, render settings."""
import os
import sys
from math import cos, pi, radians, sin

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import timeline as T

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
sc = bpy.context.scene


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


def clay(name, colour):
    """matte, slightly waxy, never one flat colour, with a lumpy surface"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    p.inputs["Roughness"].default_value = .52
    p.inputs["Subsurface Weight"].default_value = .18
    p.inputs["Subsurface Scale"].default_value = .08
    pos = nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]
    big, fine = nt.nodes.new("ShaderNodeTexNoise"), nt.nodes.new("ShaderNodeTexNoise")
    for n, s in ((big, 2.2), (fine, 16)):
        n.inputs["Scale"].default_value = s
        nt.links.new(pos, n.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    c = lin(colour)
    mix.inputs[6].default_value, mix.inputs[7].default_value = tuple(x * .72 for x in c[:3]) + (1,), tuple(min(1, x * 1.2) for x in c[:3]) + (1,)
    nt.links.new(big.outputs[0], mix.inputs[0])
    nt.links.new(mix.outputs[2], p.inputs["Base Color"])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value, bump.inputs["Distance"].default_value = .35, .06
    nt.links.new(fine.outputs[0], bump.inputs["Height"])
    nt.links.new(bump.outputs[0], p.inputs["Normal"])
    return m


def lathe(name, prof, mat, seg=96, closed=True):
    """turn a list of (radius, height) round the z axis"""
    k = len(prof)
    v = [(r * cos(2 * pi * j / seg), r * sin(2 * pi * j / seg), z) for j in range(seg) for r, z in prof]
    f = [(j * k + i, ((j + 1) % seg) * k + i, ((j + 1) % seg) * k + (i + 1) % k, j * k + (i + 1) % k) for j in range(seg) for i in range(k if closed else k - 1)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    me.materials.append(mat)
    me.polygons.foreach_set("use_smooth", [True] * len(f))
    o = bpy.data.objects.new(name, me)
    sc.collection.objects.link(o)
    return o


# objects
COL = ["#d8432f", "#ee8434", "#f3c04b", "#4f9d69", "#2f7f96", "#f1e2c6"]
rings, seat, z = [], [], .42
for i, col in enumerate(COL):
    r, h = 1.25 - .13 * i, .46 - .02 * i
    rings.append(lathe("ring%d" % i, [(r - .33 + .42 * cos(a), h / 2 * sin(a)) for a in [2 * pi * q / 28 for q in range(28)]], clay("c%d" % i, col)))
    seat.append((z, h))
    z += h * .93
lathe("base", [(.001, 0), (1.45, 0), (1.55, .06), (1.55, .16), (1.45, .22), (.001, .22)], clay("base", "#8a4b2d"), closed=False)
lathe("peg", [(.17, .2), (.17, z + .02), (.13, z + .12), (.001, z + .16)], clay("peg", "#8a4b2d"), closed=False)
lathe("paper", [(.001, 0), (9, 0)] + [(9 + 6 * sin(a), 6 - 6 * cos(a)) for a in [radians(6 * q) for q in range(1, 15)]] + [(15, 16)], clay("paper", "#e9b48c"), closed=False)

# one key per frame from timeline.py
for f in range(1, T.N + 1):
    t = (f - 1) / T.FPS
    for i, o in enumerate(rings):
        up, sq, turn = T.ring(i, t)
        o.location, o.scale, o.rotation_euler = (0, 0, seat[i][0] + up - sq * seat[i][1] * .5), (1 + sq * .4, 1 + sq * .4, 1 - sq), (0, 0, turn)
        for path in ("location", "scale", "rotation_euler"):
            o.keyframe_insert(path, frame=f)


# light: warm key, cool rim, soft top
def area(name, loc, size, watts, colour):
    l = bpy.data.lights.new(name, "AREA")
    l.size, l.energy, l.color = size, watts, colour
    o = bpy.data.objects.new(name, l)
    o.location = loc
    o.rotation_euler = (Vector((0, 0, 1.4)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    sc.collection.objects.link(o)


area("key", (4.5, -4.5, 6), 2.2, 900, (1, .82, .62))
area("rim", (-5, 3.5, 4.5), 2, 420, (.55, .75, 1))
area("top", (0, 0, 9), 6, 260, (1, .93, .85))
sc.world = bpy.data.worlds.new("w")
sc.world.color = (.05, .04, .045)

# camera
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
sc.collection.objects.link(cam)
sc.camera = cam
cam.data.lens = 50
cam.data.dof.use_dof = True
cam.data.dof.aperture_fstop = .9
for f in range(1, T.N + 1):
    az, d, h = T.camera((f - 1) / T.FPS)
    cam.location = (sin(az) * d, -cos(az) * d, h)
    look = Vector((0, 0, 1.55)) - cam.location
    cam.rotation_euler = look.to_track_quat("-Z", "Y").to_euler()
    cam.data.dof.focus_distance = look.length - 1.0
    cam.keyframe_insert("location", frame=f)
    cam.keyframe_insert("rotation_euler", frame=f)
    cam.data.dof.keyframe_insert("focus_distance", frame=f)

# render settings
sc.render.engine = "CYCLES"
sc.render.resolution_x, sc.render.resolution_y, sc.render.fps = 1080, 1920, T.FPS
sc.frame_start, sc.frame_end = 1, T.N
cy = sc.cycles
cy.samples, cy.use_adaptive_sampling, cy.adaptive_threshold = 128, True, .02
cy.use_denoising, cy.denoiser, cy.denoising_input_passes = True, "OPENIMAGEDENOISE", "RGB_ALBEDO_NORMAL"
cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces = 8, 3, 3
sc.render.use_motion_blur, sc.render.motion_blur_shutter = True, .5
sc.view_settings.view_transform, sc.view_settings.look = "AgX", "AgX - Medium High Contrast"
sc.render.image_settings.file_format, sc.render.image_settings.color_mode = "PNG", "RGB"

os.makedirs(os.path.join(HERE, "build"), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "build", "scene.blend"), compress=True)
print("saved build/scene.blend")
