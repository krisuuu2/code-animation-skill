"""Render frames of a finished .blend; frames that exist are kept unless you pass --force.
blender -b build/scene.blend --python-exit-code 3 -P render.py -- --frames 1-150 --out renders/full [--samples 128] [--half] [--force]"""
import os
import sys
import time

import bpy

A = sys.argv[sys.argv.index("--") + 1:]
opt = lambda k, d=None: A[A.index(k) + 1] if k in A else d
sc = bpy.context.scene

prefs = bpy.context.preferences.addons["cycles"].preferences        # the GPU is a user setting, it is not stored in the .blend
sc.cycles.device = "CPU"
for kind in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
    try:
        prefs.compute_device_type = kind
    except TypeError:
        continue                                                    # this build of Blender does not know that kind
    prefs.refresh_devices()
    if any(d.type == kind for d in prefs.devices):
        for d in prefs.devices:
            d.use = d.type == kind
        sc.cycles.device = "GPU"
        break
print("DEVICE", prefs.compute_device_type if sc.cycles.device == "GPU" else "CPU (slow)", flush=True)

frames = []
for part in opt("--frames").split(","):
    a, _, b = part.partition("-")
    frames += range(int(a), int(b or a) + 1)
out = os.path.abspath(opt("--out", "renders/full"))
os.makedirs(out, exist_ok=True)
sc.cycles.samples = int(opt("--samples", sc.cycles.samples))
sc.render.resolution_percentage = 50 if "--half" in A else 100
for f in frames:
    path = os.path.join(out, "f_%04d.png" % f)
    if os.path.exists(path) and "--force" not in A:
        continue
    t0 = time.time()
    sc.frame_set(f)
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("FRAME %d %.1f s" % (f, time.time() - t0), flush=True)
