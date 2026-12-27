import catalogue from './films/catalogue.json'

/**
 * The film library: every sewing technique Sigrid can show, one short film each. A film shows a technique on a
 * plain piece of cloth, never a certain garment, so any pattern's step can use it by its id.
 *
 * `films/catalogue.json` is the only place a film's name, text, group and order are written, in the order you sew. The
 * film is `public/films/<id>.mp4` and its still `<id>.webp`,
 * with `<id>-dark` for dark mode. How the films are made: `design/objects/FILMS.md`.
 */
export interface Film {
  /** The name in lower case with hyphens, e.g. "sew-a-dart" */
  id: string
  /** What you do, verb first: "Sew a dart" */
  name: string
  /** What to look at in the film */
  text: string
  group: string
}

export const films: Film[] = catalogue.map(({ id, name, text, group }) => ({ id, name, text, group }))

/**
 * A guide's own films, made for that very pattern: its pieces, its measurements, in its order. They are not part of
 * the library. The id is the pattern's folder in `public/films`, then the film: "toiletry-bag/join-the-outer-pieces".
 */
export const guideFilms: Film[] = [
  { id: 'toiletry-bag/cut-the-outer-pieces', name: 'Cut the outer pieces', text: 'The outer fabric folded in half, one rectangle drawn in the corner and cut through both layers: two pieces, alike.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/cut-the-lining', name: 'Cut the lining', text: 'One rectangle of lining, drawn on the wrong side and cut against the fabric’s own edges.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/cut-the-wadding', name: 'Cut the wadding', text: 'One rectangle of wadding, the same size as the lining.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/cut-the-tabs', name: 'Cut the tabs', text: 'The tab fabric folded in half, one small rectangle drawn and cut through both layers.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/cut-the-binding', name: 'Cut the binding', text: 'One long strip for the binding, drawn along the fabric’s edge and cut in one piece.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/join-the-outer-pieces', name: 'Join the outer pieces', text: 'One piece turned half way round, laid right sides together with the other, pinned and sewn 6 mm from the edge.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/press-the-seam-open', name: 'Press the seam open', text: 'The pieces opened out and turned over, the seam opened and pressed in long, calm strokes.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/cut-the-side-notches', name: 'Cut the side notches', text: 'The four notches measured and drawn on the fabric, then cut out along the lines.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/layer-the-sandwich', name: 'Layer the sandwich', text: 'Lining, wadding and the outer piece laid on top of each other, smoothed from the middle and pinned.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/quilt-the-layers', name: 'Quilt the layers', text: 'Straight lines sewn through all three layers, from the middle and out to each side.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/trim-the-edges', name: 'Trim the edges', text: 'The wadding and lining trimmed level with the outer piece, all the way round and into the notches.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/sew-the-first-side-of-the-zip', name: 'Sew the first side of the zip', text: 'The zip laid right side down along the top edge and sewn close to its teeth.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/sew-the-other-side-of-the-zip', name: 'Sew the other side of the zip', text: 'The piece folded in half, right sides together, and turned over so the zip lies on top. Its free side is pinned and sewn to the edge under it. The piece is a tube.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/turn-the-tube', name: 'Turn the tube', text: 'The tube turned right side out, so the outer fabric and the zip face out.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/fold-the-tabs', name: 'Fold the tabs', text: 'Both long sides folded to the middle and pressed, then folded in half and pressed again. It rests before the iron comes, so the width can be checked.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/sew-the-tabs', name: 'Sew the tabs', text: 'Each tab sewn along its open side, 3 mm in and through all its layers, then folded into a loop.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/attach-the-tabs', name: 'Attach the tabs', text: 'A loop laid over each end of the zip, pointing in, and sewn on through one layer.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/turn-it-wrong-side-out', name: 'Turn it wrong side out', text: 'The tube turned again, so the lining faces out and the loops are inside.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/press-the-binding', name: 'Press the binding', text: 'The long strip folded in half along its length and pressed from end to end.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/bind-the-short-sides', name: 'Bind the short sides', text: 'The strip laid along each short side and cut level with it, both pieces pinned, then sewn on through both sides of the bag.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/stitch-the-binding-by-hand', name: 'Stitch the binding by hand', text: 'The binding folded over the raw edge and sewn down, one stitch at a time.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/box-the-corners', name: 'Box the corners', text: 'All four corners opened and pinned, then laid flat one after another and sewn straight across. The bag stands up.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/bind-the-corners', name: 'Bind the corners', text: 'The rest of the strip cut into four, the ends turned in, one piece pinned along each corner and sewn on in the seam.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/stitch-the-corners-by-hand', name: 'Stitch the corners by hand', text: 'The binding folded round each corner’s raw edges and sewn down, one stitch at a time.', group: 'Toiletry bag' },
  { id: 'toiletry-bag/turn-and-press', name: 'Turn and press', text: 'The bag turned right side out through the zip, closed, and its loops pulled out and pressed down.', group: 'Toiletry bag' },
]

const byId = new Map([...films, ...guideFilms].map((film) => [film.id, film]))

export function getFilm(id: string): Film | undefined {
  return byId.get(id)
}

/** The films of a step, in its order. An id there is no film for is left out */
export function getFilms(ids: string[] = []): Film[] {
  return ids.flatMap((id) => byId.get(id) ?? [])
}

/** The films in their groups, both in the order you sew */
export const filmGroups: { name: string; films: Film[] }[] = [...new Set(films.map((film) => film.group))].map((name) => ({
  name,
  films: films.filter((film) => film.group === name),
}))

/** Each film is drawn twice: on white, and on dark mode's panel colour with its thin ink turned light */
const file = (id: string, dark?: boolean) => `/films/${id}${dark ? '-dark' : ''}`

export const filmSrc = (id: string, dark?: boolean) => `${file(id, dark)}.mp4`
/** How much faster a guide film's fast version is. It's what plays when a step is done in the middle of its film (`design/objects/films/fast.sh`) */
export const FAST = 8
const own = new Set(guideFilms.map((film) => film.id))
/** The library's films have none: they are only stand-ins in a guide */
export const filmFast = (id: string, dark?: boolean) => (own.has(id) ? `${file(id, dark)}-fast.mp4` : undefined)
/** Fetches a film ahead, so the step it belongs to starts at once. Not for someone who saves data or has a slow line. Returns how to stop it */
export function fetchAhead(src: string) {
  const line = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  if (line?.saveData || line?.effectiveType?.includes('2g')) return
  const stop = new AbortController()
  // Read to its end, so the whole film lies in the browser's cache
  fetch(src, { signal: stop.signal, priority: 'low' }).then((r) => r.blob()).catch(() => {})
  return () => stop.abort()
}
/** A moment in a film: 0:08 */
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
export const filmStill = (id: string, dark?: boolean) => `${file(id, dark)}.webp`
