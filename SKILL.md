---
name: code-animation
description: Make short, beautiful animations in which every frame is made by code (Canvas 2D, WebGL shaders, three.js, Blender Python), with no AI image or video model. Has recipes for ten named styles - Clockwork Macro, Living Woodblock, Claymation, Light Painting, Tiny World, Pop-Up Book, Blown Glass, Folk Art, Living Oil Paint, Knitted World - plus a renderer, starters and a self-review loop. Use when the user asks for an animation, a 3D or 2D film, a motion clip or a loop made with code, or names one of these styles.
---

# Code animation

You make a short film by writing code, looking at your own frames, and fixing what is weak. The recipe gives you the look. The review loop is what makes it good: a first version is never good enough to show.

**Hard rule:** no AI image model, no AI video model, no downloaded pictures, models or HDRIs. Geometry, materials, textures and motion all come from code.

## 1. Agree on the film

Get three things from the request. If one is missing, choose it yourself and say what you chose.

- **Style**: one of the ten in `references/styles.md`, or a new one built the same way. Read only the section you need.
- **Hero and story**: one hero, one tiny story with a beginning, a turn and a payoff.
- **Format**: default 1080x1920, 30 fps, 5 seconds, no text, no sound.

| Style | Tool | Needs |
|---|---|---|
| Folk Art, Living Oil Paint | Canvas 2D and WebGL2 | Node, Chrome, ffmpeg (any graphics chip) |
| Living Woodblock, Light Painting | three.js | Node, Chrome, ffmpeg, a GPU |
| Clockwork Macro, Claymation, Tiny World, Pop-Up Book, Blown Glass, Knitted World | Blender (Cycles) | Blender, ffmpeg, a GPU |

Check that the tools exist before you design anything. If Blender is missing, tell the user it is a free download from blender.org and offer a browser style. Do not fake a Blender style in the browser without saying so.

## 2. Set up

Copy the `kit` folder that sits next to this file into the user's project and work in the copy. Never write into the skill folder.

```bash
cp -r <this skill's folder>/kit my-film
cd my-film && npm install            # browser styles only
```

`kit/scenes/` has two starters (`start2d`, `start3d`) and four finished films (`woodblock`, `light_painting`, `folk_art`, `oil_paint`). Read the finished film of your style for technique. Build your own film in a new folder. You may copy tools from an example (brush functions, shaders, the paper finish) and change them; in `folk_art/kit.js` cut out the parts that read the bird film's own times. Draw your own hero, layout and story: the user must not get a recoloured copy of an example.

`kit/blender/` has a starter scene and the frame renderer. Read `references/blender.md` before you write any Blender code.

## 3. Write the storyboard first

Five lines with times, saved as `STORYBOARD.md` in the scene folder. For five seconds:

1. 0.0-0.5: the first frame is already beautiful and already moving.
2. 0.5-3.0: the main action, with one clear turn.
3. 3.0-3.5: a short breath before the payoff.
4. 3.5-4.6: a **second beat**. Most weak films die here because everything has already happened.
5. 4.6-5.0: a living hold. This is the best frame of the film.

## 4. Build

**Time.** Every frame is a pure function of time. Frame 90 must look the same whether you render it first or last. Seed all randomness and never call `Math.random()` while drawing. Keep all times and paths in one file that everything else reads.

**Motion.**
- Anticipate, act, overshoot, settle. Nothing starts or stops dead.
- Parts lag. A tail, a feather or a fin reads its parent's angle from a moment earlier.
- Heavy things land with a dip and a rebound; light things flutter.
- The camera always moves, with easing. No straight constant drift and no jumps.
- Hold on twos (every pose for two frames) only in styles that want it: clay and hand-drawn.

**Picture.**
- The hero fills 40-70 % of the frame height and reads as a silhouette at phone size.
- Keep important shapes at least 60 px inside the frame, in every frame, unless the crop is on purpose.
- A wide hero (a fish, a car, a horse) looks small in a tall frame. Stand it up, let it move diagonally or bend it into an S, or fill the space above and below with a frame, plants or sky that belong to the story.
- Use the whole tall frame. Watch for an empty top third or an empty bottom quarter.
- Every object has detail at three scales: shape, parts, surface. No bare spheres and boxes, no default plastic.
- Light tells the story: a warm or coloured key, a dimmer fill, a rim, real contact shadows.
- Choose four or five colours and keep to them. Not everything blue.

**Avoid:** floating white dust, mirror gloss everywhere, bare glowing rectangles, purple-blue gradients, parts that float or cut through each other.

## 5. Look at your own frames (the step that matters)

Do at least **three** rounds. Do more while the film still improves.

1. Render a contact sheet: `node render.mjs <scene> --sheet=0,0.5,1.2,2,3,4,4.9 --q=.3`. It is saved as `out/<scene>/sheet.jpg`. `--q` speeds up three.js scenes; the 2D ones ignore it and are fast anyway.
2. **Open the image and look at it.** Also open two frames at full size.
3. Write down the **three weakest things**. Be specific and harsh: "the screws look like plastic", "the top third is empty", "I cannot tell that it is a fox".
4. Fix those three. If the same part is weak twice, rebuild it another way instead of tuning numbers.
5. Go back to 1. Keep the notes in `ROUNDS.md`.

These are real notes from the Clockwork Macro film:

> Round 1: stripes look like corrugated sheet, blue screws look like plastic, background is empty and dim.
> Round 2: metal is evenly pale, the opening is washed grey, one bridge blocks the view at frame 45.
> Round 3: end frame too dim, rubies glow like LEDs, opening jewel cut by the left edge.

It took eight rounds.

Then check the **motion**, because a contact sheet hides it. Render every frame around the fastest moment (`--sheet=1.2-1.7`) and every third frame of the rest (`--sheet=0-2.5/3`, then `2.5-5/3`), and look for pops, parts that jump, parts that pass through each other, and single frames that flash white.

## 6. Render and check the file

```bash
node render.mjs <scene> --video                 # -> out/<scene>.mp4
node render.mjs <scene> --video --dur=8         # another length in seconds
```

If your commands have a time limit, render in parts and join them at the end. Joining alone can take a minute:

```bash
node render.mjs <scene> --video --from=0 --to=75 --noenc
node render.mjs <scene> --video --from=75 --to=150 --noenc
node render.mjs <scene> --video --resume
```

For Blender see `references/blender.md`. Time one full-quality frame first, multiply, and tell the user how long the whole film will take. If a run stops, continue it with `--resume`. `--resume` keeps every frame that exists, so after you change the scene render all parts again first.

Then check the finished mp4, not the frames you meant to put in it:

```bash
ffprobe -v error -show_entries stream=width,height,nb_frames -show_entries format=duration -of csv=p=0 out/<scene>.mp4
```

Open `out/<scene>_check.jpg`. The renderer makes it from the finished film: 18 frames, with the first and the last one.

## 7. Sound, if the user wants it

Write a list of what a viewer expects to hear, with times taken from the animation's own numbers: `{"t": 1.32, "what": "small gear drops into place", "pan": -0.2}`. Eight to twenty sounds is right for five seconds. Use sounds the user has or a sound tool they already pay for, mix with ffmpeg, and add the result:

```bash
node render.mjs <scene> --video --resume --audio=mix.wav
```

## 8. Tell the user

Give the path of the film, what happens in it, how many rounds you did, and what is still weak. You looked at still frames; you did not watch it play. Say so and ask them to watch it at full speed.
