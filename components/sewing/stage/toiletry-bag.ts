import type { StandardSize } from '@/lib/types'

import { inset, rect, round, type Item, type Mark, type Pin, type Scene, type ToolUse, type Track, type V2, type View } from './scene'

/**
 * The films of Tilda's toiletry bag, one per step, in the size being sewn. Everything is measured from the
 * pattern: the outer pieces, the joined body and its notches, the lining, the binding and the zip.
 *
 * Cutting follows one rule: what comes in pairs is cut through a fold, all at once, so the two pieces are the same;
 * what comes once is cut from a single layer, all at once. Every piece is laid against the fabric's own edges, in a
 * corner, so only the sides inside the fabric are marked and cut: an edge already there is never cut again.
 * Every tool moves along the whole line it works on.
 */

type Dims = { ow: number; oh: number; lw: number; lh: number; bl: number; zip: number; d: number; t: number; b1: number; b2: number }

const DIMS: Partial<Record<StandardSize, Dims>> = {
  S: { ow: 24.1, oh: 16.5, lw: 25.5, lh: 33, bl: 51, zip: 21.6, d: 3.8, t: 6.4, b1: 5.1, b2: 9 },
  M: { ow: 31.8, oh: 21.6, lw: 33, lh: 43.2, bl: 63.5, zip: 29.2, d: 5.1, t: 9, b1: 6.4, b2: 11.4 },
  L: { ow: 47, oh: 31.8, lw: 48.2, lh: 63.5, bl: 89, zip: 44.4, d: 7.6, t: 14, b1: 9, b2: 16.5 },
}

/** Speeds, in cm a second: a calm hand */
const CHALK = 40
const CUT = 32
const SEW = 16
const QUILT = 42
const IRON = 22
const HAND = 7

const len = (path: V2[]) => path.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - path[i][0], p[1] - path[i][1]), 0)
const shift = (path: V2[], dx: number, dy: number): V2[] => path.map(([x, y]) => [x + dx, y + dy])
const show = (from: number, to?: number): Track<number> => (to === undefined ? [[from, 0], [from + 0.4, 1]] : [[from, 0], [from + 0.4, 1], [to, 1], [to + 0.4, 0]])
/** Lifted away and gone: up, aside, fading */
const away = (at: number, dx = 0, dy = -6): { lift: Track<number>; gone: Track<number>; drift: [number, number] } => ({ lift: [[at, 0], [at + 0.9, 4]], gone: [[at + 0.3, 0], [at + 1.1, 1]], drift: [dx, dy] })
const still = (p: V2): Track<V2> => [[0, p]]

/** A tool along a path at a speed, from a time: the use and when it's done */
function go(tool: ToolUse['tool'], path: V2[], start: number, speed: number): ToolUse {
  return { tool, path, start, end: start + len(path) / speed }
}

/**
 * A rectangle laid against the fabric's own edges (a `fw` × `fh` piece of fabric from 0, 0), to save cutting: `line`
 * is only its sides inside the fabric, as one path from an edge to an edge, for the chalk and the scissors; `hole` is
 * what it leaves in the fabric, reaching past the edges it lies on.
 */
function againstEdges(x: number, y: number, w: number, h: number, fw: number, fh: number) {
  const c: V2[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
  // Side i runs from c[i] to c[i + 1]: top, right, bottom, left
  const edge = [y <= 0, x + w >= fw, y + h >= fh, x <= 0]
  const first = edge.findIndex((e, i) => e && !edge[(i + 1) % 4])
  let line: V2[] = round(c)
  if (first >= 0) {
    line = []
    for (let k = 1; k <= 4; k++) {
      const i = (first + k) % 4
      if (edge[i]) break
      if (!line.length) line.push(c[i])
      line.push(c[(i + 1) % 4])
    }
  }
  const e = 1
  const hole = rect(x - (edge[3] ? e : 0), y - (edge[0] ? e : 0), w + (edge[3] ? e : 0) + (edge[1] ? e : 0), h + (edge[0] ? e : 0) + (edge[2] ? e : 0))
  return { piece: c, line, hole }
}

/** Marking a line: the ruler along each straight part in turn, the chalk drawing it. In world cm, for an item at `origin` */
function markLine(path: V2[], origin: V2, start: number) {
  const chalk = go('chalk', shift(path, origin[0], origin[1]), start, CHALK)
  const tools: ToolUse[] = [chalk]
  let t = start
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i]
    const dt = Math.hypot(b[0] - a[0], b[1] - a[1]) / CHALK
    tools.push({ tool: 'ruler', path: shift([a, b], origin[0], origin[1]), start: t, end: t + dt, still: true })
    t += dt
  }
  const mark: Mark = { kind: 'chalk', path, start, end: chalk.end }
  return { tools, mark, end: chalk.end }
}

/** The body after the notches are cut: its outline, from the top left, notches on both sides */
function bodyShape(D: Dims): V2[] {
  const W = D.ow, H = D.b1 * 2 + D.t * 2 + D.b2
  const y1 = D.b1, y2 = D.b1 + D.t, y3 = y2 + D.b2, y4 = y3 + D.t
  return [
    [0, 0], [W, 0], [W, y1], [W - D.d, y1], [W - D.d, y2], [W, y2], [W, y3], [W - D.d, y3], [W - D.d, y4], [W, y4], [W, H],
    [0, H], [0, y4], [D.d, y4], [D.d, y3], [0, y3], [0, y2], [D.d, y2], [D.d, y1], [0, y1],
  ]
}
const bodyH = (D: Dims) => D.b1 * 2 + D.t * 2 + D.b2
/** The four notches, as rectangles of the joined piece */
function notches(D: Dims): V2[][] {
  const W = D.ow, y1 = D.b1, y3 = D.b1 + D.t + D.b2
  return [rect(0, y1, D.d, D.t), rect(W - D.d, y1, D.d, D.t), rect(0, y3, D.d, D.t), rect(W - D.d, y3, D.d, D.t)]
}
/** The bag flattened, the zip along its middle: a full-width band either side of the zip, narrower above and below where the notches open */
function tubeShape(D: Dims): V2[] {
  const w = D.ow / 2, h = bodyH(D) / 4, b = Math.min(D.b1, h - 0.5), n = w - D.d
  return [[-n, -h], [n, -h], [n, -b], [w, -b], [w, b], [n, b], [n, h], [-n, h], [-n, b], [-w, b], [-w, -b], [-n, -b]]
}
const tubeZip = (D: Dims): Mark => ({ kind: 'zip', path: [[-D.zip / 2, 0], [D.zip / 2, 0]], start: -1, end: -0.5 })

/** Machine stitches along a line, sewn by the foot moving along it */
function sew(path: V2[], origin: V2, start: number, tool: ToolUse['tool'] = 'machine', speed = SEW) {
  const use = go(tool, shift(path, origin[0], origin[1]), start, speed)
  const mark: Mark = { kind: tool === 'hand-needle' ? 'hand' : 'stitch', path, start, end: use.end }
  return { use, mark, end: use.end }
}

const view = (x: number, y: number, span: number): View => [x, y, span]

export function toiletryBagScenes(size: StandardSize | null, photo?: string): Record<number, Scene> {
  const D = DIMS[size ?? 'M'] ?? DIMS.M!
  const W = D.ow, H = bodyH(D)
  const scenes: Record<number, Scene> = {}

  // 1 · Cut out paper piece A: the pages taped together, the scissors right round the outline, the rest lifted away
  {
    const m = 3
    const sheet = rect(-m, -m, W + 2 * m, H + 2 * m)
    const outline = bodyShape(D)
    const seam = inset(outline, 0.6)
    const printed: Mark[] = [
      { kind: 'print', path: round(outline), start: -1, end: -0.5 },
      { kind: 'print-dashed', path: round(seam), start: -1, end: -0.5 },
      // The grain arrow, and where the pages meet
      { kind: 'print', path: [[W / 2, H * 0.3], [W / 2, H * 0.7]], start: -1, end: -0.5 },
      { kind: 'crease', path: [[-m, H / 2], [W + m, H / 2]], start: -1, end: -0.5 },
      { kind: 'crease', path: [[W / 2 + 6, -m], [W / 2 + 6, H + m]], start: -1, end: -0.5 },
    ]
    const o: V2 = [-W / 2, -H / 2]
    const cut = go('scissors', shift(round(outline), o[0], o[1]), 1, CUT)
    const off = away(cut.end + 0.3, 0, -8)
    scenes[1] = {
      duration: cut.end + 2,
      items: [
        { id: 'sheet', material: 'paper', shape: sheet, holes: [outline], marks: printed, pos: [[off.lift[0][0], o], [off.lift[1][0], [o[0] + off.drift[0], o[1] + off.drift[1]]]], lift: off.lift, gone: off.gone, layer: 0, loose: 0.15 },
        { id: 'a', material: 'paper', shape: outline, marks: printed, pos: still(o), layer: 0, loose: 0.1, labels: [{ text: 'A', at: [W / 2 + 3, H / 2 - 4], show: show(cut.end + 0.8) }] },
      ],
      tools: [cut],
      camera: [[0, view(0, 0, H + 14)], [cut.end, view(0, 0, H + 14)], [cut.end + 1.5, view(0, 0, H + 8)]],
    }
  }

  // 2 · Cut what comes in pairs: the outer fabric and the tab fabric, each folded in half, marked once, cut through both
  {
    const ofW = W + 4, ofH = (D.oh + 3) * 2
    const tfW = 10, tfH = (7.6 + 2.5) * 2
    const oPos: V2 = [0, 0], tPos: V2 = [ofW + 6, ofH / 2 - tfH / 2]
    const oFold = ofH / 2, tFold = tfH / 2
    // In the corner of the folded fabric, against its edges, through both layers: below the fold, and its mirror above
    const mirror = (fold: number) => (path: V2[]) => path.map(([x, y]) => [x, 2 * fold - y] as V2)
    const mo = mirror(oFold), mt = mirror(tFold)
    const o = againstEdges(0, ofH - D.oh, D.ow, D.oh, ofW, ofH)
    const t = againstEdges(0, tfH - 7.6, 6.4, 7.6, tfW, tfH)
    const oRect = o.piece, oMirror = mo(oRect)
    const tRect = t.piece, tMirror = mt(tRect)
    const foldO = { at: [0, oFold] as V2, normal: [0, -1] as V2, angle: [[0.6, 0], [2, 1]] as Track<number> }
    const foldT = { at: [0, tFold] as V2, normal: [0, -1] as V2, angle: [[1, 0], [2.4, 1]] as Track<number> }
    const mO = markLine(o.line, oPos, 2.8)
    const mT = markLine(t.line, tPos, mO.end + 0.4)
    const cutO = go('scissors', shift(o.line, oPos[0], oPos[1]), mT.end + 0.5, CUT)
    const cutT = go('scissors', shift(t.line, tPos[0], tPos[1]), cutO.end + 0.4, CUT)
    const gone = cutT.end + 0.4
    const offO = away(gone, 0, -12), offT = away(gone + 0.2, 0, -12)
    const apart = gone + 1.4
    const sep = D.ow + 3
    const lbl = (text: string, p: V2, from: number, to?: number) => [{ text, at: p, show: show(from, to) }]
    scenes[2] = {
      duration: apart + 1.6,
      items: [
        { id: 'outer-rest', material: 'cotton', shape: rect(0, 0, ofW, ofH), holes: [o.hole, mo(o.hole)], folds: [foldO], marks: [mO.mark, { ...mO.mark, path: mo(o.line) }], pos: [[gone, oPos], [gone + 1.1, [oPos[0], oPos[1] - 12]]], lift: offO.lift, gone: offO.gone, layer: 0, labels: lbl('Outer fabric', [ofW / 2, ofH * 0.82], 0, 0.5) },
        { id: 'outer-1', material: 'cotton', shape: oRect, marks: [mO.mark], pos: [[apart, oPos], [apart + 1.2, [oPos[0] - sep / 2, oPos[1]]]], layer: 0, labels: lbl('Outer 1', [D.ow / 2, ofH - D.oh / 2], apart + 0.8) },
        { id: 'outer-2', material: 'cotton', shape: oMirror, folds: [foldO], marks: [{ ...mO.mark, path: mo(o.line) }], pos: [[apart, oPos], [apart + 1.2, [oPos[0] + sep / 2, oPos[1]]]], lift: [[apart, 0], [apart + 0.5, 1.5], [apart + 1.2, 0]], layer: 1, labels: lbl('Outer 2', [D.ow / 2, D.oh / 2], apart + 0.8) },
        { id: 'tab-rest', material: 'cotton', shape: rect(0, 0, tfW, tfH), holes: [t.hole, mt(t.hole)], folds: [foldT], marks: [mT.mark, { ...mT.mark, path: mt(t.line) }], pos: [[gone + 0.2, tPos], [gone + 1.3, [tPos[0], tPos[1] - 12]]], lift: offT.lift, gone: offT.gone, layer: 0, labels: lbl('Tab fabric', [tfW / 2, tfH * 0.85], 0, 0.5) },
        { id: 'tab-1', material: 'cotton', shape: tRect, marks: [mT.mark], pos: [[apart, tPos], [apart + 1.2, [tPos[0] + sep / 2 - 3, tPos[1]]]], layer: 0, labels: lbl('Tab 1', [3.2, tfH - 3.8], apart + 0.8) },
        { id: 'tab-2', material: 'cotton', shape: tMirror, folds: [foldT], marks: [{ ...mT.mark, path: mt(t.line) }], pos: [[apart, tPos], [apart + 1.2, [tPos[0] + sep / 2 + 6, tPos[1]]]], lift: [[apart, 0], [apart + 0.5, 1.5], [apart + 1.2, 0]], layer: 1, labels: lbl('Tab 2', [3.2, 3.8], apart + 0.8) },
      ],
      tools: [...mO.tools, ...mT.tools, cutO, cutT],
      camera: [
        [0, view((ofW + 6 + tfW) / 2, ofH / 2, ofW + tfW + 14)],
        [2.6, view((ofW + 6 + tfW) / 2, ofH * 0.72, ofW + tfW + 8)],
        [apart, view((ofW + 6 + tfW) / 2, ofH * 0.72, ofW + tfW + 8)],
        [apart + 1.2, view((ofW + 6 + tfW) / 2, ofH * 0.72, ofW + tfW + sep + 6)],
      ],
    }
  }

  // 3 · Cut what comes once: lining, wadding and the binding strip, each from a single layer
  {
    const lPos: V2 = [0, 0], wPos: V2 = [D.lw + 7, 0], bPos: V2 = [0, D.lh + 8]
    // Each in the fabric's corner, against two of its edges
    const l = againstEdges(0, 0, D.lw, D.lh, D.lw + 4, D.lh + 4)
    const w = againstEdges(0, 0, D.lw, D.lh, D.lw + 4, D.lh + 4)
    const bd = againstEdges(0, 0, D.bl, 5.7, D.bl + 4, 9)
    const lr = l.piece, wr = w.piece, br = bd.piece
    const mL = markLine(l.line, lPos, 0.8)
    const mW = markLine(w.line, wPos, mL.end + 0.3)
    const mB = markLine(bd.line, bPos, mW.end + 0.3)
    const cL = go('scissors', shift(l.line, lPos[0], lPos[1]), mB.end + 0.5, CUT * 1.4)
    const cW = go('scissors', shift(w.line, wPos[0], wPos[1]), cL.end + 0.3, CUT * 1.4)
    const cB = go('scissors', shift(bd.line, bPos[0], bPos[1]), cW.end + 0.3, CUT * 1.4)
    const g = cB.end + 0.3
    const rest = (id: string, mat: Item['material'], w: number, h: number, hole: V2[], m: Mark, p: V2, at: number): Item => {
      const a = away(at, 0, -10)
      return { id, material: mat, shape: rect(0, 0, w, h), holes: [hole], marks: [m], pos: [[at, p], [at + 1.1, [p[0], p[1] - 10]]], lift: a.lift, gone: a.gone, layer: 0, thick: mat === 'wadding' ? 1 : 0 }
    }
    const totalW = D.lw * 2 + 11, totalH = D.lh + 8 + 9
    const b = Math.max(totalW, D.bl + 4)
    scenes[3] = {
      duration: g + 2.4,
      items: [
        rest('lining-rest', 'lining', D.lw + 4, D.lh + 4, l.hole, mL.mark, lPos, g),
        { id: 'lining', material: 'lining', shape: lr, marks: [mL.mark], pos: still(lPos), layer: 0, labels: [{ text: 'Lining', at: [D.lw / 2, D.lh / 2], show: show(0) }] },
        rest('wadding-rest', 'wadding', D.lw + 4, D.lh + 4, w.hole, mW.mark, wPos, g + 0.15),
        { id: 'wadding', material: 'wadding', shape: wr, marks: [mW.mark], pos: still(wPos), layer: 0, thick: 1, labels: [{ text: 'Wadding', at: [D.lw / 2, D.lh / 2], show: show(0) }] },
        rest('binding-rest', 'cotton', D.bl + 4, 9, bd.hole, mB.mark, bPos, g + 0.3),
        { id: 'binding', material: 'cotton', shape: br, marks: [mB.mark], pos: still(bPos), layer: 0, labels: [{ text: 'Binding', at: [D.bl / 2, 2.85], show: show(0) }] },
      ],
      tools: [...mL.tools, ...mW.tools, ...mB.tools, cL, cW, cB],
      camera: [[0, view(b / 2, totalH / 2, b + 10)]],
    }
  }

  // 4 · Join the outer pieces: the second turns round, lies face down on the first, and the machine sews the edge
  {
    const half: V2[] = rect(-W / 2, -D.oh / 2, W, D.oh)
    const p1: V2 = [0, D.oh / 2], p2: V2 = [0, -D.oh / 2 - 6]
    const stitch = sew([[-W / 2, -D.oh / 2 + 0.6], [W / 2, -D.oh / 2 + 0.6]], p1, 4.6)
    scenes[4] = {
      duration: stitch.end + 1,
      items: [
        { id: 'outer-1', material: 'cotton', shape: half, pos: still(p1), layer: 0, marks: [stitch.mark], labels: [{ text: 'Outer 1', at: [0, 2], show: show(0, 3.4) }] },
        {
          id: 'outer-2', material: 'cotton', shape: half, pos: [[1.6, p2], [2.4, [0, -D.oh / 2]]], rot: [[0.3, 0], [1.6, 180]], lift: [[0.3, 0], [0.9, 2], [1.6, 0]],
          // Face down onto the first: it turns over its lower edge, which lies along the first's top edge
          folds: [{ at: [0, -D.oh / 2], normal: [0, 1], angle: [[2.6, 0], [3.8, 1]] }],
          layer: 1, labels: [{ text: 'Outer 2', at: [0, 2], show: show(0, 2.2) }],
        },
      ],
      tools: [stitch.use],
      camera: [[0, view(0, -3, 2 * D.oh + 14)], [3.8, view(0, 2, Math.max(W, D.oh) + 10)]],
    }
  }

  // 5 · Press the seam open: the pieces open out, and the iron goes along the seam
  {
    const half: V2[] = rect(-W / 2, -D.oh / 2, W, D.oh)
    const seamY = 0
    const p1: V2 = [0, D.oh / 2], p2: V2 = [0, -D.oh / 2]
    const ironing = go('iron', [[-W / 2 - 2, seamY], [W / 2 + 2, seamY]], 2.2, IRON)
    const back = go('iron', [[W / 2 + 2, seamY], [-W / 2 - 2, seamY]], ironing.end, IRON)
    scenes[5] = {
      duration: back.end + 1,
      items: [
        { id: 'outer-1', material: 'cotton', shape: half, pos: still(p1), layer: 0, marks: [{ kind: 'stitch', path: [[-W / 2, -D.oh / 2 + 0.6], [W / 2, -D.oh / 2 + 0.6]], start: -1, end: -0.5 }, { kind: 'crease', path: [[-W / 2, -D.oh / 2], [W / 2, -D.oh / 2]], start: ironing.start, end: ironing.end }], loose: 0.4 },
        { id: 'outer-2', material: 'cotton', shape: half, pos: still(p2), rot: [[0, 180]], folds: [{ at: [0, D.oh / 2], normal: [0, 1], angle: [[0.4, 1], [1.8, 0]] }], layer: 1, loose: 0.4 },
      ],
      tools: [ironing, back],
      camera: [[0, view(0, 2, Math.max(W, D.oh) + 10)], [1.8, view(0, 0, 2 * D.oh + 8)]],
    }
  }

  // 6 · Cut the side notches: piece A lies on the joined fabric, the scissors cut each notch, the paper lifts off
  {
    const o: V2 = [-W / 2, -H / 2]
    const ns = notches(D)
    const seam: Mark = { kind: 'crease', path: [[0, H / 2], [W, H / 2]], start: -1, end: -0.5 }
    const tools: ToolUse[] = []
    let t = 1.6
    const pieces: Item[] = ns.map((n, i) => {
      // Along the three sides of the notch that lie inside the fabric
      const path: V2[] = i % 2 === 0 ? [n[0], n[1], n[2], n[3]] : [n[1], n[0], n[3], n[2]]
      const use = go('scissors', shift(path, o[0], o[1]), t, CUT * 0.8)
      tools.push(use)
      t = use.end + 0.35
      const a = away(use.end + 0.1, i % 2 === 0 ? -6 : 6, 0)
      return { id: `notch-${i}`, material: 'cotton', shape: n, pos: [[use.end + 0.1, o], [use.end + 1.2, [o[0] + a.drift[0], o[1]]]], lift: a.lift, gone: a.gone, layer: 0, loose: 0.3 } as Item
    })
    const off = t + 0.4
    scenes[6] = {
      duration: off + 2,
      items: [
        { id: 'joined', material: 'cotton', shape: bodyShape(D), marks: [seam], pos: still(o), layer: 0, loose: 0.3 },
        ...pieces,
        { id: 'a', material: 'paper', shape: bodyShape(D), marks: [{ kind: 'print', path: round(bodyShape(D)), start: -1, end: -0.5 }], pos: [[off, o], [off + 1, [o[0] + W + 6, o[1]]]], lift: [[0, 6], [1, 0], [off, 0], [off + 0.6, 3]], gone: [[0, 1], [0.6, 0], [off + 0.4, 0], [off + 1.1, 1]], layer: 2, loose: 0, labels: [{ text: 'A', at: [W / 2, H / 2 - 3], show: show(1, off) }] },
      ],
      tools,
      camera: [[0, view(0, 0, H + 12)]],
    }
  }

  // 7 · Layer the quilt sandwich: lining, wadding, outer, each laid in from above; then pins through all three
  {
    const lo: V2 = [-D.lw / 2, -D.lh / 2], bo: V2 = [-W / 2, -H / 2]
    const drop = (at: number): { lift: Track<number>; gone: Track<number> } => ({ lift: [[at, 7], [at + 1, 0]], gone: [[at, 1], [at + 0.5, 0]] })
    const pins: Pin[] = []
    let t = 3.6
    for (let y = 4; y < H - 2; y += 10)
      for (let x = 5; x < W - 3; x += 10) {
        pins.push({ at: [bo[0] + x, bo[1] + y], angle: -60, in: t })
        t += 0.22
      }
    scenes[7] = {
      duration: t + 1.2,
      items: [
        { id: 'lining', material: 'lining', shape: rect(0, 0, D.lw, D.lh), pos: still(lo), ...drop(0.2), layer: 0, labels: [{ text: 'Lining', at: [D.lw / 2, D.lh - 2.5], show: show(0.4, 1.4) }] },
        { id: 'wadding', material: 'wadding', shape: rect(0, 0, D.lw, D.lh), pos: still(lo), ...drop(1.2), layer: 1, thick: 1, labels: [{ text: 'Wadding', at: [D.lw / 2, D.lh - 2.5], show: show(1.4, 2.4) }] },
        { id: 'outer', material: 'cotton', shape: bodyShape(D), marks: [{ kind: 'crease', path: [[0, H / 2], [W, H / 2]], start: -1, end: -0.5 }], pos: still(bo), ...drop(2.2), layer: 2, loose: 0.3, labels: [{ text: 'Outer', at: [W / 2, H / 2 + 3], show: show(2.4, 3.4) }] },
      ],
      pins,
      camera: [[0, view(0, 0, D.lh + 10)]],
    }
  }

  // 8 · Quilt: the machine sews straight lines 3 cm apart through all three layers, from the middle out
  {
    const lo: V2 = [-D.lw / 2, -D.lh / 2], bo: V2 = [-W / 2, -H / 2]
    const xs: number[] = []
    for (let k = 0; W / 2 + k * 3 < W - 1; k++) {
      xs.push(W / 2 + k * 3)
      if (k > 0) xs.push(W / 2 - k * 3)
    }
    const order = [...xs.filter((x) => x >= W / 2).sort((a, b) => a - b), ...xs.filter((x) => x < W / 2).sort((a, b) => b - a)]
    const marks: Mark[] = []
    const path: V2[] = []
    let t = 0.8
    order.forEach((x, i) => {
      const down = i % 2 === 0
      const a: V2 = [x, down ? 0.3 : H - 0.3], b: V2 = [x, down ? H - 0.3 : 0.3]
      if (path.length) t += Math.hypot(a[0] - path[path.length - 1][0], a[1] - path[path.length - 1][1]) / QUILT
      path.push(a, b)
      const dt = (H - 0.6) / QUILT
      marks.push({ kind: 'stitch', path: [a, b], start: t, end: t + dt })
      t += dt
    })
    const use: ToolUse = { tool: 'machine', path: shift(path, bo[0], bo[1]), start: 0.8, end: t }
    const pins: Pin[] = []
    for (let y = 4; y < H - 2; y += 10)
      for (let x = 5; x < W - 3; x += 10) {
        const line = marks.find((m) => Math.abs(m.path[0][0] - x) < 1.6)
        pins.push({ at: [bo[0] + x, bo[1] + y], angle: -60, in: -1, out: line ? line.start - 0.2 : t })
      }
    scenes[8] = {
      duration: t + 1,
      items: [
        { id: 'lining', material: 'lining', shape: rect(0, 0, D.lw, D.lh), pos: still(lo), layer: 0, loose: 0.3 },
        { id: 'wadding', material: 'wadding', shape: rect(0, 0, D.lw, D.lh), pos: still(lo), layer: 1, thick: 1, loose: 0.3 },
        { id: 'outer', material: 'cotton', shape: bodyShape(D), marks: [{ kind: 'crease', path: [[0, H / 2], [W, H / 2]], start: -1, end: -0.5 }, ...marks], pos: still(bo), layer: 2, loose: 0.2, thick: 0.6 },
      ],
      pins,
      tools: [use],
      camera: [[0, view(0, 0, D.lh + 10)]],
    }
  }

  const quilted = (): Mark[] => {
    const out: Mark[] = [{ kind: 'crease', path: [[0, H / 2], [W, H / 2]], start: -1, end: -0.5 }]
    for (let k = 0; W / 2 + k * 3 < W - 1; k++)
      for (const x of k ? [W / 2 + k * 3, W / 2 - k * 3] : [W / 2]) out.push({ kind: 'stitch', path: [[x, 0.3], [x, H - 0.3]], start: -1, end: -0.5 })
    return out
  }

  // 9 · Trim the edges: the scissors go right round the outer piece, and the lining and wadding beyond it come away
  {
    const lo: V2 = [-D.lw / 2, -D.lh / 2], bo: V2 = [-W / 2, -H / 2]
    const outline = bodyShape(D)
    const inLining = shift(outline, bo[0] - lo[0], bo[1] - lo[1])
    const cut = go('scissors', shift(round(outline), bo[0], bo[1]), 0.8, CUT)
    const a = away(cut.end + 0.3, 0, -10)
    const frame = (id: string, material: Item['material'], layer: number, extra: number): Item => ({
      id, material, shape: rect(0, 0, D.lw, D.lh), holes: [inLining], pos: [[cut.end + 0.3 + extra, lo], [cut.end + 1.4 + extra, [lo[0], lo[1] - 10]]], lift: a.lift.map(([t, v]) => [t + extra, v]) as Track<number>, gone: a.gone.map(([t, v]) => [t + extra, v]) as Track<number>, layer, thick: material === 'wadding' ? 1 : 0, loose: 0.3,
    })
    scenes[9] = {
      duration: cut.end + 2.6,
      items: [frame('lining-rest', 'lining', 0, 0.2), frame('wadding-rest', 'wadding', 1, 0), { id: 'body', material: 'cotton', back: 'lining', shape: outline, marks: quilted(), pos: still(bo), layer: 2, thick: 0.6, loose: 0.15 }],
      tools: [cut],
      camera: [[0, view(0, 0, D.lh + 10)], [cut.end + 1, view(0, 0, H + 8)]],
    }
  }

  // 10 · The first side of the zip: the zip lies face down along the top edge, and the zip foot sews it on
  {
    const bo: V2 = [-W / 2, -H / 2]
    const zo: V2 = [-D.zip / 2, -H / 2 - 1.4]
    const stitch = sew([[0, 2], [D.zip, 2]], zo, 2.2, 'zip-foot')
    scenes[10] = {
      duration: stitch.end + 1,
      items: [
        { id: 'body', material: 'cotton', back: 'lining', shape: bodyShape(D), marks: quilted(), pos: still(bo), layer: 0, thick: 0.6, loose: 0.15 },
        { id: 'zip', material: 'zip', shape: rect(0, 0, D.zip, 2.6), marks: [stitch.mark], pos: still(zo), lift: [[0.3, 5], [1.4, 0]], gone: [[0.3, 1], [0.8, 0]], layer: 1, loose: 0, labels: [{ text: 'Zip, face down', at: [D.zip / 2, -1.6], show: show(0.6, 2.2) }] },
      ],
      tools: [stitch.use],
      camera: [[0, view(0, 0, H + 8)], [1.6, view(0, -H / 2 + 2, W + 6)]],
    }
  }

  // 11 · The second side: the piece folds in half so its bottom edge meets the zip, and that side is sewn on too
  {
    const bo: V2 = [-W / 2, -H / 2]
    const zo: V2 = [-D.zip / 2, -H / 2 - 1.4]
    const fold = { at: [0, H / 2] as V2, normal: [0, 1] as V2, angle: [[0.6, 0], [2.2, 1]] as Track<number> }
    const stitch = sew([[1, H - 0.6], [W - 1, H - 0.6]], bo, 2.8, 'zip-foot')
    scenes[11] = {
      duration: stitch.end + 1.2,
      items: [
        { id: 'body', material: 'cotton', back: 'lining', shape: bodyShape(D), marks: [...quilted(), stitch.mark], folds: [fold], pos: still(bo), layer: 0, thick: 0.6, loose: 0.2 },
        { id: 'zip', material: 'zip', shape: rect(0, 0, D.zip, 2.6), marks: [{ kind: 'stitch', path: [[0, 2], [D.zip, 2]], start: -1, end: -0.5 }], pos: still(zo), layer: 1, loose: 0 },
      ],
      tools: [{ ...stitch.use, path: [[-W / 2 + 1, -H / 2 + 0.6], [W / 2 - 1, -H / 2 + 0.6]] }],
      camera: [[0, view(0, 0, H + 8)], [2.2, view(0, -H / 4, W + 8)]],
    }
  }

  const tube = (material: Item['material'], back: Item['material'], extra: Partial<Item> = {}): Item => ({
    id: 'bag', material, back, shape: tubeShape(D), marks: [tubeZip(D)], pos: still([0, 0]), layer: 0, thick: 0.8, loose: 0.15, ...extra,
  })
  const tubeView = view(0, 0, W + 12)

  // 12 · Turn it right side out: the bag turns over through the zip, the outer fabric out
  scenes[12] = {
    duration: 3.6,
    items: [tube('lining', 'cotton', { flip: [[0.8, 0], [2.6, 1]], labels: [{ text: 'Outer side out', at: [0, D.b1 + 1.5], show: show(2.8) }] })],
    camera: [[0, tubeView]],
  }

  // 13 · Fold the tabs: both long sides to the middle, pressed, then in half; two tabs side by side
  {
    const tw = 6.4, tl = 7.6
    const tabFolds = (delay: number) => [
      { at: [1.6, 0] as V2, normal: [-1, 0] as V2, angle: [[0.6 + delay, 0], [1.6 + delay, 1]] as Track<number> },
      { at: [4.8, 0] as V2, normal: [1, 0] as V2, angle: [[2 + delay, 0], [3 + delay, 1]] as Track<number> },
      { at: [3.2, 0] as V2, normal: [1, 0] as V2, angle: [[4.6 + delay, 0], [5.8 + delay, 1]] as Track<number> },
    ]
    const p1: V2 = [-tw - 2, -tl / 2], p2: V2 = [2, -tl / 2]
    const press1 = go('iron', [[-tw, -tl / 2 - 3], [-tw, tl / 2 + 3]], 3.4, IRON * 0.6)
    const press2 = go('iron', [[4.8, -tl / 2 - 3], [4.8, tl / 2 + 3]], 6.6, IRON * 0.6)
    scenes[13] = {
      duration: press2.end + 1,
      items: [
        { id: 'tab-1', material: 'cotton', shape: rect(0, 0, tw, tl), folds: tabFolds(0), marks: [{ kind: 'crease', path: [[1.6, 0], [1.6, tl]], start: 3.4, end: 3.6 }], pos: still(p1), layer: 0, loose: 0.2, labels: [{ text: 'Tab 1', at: [3.2, tl + 1.6], show: show(0, 0.6) }] },
        { id: 'tab-2', material: 'cotton', shape: rect(0, 0, tw, tl), folds: tabFolds(0.3), pos: still(p2), layer: 0, loose: 0.2, labels: [{ text: 'Tab 2', at: [3.2, tl + 1.6], show: show(0, 0.6) }] },
      ],
      tools: [press1, press2],
      camera: [[0, view(0, 0, 17)]],
    }
  }

  // 14 · Sew the tabs: along each open side, then each folds in half into a loop
  {
    const tw = 6.4, tl = 7.6
    const done: Track<number> = [[0, 1]]
    const folds = (loopAt: number) => [
      { at: [1.6, 0] as V2, normal: [-1, 0] as V2, angle: done },
      { at: [4.8, 0] as V2, normal: [1, 0] as V2, angle: done },
      { at: [3.2, 0] as V2, normal: [1, 0] as V2, angle: done },
      { at: [0, tl / 2] as V2, normal: [0, -1] as V2, angle: [[loopAt, 0], [loopAt + 1.2, 1]] as Track<number> },
    ]
    const p1: V2 = [-tw - 2, -tl / 2], p2: V2 = [2, -tl / 2]
    const s1 = sew([[4.6, 0.2], [4.6, tl - 0.2]], p1, 0.8, 'machine', SEW * 0.5)
    const s2 = sew([[4.6, 0.2], [4.6, tl - 0.2]], p2, s1.end + 0.5, 'machine', SEW * 0.5)
    // The stitches as they show on top, beside the folded edges
    const onTop = (u: ToolUse, o: V2): ToolUse => ({ ...u, path: [[o[0] + 1.8, o[1] + 0.2], [o[0] + 1.8, o[1] + tl - 0.2]] })
    const loop = s2.end + 0.6
    scenes[14] = {
      duration: loop + 2.6,
      items: [
        { id: 'tab-1', material: 'cotton', shape: rect(0, 0, tw, tl), folds: folds(loop), marks: [s1.mark], pos: still(p1), layer: 0, loose: 0.1 },
        { id: 'tab-2', material: 'cotton', shape: rect(0, 0, tw, tl), folds: folds(loop + 0.3), marks: [s2.mark], pos: still(p2), layer: 0, loose: 0.1 },
      ],
      tools: [onTop(s1.use, p1), onTop(s2.use, p2)],
      camera: [[0, view(0, 0, 15)]],
    }
  }

  const loopTab = (id: string, pos: Track<V2>, rot: number, extra: Partial<Item> = {}): Item => ({
    id, material: 'cotton', shape: rect(-3.2, -3.8, 6.4, 7.6), pos, rot: [[0, rot]],
    folds: [
      { at: [-1.6, 0], normal: [-1, 0], angle: [[0, 1]] },
      { at: [1.6, 0], normal: [1, 0], angle: [[0, 1]] },
      { at: [0, 0], normal: [1, 0], angle: [[0, 1]] },
      { at: [0, 0], normal: [0, -1], angle: [[0, 1]] },
    ],
    layer: 2, loose: 0, ...extra,
  })

  // 15 · Attach the tabs: one at each end of the zip, the loop pointing in, sewn along its raw ends
  {
    const w = W / 2
    const left: V2 = [-w + 2.4, -0.8], right: V2 = [w - 2.4, 0.8]
    const s1 = sew([[-w + 0.6, -1.6], [-w + 0.6, 1.6]], [0, 0], 2.6, 'machine', SEW * 0.4)
    const s2 = sew([[w - 0.6, -1.6], [w - 0.6, 1.6]], [0, 0], s1.end + 0.6, 'machine', SEW * 0.4)
    scenes[15] = {
      duration: s2.end + 1,
      items: [
        tube('cotton', 'lining', { marks: [tubeZip(D), s1.mark, s2.mark] }),
        loopTab('tab-1', [[0.4, [left[0] - 5, left[1]]], [1.6, left]], -90, { lift: [[0.4, 4], [1.6, 0]], gone: [[0.4, 1], [0.8, 0]] }),
        loopTab('tab-2', [[0.8, [right[0] + 5, right[1]]], [2, right]], 90, { lift: [[0.8, 4], [2, 0]], gone: [[0.8, 1], [1.2, 0]] }),
      ],
      tools: [s1.use, s2.use],
      camera: [[0, tubeView]],
    }
  }

  // 16 · Turn it wrong side out: the bag turns over again, the lining out; the tabs go inside
  scenes[16] = {
    duration: 3.6,
    items: [
      tube('cotton', 'lining', { flip: [[0.8, 0], [2.6, 1]], marks: [tubeZip(D), { kind: 'stitch', path: [[-W / 2 + 0.6, -1.6], [-W / 2 + 0.6, 1.6]], start: -1, end: -0.5 }, { kind: 'stitch', path: [[W / 2 - 0.6, -1.6], [W / 2 - 0.6, 1.6]], start: -1, end: -0.5 }], labels: [{ text: 'Lining side out', at: [0, D.b1 + 1.5], show: show(2.8) }] }),
      loopTab('tab-1', still([-W / 2 + 2.4, -0.8]), -90, { gone: [[0.8, 0], [1.5, 1]] }),
      loopTab('tab-2', still([W / 2 - 2.4, 0.8]), 90, { gone: [[0.8, 0], [1.5, 1]] }),
    ],
    camera: [[0, tubeView]],
  }

  // 17 · Press the binding: folded in half along its length, wrong sides together, and pressed
  {
    const bo: V2 = [-D.bl / 2, -2.85]
    const press = go('iron', [[-D.bl / 2 - 3, -1.2], [D.bl / 2 + 3, -1.2]], 2, IRON * 1.4)
    scenes[17] = {
      duration: press.end + 1,
      items: [{ id: 'binding', material: 'cotton', shape: rect(0, 0, D.bl, 5.7), folds: [{ at: [0, 2.85], normal: [0, -1], angle: [[0.4, 0], [1.8, 1]] }], marks: [{ kind: 'crease', path: [[0, 2.85], [D.bl, 2.85]], start: press.start, end: press.end }], pos: still(bo), layer: 0, loose: 0.4 }],
      tools: [press],
      camera: [[0, view(0, 0, D.bl + 8)]],
    }
  }

  const sideBinding = (id: string, x: number, extra: Partial<Item> = {}): Item => ({
    id, material: 'cotton', shape: rect(0, -D.b1, 2.9, D.b1 * 2), pos: still([x, 0]), layer: 1, loose: 0, thick: 0.3, ...extra,
  })
  const wrongOut = (extra: Partial<Item> = {}) => tube('lining', 'cotton', extra)

  // 18 · Bind the short sides: a piece of binding along each end, raw edges together, sewn on
  {
    const w = W / 2
    const s1 = sew([[0.6, -D.b1], [0.6, D.b1]], [-w, 0], 2.2)
    const s2 = sew([[2.3, -D.b1], [2.3, D.b1]], [w - 2.9, 0], s1.end + 0.6)
    scenes[18] = {
      duration: s2.end + 1,
      items: [
        wrongOut(),
        sideBinding('binding-1', -w, { marks: [s1.mark], lift: [[0.3, 4], [1.2, 0]], gone: [[0.3, 1], [0.7, 0]] }),
        sideBinding('binding-2', w - 2.9, { marks: [s2.mark], lift: [[0.7, 4], [1.6, 0]], gone: [[0.7, 1], [1.1, 0]] }),
      ],
      tools: [s1.use, s2.use],
      camera: [[0, tubeView]],
    }
  }

  // 19 · Stitch the binding by hand: folded over the raw edge, sewn down with small stitches
  {
    const w = W / 2
    const fold = (at: number) => ({ at: [1.45, 0] as V2, normal: [1, 0] as V2, angle: [[at, 0], [at + 1.2, 1]] as Track<number> })
    const h1 = sew([[0.4, -D.b1 + 0.4], [0.4, D.b1 - 0.4]], [-w, 0], 2.4, 'hand-needle', HAND)
    const h2 = sew([[2.5, -D.b1 + 0.4], [2.5, D.b1 - 0.4]], [w - 2.9, 0], h1.end + 0.6, 'hand-needle', HAND)
    scenes[19] = {
      duration: h2.end + 1,
      items: [
        wrongOut(),
        sideBinding('binding-1', -w, { folds: [{ ...fold(0.6), normal: [-1, 0] }], marks: [{ kind: 'stitch', path: [[0.6, -D.b1], [0.6, D.b1]], start: -1, end: -0.5 }, h1.mark] }),
        sideBinding('binding-2', w - 2.9, { folds: [fold(1)], marks: [{ kind: 'stitch', path: [[2.3, -D.b1], [2.3, D.b1]], start: -1, end: -0.5 }, h2.mark] }),
      ],
      tools: [{ ...h1.use, path: [[-w + 0.8, -D.b1 + 0.4], [-w + 0.8, D.b1 - 0.4]] }, { ...h2.use, path: [[w - 0.8, -D.b1 + 0.4], [w - 0.8, D.b1 - 0.4]] }],
      camera: [[0, tubeView], [2.2, view(-w + 4, 0, 22)], [h1.end, view(-w + 4, 0, 22)], [h1.end + 0.6, view(w - 4, 0, 22)], [h2.end, view(w - 4, 0, 22)], [h2.end + 0.8, tubeView]],
    }
  }

  // The four open corners of the bag, where the notches were: the two short edges meet across each
  const corners = (): { gap: V2[]; seam: [V2, V2] }[] => {
    const w = W / 2, h = H / 4, b = Math.min(D.b1, h - 0.5), n = w - D.d
    return [
      { gap: [[n, -h], [w, -b], [n, -b]], seam: [[n, -h], [w, -b]] },
      { gap: [[-n, -h], [-n, -b], [-w, -b]], seam: [[-n, -h], [-w, -b]] },
      { gap: [[n, h], [n, b], [w, b]], seam: [[n, h], [w, b]] },
      { gap: [[-n, h], [-w, b], [-n, b]], seam: [[-n, h], [-w, b]] },
    ]
  }
  const finishedSides = (): Item[] => [
    sideBinding('binding-1', -W / 2, { folds: [{ at: [1.45, 0], normal: [-1, 0], angle: [[0, 1]] }], marks: [{ kind: 'hand', path: [[0.4, -D.b1 + 0.4], [0.4, D.b1 - 0.4]], start: -1, end: -0.5 }] }),
    sideBinding('binding-2', W / 2 - 2.9, { folds: [{ at: [1.45, 0], normal: [1, 0], angle: [[0, 1]] }], marks: [{ kind: 'hand', path: [[2.5, -D.b1 + 0.4], [2.5, D.b1 - 0.4]], start: -1, end: -0.5 }] }),
  ]

  // 20 · Box the corners: each open corner folds so its two edges meet, and is sewn straight across
  {
    const cs = corners()
    const tools: ToolUse[] = []
    const items: Item[] = []
    let t = 0.8
    cs.forEach((c, i) => {
      // The corner closes: its gap fills as the edges come together, then the seam goes across
      items.push({ id: `corner-${i}`, material: 'lining', back: 'cotton', shape: c.gap, pos: still([0, 0]), gone: [[t, 1], [t + 0.8, 0]], lift: [[t, 1.5], [t + 0.8, 0]], layer: 1, loose: 0, thick: 0.8 })
      const s = sew([c.seam[0], c.seam[1]], [0, 0], t + 0.9, 'machine', SEW * 0.6)
      tools.push(s.use)
      t = s.end + 0.3
    })
    scenes[20] = {
      duration: t + 1,
      items: [wrongOut({ marks: [tubeZip(D), ...cs.map((c, i) => ({ kind: 'stitch' as const, path: [c.seam[0], c.seam[1]], start: (tools[i]?.start ?? 0), end: tools[i]?.end ?? 0 }))] }), ...finishedSides(), ...items],
      tools,
      camera: [[0, tubeView]],
    }
  }

  // 21 · Bind the corners: a short piece of binding over each corner seam, the ends turned under, sewn on
  {
    const cs = corners()
    const tools: ToolUse[] = []
    const items: Item[] = []
    let t = 0.6
    cs.forEach((c, i) => {
      const [a, b] = c.seam
      const L = Math.hypot(b[0] - a[0], b[1] - a[1])
      const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
      const s = sew([[0.3, 0], [L - 0.3, 0]], [0, 0], t + 0.9, 'machine', SEW * 0.6)
      items.push({ id: `cb-${i}`, material: 'cotton', shape: rect(0, -1.45, L, 2.9), marks: [{ ...s.mark, path: [[0.3, 0], [L - 0.3, 0]] }], pos: still(a), rot: [[0, ang]], lift: [[t, 4], [t + 0.8, 0]], gone: [[t, 1], [t + 0.4, 0]], layer: 2, loose: 0, thick: 0.3 })
      const r = (ang * Math.PI) / 180
      tools.push({ ...s.use, path: [[a[0] + Math.cos(r) * 0.3, a[1] + Math.sin(r) * 0.3], [a[0] + Math.cos(r) * (L - 0.3), a[1] + Math.sin(r) * (L - 0.3)]] })
      t = s.end + 0.3
    })
    scenes[21] = {
      duration: t + 1,
      items: [wrongOut({ marks: [tubeZip(D), ...cs.map((c) => ({ kind: 'stitch' as const, path: [c.seam[0], c.seam[1]], start: -1, end: -0.5 }))] }), ...finishedSides(), ...items],
      tools,
      camera: [[0, tubeView]],
    }
  }

  // 22 · Turn and press: the bag turns right side out, and there it is
  scenes[22] = {
    duration: 5,
    items: [tube('lining', 'cotton', { flip: [[0.6, 0], [2.2, 1]], gone: [[2.8, 0], [3.6, 1]] })],
    camera: [[0, tubeView]],
    photo: photo ? { src: photo, show: [[2.8, 0], [3.6, 1]] } : undefined,
  }

  return scenes
}
