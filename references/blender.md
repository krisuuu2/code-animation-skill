# Blender films

Everything runs without opening Blender's window. Tested with Blender 5.2; from version 5.0 the API changed in places, so older versions may need small fixes.

```bash
cd my-film/blender
blender -b --factory-startup --python-exit-code 3 -P scene.py                      # builds build/scene.blend
blender -b build/scene.blend --python-exit-code 3 -P render.py -- --frames 1,40,75,110,150 --out renders/r1 --half --samples 32 --force
ffmpeg -v error -y -pattern_type glob -i 'renders/r1/*.png' -vf "scale=270:-1,tile=5x1" -frames:v 1 renders/r1/sheet.jpg
```

On Windows ffmpeg has no `glob`: list the files with `-i` one by one and join them with `hstack`. If `blender` is not on the path, use the full path (Windows: `C:/Program Files/Blender Foundation/Blender <version>/blender.exe`, macOS: `/Applications/Blender.app/Contents/MacOS/Blender`).

Final film:

```bash
blender -b build/scene.blend --python-exit-code 3 -P render.py -- --frames 1-150 --out renders/full --samples 128 --force
ffmpeg -v error -y -framerate 30 -i renders/full/f_%04d.png -c:v libx264 -crf 14 -preset slow -pix_fmt yuv420p -movflags +faststart film.mp4
```

`--force` renders again even if the frame exists. Leave it out only to continue a run that stopped.

## Time

A 1080x1920 frame at 64 samples took about 45 s on a 6 GB GTX 1660 Ti, so 150 frames is roughly two hours. Glass and wool are slower. Preview at `--half --samples 32`. If the user's computer is too slow, they can render the same `.blend` on a rented GPU; tell them the cost before you start one.

## How to build

- Frame `N` shows time `(N - 1) / 30`.
- Put every time, path and pose in `timeline.py` as functions of time. `scene.py` only builds objects and writes one key per frame from those functions, with linear interpolation. Then nothing surprises you between keys.
- Put `assert` checks in `timeline.py`: a screw starts above the hole it enters, the hero stays 60 px inside the frame, the order of events is right.
- Build shapes from numbers: numpy arrays into `mesh.from_pydata`, lathe profiles, swept curves. Bevel every edge that catches light.
- Physics only if you bake it into keys.

## Render settings that worked

| | Clay | Watch | Tiny world | Pop-up | Glass | Wool |
|---|---|---|---|---|---|---|
| Max bounces | 8 | 8 | 8 | 8 | 26 | 4 |
| Transmission bounces | 4 | 6 | 6 | 6 | 26 | 2 |
| Motion blur (shutter) | off | on | off | .45 | .42 | .5 |
| View transform | AgX | AgX | AgX | AgX | Khronos PBR Neutral | AgX |
| Look | Medium High Contrast | Medium High Contrast | Punchy | Medium High Contrast | None | Medium High Contrast |

Use adaptive sampling, OpenImageDenoise with albedo and normal passes, and 96-192 samples for the final.

## Traps

- The GPU is a user preference, so it is not saved in the `.blend`. `render.py` turns it on for each run.
- Parenting to an Empty does not hide its children in the render. Key `hide_render` on every object.
- The compositor in 5.x is a node group: `scene.compositing_node_group`.
- `matrix_world` read right after you set a location is old until `view_layer.update()`.
- An attribute named `heat` is reserved by Cycles. Use another name.
- A flat glossy part can mirror a whole softbox for one frame and flash white. Render every frame at low quality once and look for it. Fix it with weaker lights for that part, not by deleting frames.
- Depth of field: focus on the hero's nearest important point and key the distance on every frame.
