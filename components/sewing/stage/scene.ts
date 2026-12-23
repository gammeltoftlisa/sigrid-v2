/**
 * A step's film, as data. Everything lies on the cutting table, measured in centimetres: x to the right, y towards
 * you, z up off the table. A scene says what lies there and what happens to it over time, and the stage plays it:
 * the cloth (white cotton, as on the login), the paper pattern, the zip, the marks drawn on them (chalk, stitches),
 * the pins, and the one tool in the sewer's hand, which moves along the work.
 *
 * Values change over time through tracks: `[[0, a], [1.5, b]]` is a until 0 s, eased to b by 1.5 s, b after.
 */

export type V2 = [number, number]
export type Track<T> = [number, T][]

export type Material =
  /** The right side of a cotton: white, a weave you can see */
  | 'cotton'
  /** Lining: white with a small dot, so it reads apart from the outer */
  | 'lining'
  /** Wadding: soft, matt and cream, thicker */
  | 'wadding'
  /** The printed pattern: smooth white paper with its lines printed on */
  | 'paper'
  /** Zip tape */
  | 'zip'

export type MarkKind =
  /** Machine stitches: short, even dashes of thread */
  | 'stitch'
  /** Hand stitches: small, a little apart */
  | 'hand'
  /** A chalk line, drawn along a ruler */
  | 'chalk'
  /** A printed line on the pattern paper */
  | 'print'
  /** A printed seam line, dashed */
  | 'print-dashed'
  /** A pressed fold: a faint crease */
  | 'crease'
  /** A zip sewn into the work: the dark tape with its teeth */
  | 'zip'

export interface Mark {
  kind: MarkKind
  /** In the item's own centimetres */
  path: V2[]
  /** It draws itself from start to end (seconds); before start it isn't there */
  start: number
  end: number
}

/** A fold of the item along a line: the side the normal points to lifts and turns over by `angle` (0 flat, 1 right over) */
export interface Fold {
  /** A point on the fold line, in the item's own centimetres */
  at: V2
  /** Points to the side that turns over */
  normal: V2
  angle: Track<number>
}

/** Words on the table: a piece's name, as a small white label */
export interface Label {
  text: string
  /** In the item's own centimetres */
  at: V2
  show: Track<number>
}

export interface Item {
  id: string
  material: Material
  /** What shows from underneath, when it's turned or folded over (the lining of a quilted piece) */
  back?: Material
  /** The outline, in the item's own centimetres */
  shape: V2[]
  /** Cut away from it */
  holes?: V2[][]
  /** Where its origin lies on the table */
  pos: Track<V2>
  /** Turned on the table, in degrees */
  rot?: Track<number>
  /** Lifted off the table, in cm */
  lift?: Track<number>
  /** 0 there, 1 gone; a piece lifted away fades as it goes */
  gone?: Track<number>
  /** Turned over around its middle, along its length: 0 as it lies, 1 the other side up */
  flip?: Track<number>
  folds?: Fold[]
  marks?: Mark[]
  labels?: Label[]
  /** Which lies over which, when they lie flat on each other */
  layer: number
  /** How much it lives: the slow breathing of cloth that isn't held down. 0 for paper and pressed work */
  loose?: number
  /** Puffy, for wadding and the quilted piece */
  thick?: number
}

export type ToolId = 'scissors' | 'machine' | 'zip-foot' | 'iron' | 'pin' | 'hand-needle' | 'chalk' | 'ruler' | 'tape'

/** The tool in the hand: it comes in, moves along the path between start and end, and goes */
export interface ToolUse {
  tool: ToolId
  /** On the table, in cm */
  path: V2[]
  start: number
  end: number
  /** For the ruler: it lies along the path, still */
  still?: boolean
}

/** A pin through the layers: it goes in at `in`, and comes out again at `out` */
export interface Pin {
  at: V2
  /** The way its head points, in degrees */
  angle: number
  in: number
  out?: number
}

/** What the camera looks at: the middle of it and how wide, in cm */
export type View = [number, number, number]

export interface Scene {
  /** Every second of the film; the result then rests for a while before it plays again */
  duration: number
  items: Item[]
  tools?: ToolUse[]
  pins?: Pin[]
  camera: Track<View>
  /** A photo of the finished thing, faded in at the end instead of cloth */
  photo?: { src: string; show: Track<number> }
}

const easeInOut = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)

function mix<T>(a: T, b: T, k: number): T {
  if (typeof a === 'number') return ((a as number) + ((b as number) - (a as number)) * k) as T
  return (a as number[]).map((v, i) => v + ((b as number[])[i] - v) * k) as T
}

/** A track's value at time t, eased between keys */
export function at<T>(track: Track<T> | undefined, t: number, fallback: T): T {
  if (!track || track.length === 0) return fallback
  if (t <= track[0][0]) return track[0][1]
  for (let i = 1; i < track.length; i++) {
    const [t1, v1] = track[i]
    if (t <= t1) {
      const [t0, v0] = track[i - 1]
      return mix(v0, v1, easeInOut((t - t0) / Math.max(t1 - t0, 1e-6)))
    }
  }
  return track[track.length - 1][1]
}

/** How far a mark or tool has come along its path at time t, 0 to 1, evenly (a machine sews at one speed) */
export const progress = (t: number, start: number, end: number) => (t <= start ? 0 : t >= end ? 1 : (t - start) / (end - start))

/** The point a share k of the way along a path, and the way it's heading (radians) */
export function along(path: V2[], k: number): { p: V2; angle: number } {
  if (path.length === 1) return { p: path[0], angle: 0 }
  const lens = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]))
  const total = lens.reduce((a, b) => a + b, 0)
  let d = Math.min(Math.max(k, 0), 1) * total
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const f = lens[i] ? Math.min(d / lens[i], 1) : 0
      const a = path[i], b = path[i + 1]
      return { p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], angle: Math.atan2(b[1] - a[1], b[0] - a[0]) }
    }
    d -= lens[i]
  }
  return { p: path[path.length - 1], angle: 0 }
}

/** The part of a path drawn by share k */
export function partOf(path: V2[], k: number): V2[] {
  if (k >= 1) return path
  if (k <= 0) return []
  const lens = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]))
  const total = lens.reduce((a, b) => a + b, 0)
  let d = k * total
  const out: V2[] = [path[0]]
  for (let i = 0; i < lens.length; i++) {
    if (d >= lens[i]) {
      out.push(path[i + 1])
      d -= lens[i]
    } else {
      const f = lens[i] ? d / lens[i] : 0
      out.push([path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f])
      break
    }
  }
  return out
}

/** A rectangle's outline from its top-left corner */
export const rect = (x: number, y: number, w: number, h: number): V2[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
]

/** The outline closed, for a tool or a mark that goes right round */
export const round = (shape: V2[]): V2[] => [...shape, shape[0]]

/** Where a point of an item lies on the table, folds, flip and lift included: the same as the stage's shader */
export function place(item: Item, local: V2, t: number): [number, number, number] {
  let x = local[0], y = local[1], z = 0
  for (const f of item.folds ?? []) {
    const ang = at(f.angle, t, 0) * Math.PI
    if (ang <= 0) continue
    const [nx, ny] = f.normal
    const s = (x - f.at[0]) * nx + (y - f.at[1]) * ny
    if (s <= 0) continue
    const s2 = s * Math.cos(ang) - z * Math.sin(ang)
    const z2 = s * Math.sin(ang) + z * Math.cos(ang)
    x += (s2 - s) * nx
    y += (s2 - s) * ny
    z = z2 + 0.12 * Math.sin(ang / 2)
  }
  const flip = at(item.flip, t, 0) * Math.PI
  if (flip > 0) {
    const ys = item.shape.map((p) => p[1])
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2
    const d = y - cy
    y = cy + d * Math.cos(flip)
    z = z * Math.cos(flip) + d * Math.sin(flip) * -1 + Math.sin(flip) * 2
  }
  const r = (at(item.rot, t, 0) * Math.PI) / 180
  const [px, py] = at(item.pos, t, [0, 0] as V2)
  const lift = at(item.lift, t, 0)
  return [px + x * Math.cos(r) - y * Math.sin(r), py + x * Math.sin(r) + y * Math.cos(r), z + lift + item.layer * 0.35]
}

/**
 * The outline moved inwards by d cm (outwards when d < 0), for outlines whose sides meet at right angles, as the
 * pattern's do: each corner moves along both its sides' normals.
 */
export function inset(shape: V2[], d: number): V2[] {
  const n = shape.length
  const area = shape.reduce((a, p, i) => a + p[0] * shape[(i + 1) % n][1] - shape[(i + 1) % n][0] * p[1], 0)
  const dir = area > 0 ? 1 : -1
  const normal = (a: V2, b: V2): V2 => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1
    return [(-dy / l) * dir, (dx / l) * dir]
  }
  return shape.map((p, i) => {
    const n1 = normal(shape[(i - 1 + n) % n], p), n2 = normal(p, shape[(i + 1) % n])
    const sx = n1[0] + n2[0], sy = n1[1] + n2[1]
    const dot = n1[0] * n2[0] + n1[1] * n2[1]
    const k = d / (1 + dot)
    return [p[0] + sx * k, p[1] + sy * k]
  })
}
