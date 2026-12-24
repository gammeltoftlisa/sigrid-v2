# Showing a tool at work

How the guide's films show sewing tools doing their job. These rules come from the scenes in the Skiss artifact
("Föremålen i bruk", built by `scenes/scenes.py` from the same drawings as the objects above them). They sit under
DESIGN.md's "Guide films" and the drawing rules for the objects themselves; where they disagree, DESIGN.md wins.

## The picture

- **One camera for every scene**, like a product photo: the table from the front and a little above (`Cam` in
  `scenes/lib.py`; x across, y away, h up; screen = x + .38y, −.55y − h). Cloth lies in the table plane (`tcloth()`;
  older top-down drawings are laid in it whole with `Old`). A vertical plane along x faces you undistorted, so tools that
  stand on the table keep their own drawing upright in it: scissors, clips and pins seen side-on, the iron on its sole,
  the rotary cutter's blade along the ruler, the pen held over the gauge, chalk on its edge. The machine scene uses the
  presser foot's own view (`FootCam`), with the cloth on the needle plate under the foot.
- **Things do what they do in real life.** The lower scissor blade slides under the cloth and lifts it (a tent over the
  blade), the cut opens behind the crossing point; a clip's flat base slides under the edge and the cloth rides over it;
  a pin goes down through both layers, along under, and up again; a turned corner's seam sits on its edge, unseen.
- **Upright tools throw a cast shadow** on the table (`cast()`, filter `tcast`); flat ones keep `lit()`.
- **One light**, from the top left. A tool's shadow is drawn by the scene, never by the tool (`lit()`, filter `tsh`),
  so it stays down and to the right however the tool turns.
- **Tools at one size.** A tool is drawn at about half its object tile, its line weight unchanged. Something too thin
  for the tile's hatching at that size (a hand needle) is drawn the way the interface draws a tool: white, a fine ink
  outline, a faint line along it.
- **Marks**: chalk is a soft broken grey line (`CHALK`); a cut is a fine ink line (`CUT`); thread is a 1.3px ink line
  with round ends (`THREAD`); stitches are short dashes with a gap (`stitch_line()`).

## The movement

- **The tool's working point is where the work happens**: the scissors' pivot moves along the line, the chalk's edge
  lies against the ruler, the pen's tip touches the mark, the blade meets the cloth at the ruler's edge.
- **It heads the way it works** (blades along the cut, a pin straight across the edge, the ripper's point along the
  seam) and **moves along the whole line**, start to end.
- **Real rhythm**: scissors open, slide forward, close, one snip at a time; the machine's cloth feeds only while the
  needle is up; pins go in one after another; the hand needle goes in behind, comes up ahead, and is pulled through.
- **What is under the cloth is hidden, or shows as a bump**: the lower blade ahead of the pivot, the middle of a pin,
  the needle between its holes. A tool travelling inside (a bodkin in a casing, a point turner in a piece) is a soft
  raised shadow; the part still outside is drawn sharp.
- **The result shows where the tool has been**, never ahead of it: the cut opens behind the blades, the chalk line
  behind the chalk, creases are gone behind the iron, stitches end at the ripper.
- **Then the result rests**: the off-cut slides a little away, the corner stands sharp, the pins sit in a row. The
  tool leaves the work, and the film starts again.
- One easing, `cubic-bezier(.45,0,.55,1)`, for tools gliding; linear for steady feeds. Transform only on tools.
- **Reduced motion** shows the result, still: each scene's `--rest` is the moment that's shown.

## Words

Each scene has the action as its name ("Nåla", "Sy på maskin") and one short paragraph saying what happens, in
order, the way you would tell someone at the sewing table.
