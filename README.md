# code-animation

A skill for Claude Code that makes short animations in which **every frame is made by code**: Canvas 2D, WebGL, three.js or Blender Python. No AI image model and no AI video model.

![Ten styles, one frame each](docs/styles.jpg)

## The ten styles

| | Style | Made with |
|---|---|---|
| 1 | Clockwork Macro | Blender |
| 2 | Living Woodblock | three.js, full source included |
| 3 | Claymation | Blender |
| 4 | Light Painting | three.js, full source included |
| 5 | Tiny World | Blender |
| 6 | Pop-Up Book | Blender |
| 7 | Blown Glass | Blender |
| 8 | Folk Art | Canvas 2D, full source included |
| 9 | Living Oil Paint | WebGL2, full source included |
| 10 | Knitted World | Blender |

## Install

```bash
git clone https://github.com/krisuuu2/code-animation-skill ~/.claude/skills/code-animation
```

Start a new Claude Code session. On Windows use the same command in Git Bash.

You need [Node 20+](https://nodejs.org), Google Chrome and [ffmpeg](https://ffmpeg.org). For the six Blender styles you also need [Blender](https://www.blender.org) (free; tested with 5.2). A graphics card helps a lot.

## Use it

Ask for a style, a hero and a small story:

> Make a 5 second Claymation film of a snail that gets a surprise.

> Make a Living Woodblock animation of a fox running through snow.

> Make a Knitted World film where a ball of yarn turns into an owl.

You can also ask for a style that is not on the list. The skill has five questions for inventing a new one.

## Why the results look good

The name of the style is only half of it. The skill makes Claude render its own frames, look at them, write down the three weakest things and fix them, and then do that again. The first version is never the one you get. If a film still has a weak spot, ask for one more round.

Be patient: a browser film renders in minutes, but a Blender film can take hours on a small graphics card. Ask for a half-size preview first.

## Try the included films

```bash
cp -r ~/.claude/skills/code-animation/kit my-film
cd my-film && npm install
node render.mjs folk_art --video        # -> out/folk_art.mp4
```

Also `woodblock`, `light_painting` and `oil_paint`.

## License

MIT. Use the films you make for anything you like.
