# Ten styles

Each recipe: what makes the look, how to build it, how it moves, and what to watch out for. The warnings come from making the ten films.

## 1. Clockwork Macro (Blender)

A mechanical object puts itself together in extreme close-up.

- **Look:** three or four metals that are clearly different: pale rhodium, deep rose gold (about `.86 .365 .175` linear), dark polished steel, heat-blued screws that turn violet at the edges. One saturated accent: red ruby with real refraction (IOR 1.76). Black background with one warm, soft glow far behind.
- **Build:** draw every outline in 2D (gear teeth, bridges), extrude, and give each edge a real chamfer. Fine finishes make it expensive: circular brushing with anisotropic reflection, overlapping polished dots, arc stripes across the bridges. Vary roughness with noise by about 0.1 so nothing is evenly shiny.
- **Light:** big soft rectangles **opposite** the camera, because flat metal shows only what it mirrors. Move one softbox during the film so the light runs across the stripes.
- **Motion:** parts fly in on overlapping paths and seat with weight. The whole object dips under each landing. Screws turn as they go down, and the turn matches the thread. Hold one breath, then the wheel kicks and everything runs.
- **Watch out:** screws like plastic (darken the blue, add a clear coat), rubies like LEDs (less glow), a part blocking the hero mid-film, moving arms smeared on the last frame (end at the turning point of the swing).

## 2. Living Woodblock (three.js)

A Japanese print that starts to move. Full source: `kit/scenes/woodblock`.

- **Look:** washi paper with long fibres, a limited set of inks (three blue steps, vermilion, ochre, grey-pink), dark carved outlines, colour that fades softly toward the horizon.
- **Build:** real 3D shapes, but never shaded in 3D. Draw them into buffers that hold ink amount, shape id and depth. A second pass finds the borders between ids and draws the carved line there, then multiplies the inks onto the paper.
- **The hand:** let outlines wander about one pixel and redraw them every third frame. Give each colour plate a tiny shift, like a print pulled by hand. Let foam or birds break out over the frame's border.
- **Motion:** the wave is a curling profile that rises and leans over time; stripes climb it with the water. Foam fingers hook in a big-small-middle-small rhythm and turn into birds.
- **Watch out:** the first foam was a row of separate claws. It worked when the fingers grew together at the root into one mass.

## 3. Claymation (Blender)

A character somebody seems to have shaped by hand.

- **Look:** matte, slightly waxy clay: roughness about .52, subsurface about .2. Fingerprints (ridged circles around random points), marbled colour, dirt pressed into the seams, slightly lumpy shapes. Real-world props around it: wire, felt, painted card, glass bead eyes.
- **Build:** sculpt with signed distance fields and smooth unions, then make **a new mesh for every pose**. That is how real replacement animation works, and it gives the surface its small "boil" for free.
- **Motion:** poses change on twos, with no motion blur. Every frame is a sharp still. Strong anticipation: quiver, inhale, hold, then the sneeze. The camera may move on ones.
- **Light:** a warm key like a small stage, and a practical light in the scene (a candle, a window) that changes with the story.
- **Watch out:** half-closed eyelids make a character look sly; keep eyes open or fully shut. Too much gloss turns clay into plastic.

## 4. Light Painting (three.js)

A creature drawn only with thin lines of light over dark water. Full source: `kit/scenes/light_painting`.

- **Look:** no surfaces, only threads and points. Warm gold for the hero, cool teal for the world. Black between them.
- **Build:** one primitive for everything: a soft line segment added to the picture in linear light. Lay thousands of them along the body so they follow its form, denser where it curves or has detail. Draw a hidden depth pass of the body first so the far side does not shine through.
- **Energy rule:** a longer or faster line gets thinner light, not more light. Without this everything burns out to white.
- **Motion:** a rig of a few curves (spine, fins, tail). Tips read older angles than the root, which gives water drag. Light drips off the body as falling streaks and the splash is thrown from the real outline with speed, gravity and drag.
- **Watch out:** the first splash was a symmetrical crown. Uneven spacing, one off-centre plume and droplets on real arcs fixed it.

## 5. Tiny World (Blender)

A small diorama on a cut block of land, with one thing travelling through it.

- **Look:** a model on a seamless studio backdrop. Cut earth layers on the side of the block, a resin lake, many tiny houses, trees and lamps. Shallow focus sells the scale.
- **Build:** one square block seen from its corner. Scatter plants and stones as instances with seeded size and turn. Put detail at every scale, down to windows and fence posts.
- **The trick:** the season is a **front that sweeps through space**. Every material and every plant asks "how far has the front passed me?" and changes colour, drops leaves or gathers snow. Add noise to the front so its edge is uneven. Change the backdrop and sun with it.
- **Motion:** the train gives the eye a path. Slowly turn the camera around the block. Smoke puffs, a mill wheel, water that freezes, windows that switch on one by one.
- **Watch out:** physics against the story, such as autumn leaves still lying in winter. Viewers notice.

## 6. Pop-Up Book (Blender)

You open the book and a whole paper place unfolds.

- **Look:** thick printed paper: rough (.82), a little light passing through, long fibres in the bump, a pale cut edge with a worn white line. Gouache printing with visible dry brush. Warm light behind the windows.
- **Build:** draw every sheet as a 2D shape with its own printed art, put them on one texture, and place them on **real fold mechanics**: each layer stands up because the page under it opens. Give paper real thickness.
- **Motion:** drive everything from one number, the angle of the book. Each tier follows through a light spring, so it lags, swings slightly past upright, shivers and stops. Save one late surprise (a ship swinging out past the moon).
- **Light:** the room is dark blue, the paper is warm. The windows switch on after the castle stands.
- **Watch out:** sheets that only scale up look fake. They have to fold.

## 7. Blown Glass (Blender)

Coloured glass that is still hot.

- **Look:** thick clear glass with a coloured core, milky parts, bubbles, gold leaf. Warm plaster and stone behind it, softly out of focus, with coloured light projected on them.
- **Build:** make closed solid shapes with outward normals, so the renderer knows inside from outside. Colour by path length: `tint ^ (distance inside / reference)`. Thin parts are pale, thick parts are deep. Mix in a little diffuse and translucent white for the milky look.
- **Render:** many bounces (about 26) and the Khronos PBR Neutral view, because AgX greys out glass colours. Noisy caustics are off; let shadow rays pass through tinted instead, which paints coloured light on the wall.
- **Motion:** heat is a wave: orange glow runs from the touch point down the stem, soft petals swing open slowly like honey, then the glow cools to the final colours. Thin parts ring, thick parts flow.
- **Watch out:** a flat glass wing mirrored a softbox and the film flashed white for single frames. Give fast glossy parts their own weaker lights.

## 8. Folk Art (Canvas 2D)

A painted pattern that grows, blooms and turns into a bird. Full source: `kit/scenes/folk_art`.

- **Look:** flat, strong colours on a dark ground, in the spirit of painted Slavic and Scandinavian ornament. Everything is a loaded brush mark: a wide belly, a pointed tip, a second colour laid on top, bristle streaks, a small highlight.
- **Build:** write **one brush function** and make every petal, leaf and feather with it. Nearly mirror the picture, but give each side its own timing and small faults. One shader over the canvas adds paper grain, pigment that collects at the edges and a thin lip of thick paint.
- **Motion:** growth goes along curves, and each leaf pops open just after the stem passes it. Feathers read the arm a little in the past. For the payoff, send a wave out from the centre that flips the whole palette.
- **Watch out:** many details of equal size hide the bird. Put one big quiet dark shape behind the hero.

## 9. Living Oil Paint (WebGL2)

A painting whose brush strokes are the animation. Full source: `kit/scenes/oil_paint`.

- **Look:** thick, visible strokes over a toned brown canvas. Two strong colour families that fight, such as burning orange against violet. Low side light that shows the relief of the paint.
- **Build:** each stroke is a ribbon through four points that carries colour **and paint height**. Lay thousands over each other, then light the height map from one side. Bristle noise breaks up the edges and the tail of every stroke. Supersample two times.
- **Direction is everything:** sky strokes ride a swirling flow around the sun, wheat strokes lean with the wind, body strokes follow the muscles.
- **Motion:** strokes belong to their object and move with it. Never repaint random strokes each frame, or the film boils. Draw the animal from real key poses of its gait, in the right order. Slow time down at the top of the jump.
- **Watch out:** the hero can melt into the background. Keep a crisp silhouette mask and a light rim behind it.

## 10. Knitted World (Blender)

One piece of yarn becomes a character, stitch by stitch.

- **Look:** every stitch is real geometry: a loop curve made of three twisted plies, plus loose fibres standing off it. Wool material: roughness .9, sheen about .35, a little translucency (.18), almost no gloss. Low sun from behind so the fuzz lights up.
- **Build:** describe each body part as a grid (around, along). Place every stitch in grid coordinates, so the knitting follows any pose. Change the colour stitch by stitch, like a real pattern. Use hair curves for the plies and fibres.
- **Motion:** a front travels along the part. New loops pop out big and then pull tight, with the live yarn running to the working edge. Then act: shiver, eyes open, shake with overlap from head to body to tail.
- **The world:** everything is wool too, including the snow and the trees. One hard material, glossy bead eyes, gives it life.
- **Watch out:** eyes reflecting a flat sky looked dead. Let the beads mirror a dim room with one bright window.

## Making an eleventh style

Answer these before you build:

1. What **real material or craft** is it? (stained glass, sand, embroidery, neon tubes, chalk)
2. What **mistakes** does a human hand leave in it? Put them in.
3. What is the **one primitive** you repeat thousands of times? (a stitch, a stroke, a thread, a sheet)
4. How does that material **move by itself**? (paper folds, glass flows, yarn pulls tight)
5. What would a viewer wrongly expect? Use that as the turn in the story.
