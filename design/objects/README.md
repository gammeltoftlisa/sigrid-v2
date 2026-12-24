# Sewing objects (design sketches)

The canvas of objects for the guide's films (`canvas/Skiss.dc.html`, the "Skiss" artifact) and the scripts that draw
its realistic white materials and the marks on cloth (`materials/`). Run `python3 <name>.py` in `materials/` to write
`<name>.svg`; `./shot.sh <name>` renders it with headless Chrome. The drawing rules are in the guide's memory notes.

## The one rule for drawing an object

**Trace the real thing, draw it in our style.** Every object starts from a photo of the real one. Its outline and parts
(proportions, sizes, where each part sits, its angle on the table) are measured from the photo and copied exactly; the
shape is never invented. Only the rendering is Sigrid's: a white object, the ink outline, stroke shading, light from the
top left. Before showing it, our render is checked side by side with the photo.

**No even lines inside an object.** Edges and seams inside the outline are pen strokes (`lens`, class `h`): pointed at both
ends, swelling in the middle, half-width 0.17 to 0.26, clipped to their part. Where the edge turns from the light, two or
three finer strokes follow it, each shorter than the last. Never a uniform `ln` traced along a photo's edges. No white glints
along an edge that lies against another part: it turns into a dashed line.

Cotton, lining, wadding, leather and interfacing are flat swatches rendered thread by thread and fibre by fibre: in `materials/`,
`./all.sh <dir>` renders them (`swatch.mjs`, one recipe per material), then `python3 place.py <dir>` puts them in their tiles.

The thirteen seams are sewn into the same cotton (`stitches.mjs`), all at one scale and all with the one `thread()` in `swatch.mjs`:
change the thread there and it changes in every seam. `node swatch.mjs straight out.webp`, then `python3 place.py <dir> straight`.

Notions that stand up from the table (zip, bias binding, elastic, piping cord, hook and loop tape) are small 3D models with their
yarns, loops and hooks as real relief: `solid.mjs`. `node solid.mjs velcro out.webp`, then `python3 place.py <dir> velcro`.

No numbers on anything that measures (ruler, seam gauge, tape measure): only the marks.

Presser feet at the needle (`feet/`): each foot is modelled in millimetres and traced to ink by `feet.mjs <kind> out.json`;
`place.py <dir> <kinds>` puts them in the canvas. Machine, plate and needle animation are shared, only the foot differs.
