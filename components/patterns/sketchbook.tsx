'use client'

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'

import { ClothStage, supportsCloth, type ClothPiece, type ClothKind } from '@/components/patterns/cloth'

/**
 * The login's pictures: garments drawn as fashion illustrations in white line, each in its own shape of
 * one slowly moving colour, drifting freely behind the form. Clean contours, with drape and gathers in fine tapered strokes,
 * the way a fashion illustrator inks a flat. Decorative only, hidden from screen readers. The washes stop
 * moving with reduced motion (global CSS).
 */

type P = [number, number]
type Fold = [a: P, b: P, bend: number, width: number]
type Garment = { lines: string[]; thin?: string[]; folds: Fold[] }

const r = (n: number) => Math.round(n * 10) / 10

/** A tapered stroke: thin at both ends, `width` wide in the middle, bowed by `bend` */
function foldPath([a, b, bend, width]: Fold) {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const len = Math.hypot(dx, dy) || 1
  const px = -dy / len
  const py = dx / len
  const cx = (a[0] + b[0]) / 2 + px * bend
  const cy = (a[1] + b[1]) / 2 + py * bend
  const ox = px * width * 1.6
  const oy = py * width * 1.6
  return `M${r(a[0])} ${r(a[1])}Q${r(cx + ox)} ${r(cy + oy)} ${r(b[0])} ${r(b[1])}Q${r(cx - ox)} ${r(cy - oy)} ${r(a[0])} ${r(a[1])}Z`
}

/** The same folds on the other side of the garment */
const mirror = (folds: Fold[]): Fold[] =>
  folds.map(([a, b, bend, w]) => [[200 - a[0], a[1]], [200 - b[0], b[1]], -bend, w])

const both = (folds: Fold[]) => [...folds, ...mirror(folds)]

// ─── The garments ────────────────────────────────────────────────────────────────────────────

/** A blouse with full puff sleeves, gathered at the neck band and the cuffs */
function blouse(): Garment {
  const neck: Fold[] = Array.from({ length: 11 }, (_, i) => {
    const t = 0.08 + i * 0.084
    const x = (1 - t) ** 2 * 80 + 2 * t * (1 - t) * 100 + t * t * 120
    const y = (1 - t) ** 2 * 38 + 2 * t * (1 - t) * 64 + t * t * 38
    const len = 34 + ((i * 7) % 4) * 11
    return [[x, y + 1], [100 + (x - 100) * 1.7, y + len], (x - 100) * 0.06, 0.55 + (i % 3) * 0.2]
  })
  const sleeve: Fold[] = [
    [[54, 50], [50, 116], 3, 0.8],
    [[46, 52], [43, 118], 5, 0.95],
    [[38, 56], [37, 117], 6, 0.8],
    [[31, 63], [33, 114], 5, 0.7],
    [[26, 74], [30, 106], 3, 0.5],
    [[58, 49], [56, 92], 1.5, 0.55],
    [[35, 121], [33, 104], -1, 0.7],
    [[41, 123], [40, 100], 1, 0.75],
    [[47, 124], [48, 102], -1, 0.7],
    [[52, 124], [55, 108], 1, 0.6],
    [[38, 134], [37, 126], 0, 0.5],
    [[46, 135], [46, 127], 0, 0.5],
  ]
  const hem: Fold[] = [
    [[72, 199], [71, 176], 1, 0.6],
    [[84, 201], [85, 172], -1, 0.7],
    [[96, 202], [95, 180], 1, 0.6],
    [[70, 118], [68, 190], 3, 0.65],
    [[90, 120], [88, 168], 2, 0.45],
  ]
  return {
    lines: [
      'M80 38L62 47C44 44 24 58 22 86C21 102 26 114 32 120L30 134L54 137L55 124C58 112 62 102 66 96C64 130 62 170 60 206Q100 214 140 206C138 170 136 130 134 96C138 102 142 112 145 124L146 137L170 134L168 120C174 114 179 102 178 86C176 58 156 44 138 47L120 38',
      'M80 38Q100 32 120 38',
      'M80 38Q100 64 120 38',
    ],
    thin: [
      'M84 39.5Q100 57 116 39.5',
      'M62 47C66 64 66 82 66 96 M138 47C134 64 134 82 134 96',
      'M32 120Q43 125 55 124 M168 120Q157 125 145 124',
      'M61 196Q100 204 139 196',
    ],
    folds: [...neck, ...both([...sleeve, ...hem])],
  }
}

/** A long bias-cut slip dress on fine straps, with a deep cowl that falls in soft loops */
function slipDress(): Garment {
  return {
    lines: [
      'M74 62Q100 57 126 62C128 80 122 98 117 112C128 152 144 204 162 248Q146 254 131 249Q116 255 100 251Q84 255 69 249Q54 254 38 248C56 204 72 152 83 112C78 98 72 80 74 62Z',
      'M75 63C86 86 114 86 125 63',
    ],
    thin: ['M84 14L79 62 M116 14L121 62'],
    folds: [
      [[79, 72], [121, 72], 16, 0.9],
      [[84, 82], [116, 82], 12, 0.75],
      [[90, 92], [110, 92], 7, 0.55],
      [[76, 70], [90, 104], -2, 0.6],
      [[124, 70], [110, 104], 2, 0.6],
      [[90, 116], [62, 246], -4, 1.0],
      [[96, 117], [82, 250], -2, 0.9],
      [[101, 118], [101, 250], 1, 0.8],
      [[106, 117], [120, 250], 2, 0.9],
      [[111, 116], [140, 247], 4, 1.0],
      [[86, 128], [48, 246], -3, 0.7],
      [[114, 128], [152, 246], 3, 0.7],
      [[94, 150], [72, 248], -1, 0.5],
      [[108, 150], [130, 248], 1, 0.5],
      [[84, 114], [72, 170], -1, 0.45],
      [[116, 114], [128, 170], 1, 0.45],
    ],
  }
}

/** A wrap skirt tied at the waist in a big soft bow, the drape falling from the knot */
function wrapSkirt(): Garment {
  return {
    lines: [
      'M60 34Q100 30 140 34L140 46Q100 42 60 46Z',
      'M60 46C52 110 40 180 30 240Q64 250 100 245Q136 250 170 240C160 180 148 110 140 46',
      'M124 46C118 100 108 160 92 246',
      'M121 33Q126 30 131 33Q134 39 131 46Q126 49 121 46Q118 39 121 33Z',
      'M121 36C104 10 76 10 80 30C84 50 108 50 121 42',
      'M131 36C150 6 182 14 176 36C171 54 146 50 131 42',
      'M122 47C117 80 110 112 100 150L112 146C118 112 124 80 127 48',
      'M130 47C140 76 152 106 160 136L170 126C160 98 146 70 134 47',
    ],
    folds: [
      [[120, 38], [86, 22], 4, 0.9],
      [[120, 39], [84, 34], -1, 1.0],
      [[120, 41], [96, 46], 2, 0.7],
      [[132, 38], [170, 20], -4, 0.9],
      [[132, 39], [172, 34], 1, 1.0],
      [[132, 41], [156, 47], -2, 0.7],
      [[123, 50], [107, 144], 1, 0.6],
      [[133, 50], [162, 128], -1, 0.6],
      [[118, 50], [52, 220], 12, 1.1],
      [[119, 52], [68, 238], 9, 1.0],
      [[120, 54], [82, 240], 6, 0.9],
      [[117, 51], [58, 150], 8, 0.8],
      [[121, 56], [96, 190], 3, 0.6],
      [[116, 50], [62, 100], 5, 0.6],
      [[134, 70], [154, 238], -3, 0.8],
      [[138, 58], [164, 214], -2, 0.6],
      [[126, 120], [126, 244], 0, 0.5],
      [[40, 240], [44, 214], 0, 0.6],
      [[144, 246], [142, 222], 0, 0.55],
    ],
  }
}

/** Wide trousers with a high waistband, two pleats each side and pressed creases */
function trousers(): Garment {
  return {
    lines: [
      'M60 22Q100 19 140 22L141 38Q100 35 59 38Z',
      'M59 38C52 100 44 180 42 248L96 248L100 104L104 248L158 248C156 180 148 100 141 38',
    ],
    thin: [
      'M104 38C105 64 104 86 100 100',
      'M104.5 30a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0',
      'M68 22L68 38 M132 22L132 38',
    ],
    folds: both([
      [[78, 39], [76, 112], 1, 0.9],
      [[87, 39], [87, 88], -1, 0.7],
      [[75, 116], [70, 246], 1, 0.6],
      [[63, 60], [52, 200], 2, 0.5],
      [[98, 112], [92, 150], 1, 0.6],
      [[52, 248], [55, 228], -1, 0.7],
      [[62, 248], [60, 222], 1, 0.7],
      [[86, 248], [84, 230], -1, 0.6],
      [[93, 248], [94, 236], 0, 0.45],
      [[70, 130], [62, 236], 2, 0.5],
      [[90, 150], [88, 238], -1, 0.45],
      [[82, 39], [80, 74], 0, 0.6],
    ]),
  }
}

/** A halter top tied at the neck in a soft bow, falling straight to a banded hem */
function halterTop(): Garment {
  return {
    lines: [
      'M84 40Q100 36 116 40L118 52Q100 48 82 52Z',
      'M83 52C78 80 70 100 64 116C64 150 62 180 62 206Q100 212 138 206C138 180 136 150 136 116C130 100 122 80 117 52',
      'M104 44Q107 42 110 44Q112 48 110 52Q107 54 104 52Q102 48 104 44Z',
      'M104 46C92 30 74 34 78 46C82 56 96 54 104 50',
      'M110 46C122 28 144 34 140 47C136 57 120 54 110 50',
      'M105 53C102 80 98 104 92 128L100 126C104 102 107 80 108 54',
      'M109 53C114 76 120 98 126 118L133 112C126 92 118 72 111 53',
    ],
    thin: ['M63 194Q100 200 137 194'],
    folds: [
      [[103, 48], [82, 40], 2, 0.7],
      [[111, 48], [136, 40], -2, 0.7],
      [[96, 56], [80, 120], 2, 0.6],
      [[92, 58], [72, 150], 4, 0.7],
      [[100, 60], [96, 190], 1, 0.6],
      [[116, 62], [126, 192], -2, 0.6],
      [[70, 130], [68, 194], 2, 0.5],
      [[130, 130], [132, 194], -2, 0.5],
      [[80, 196], [80, 182], 0, 0.5],
      [[118, 197], [119, 184], 0, 0.5],
    ],
  }
}

/** A fitted top with a scoop neck and a peplum that flares in soft waves */
function peplumTop(): Garment {
  return {
    lines: [
      'M80 40Q100 58 120 40',
      'M80 40L70 44C72 60 70 74 66 84C68 100 72 116 76 132L124 132C128 116 132 100 134 84C130 74 128 60 130 44L120 40',
      'M76 132C66 152 54 172 44 192Q60 200 76 194Q90 202 104 196Q120 202 136 194Q148 198 156 192C146 172 134 152 124 132',
    ],
    thin: ['M70 44C76 58 74 72 66 84 M130 44C124 58 126 72 134 84'],
    folds: [
      ...both([
        [[86, 132], [62, 194], 3, 0.9],
        [[92, 133], [80, 196], 2, 0.8],
        [[97, 133], [94, 198], 1, 0.7],
        [[84, 90], [86, 128], 1, 0.6],
        [[78, 134], [50, 190], 2, 0.6],
      ]),
      [[100, 134], [104, 198], -1, 0.6],
    ],
  }
}

/** A baby romper: short sleeves, an envelope neck that slips over the head, snaps between the legs */
function babyRomper(): Garment {
  return {
    lines: [
      'M76 52L58 60L44 86L60 94L66 86C66 112 64 142 64 184Q80 198 92 226L108 226Q120 198 136 184C136 142 134 112 134 86L140 94L156 86L142 60L124 52',
      'M76 52Q100 72 124 52',
      'M76 52Q100 45 124 52',
    ],
    thin: [
      'M76 52Q72 60 69 68 M124 52Q128 60 131 68',
      'M47 81L62 89 M153 81L138 89',
      'M68 190Q81 202 93 222 M132 190Q119 202 107 222',
      'M94.5 219a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0 M102.3 219a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0',
    ],
    folds: [
      ...both([
        [[84, 74], [79, 150], 2, 0.6],
        [[70, 118], [72, 176], 1, 0.5],
        [[60, 66], [52, 84], 0, 0.5],
        [[86, 196], [94, 214], 1, 0.4],
      ]),
      [[100, 76], [100, 128], 0, 0.5],
    ],
  }
}

const GARMENTS = { blouse, slipDress, wrapSkirt, trousers, halterTop, peplumTop, babyRomper } as const
export type SketchId = keyof typeof GARMENTS

type Tone = 'sky' | 'rose' | 'mint' | 'aqua' | 'lilac'
/** A square of the mat, by its column and row in the grid (from 1) */
type Cell = { col: number; row: number }
/** Something lying on the mat: a cloth with the `turn`-th garment drawn on it, or a garment's photo */
type Placed = { n: number; cell: Cell; life: number; turn?: number; photo?: string }
type Fit = Cell & { area: number; good: boolean }

/** Light, happy cotton, one per square: sky blue, candy pink, mint, butter yellow and lilac. Pastel, never neon,
    each with a deeper tone of itself behind the drawing so the white lines read */
const TONES: Record<Tone, { colour: string; deep: string }> = {
  sky: { colour: '#9CCBEB', deep: '#5E9FCC' },
  rose: { colour: '#EEA9C8', deep: '#C96A97' },
  mint: { colour: '#A9DDB8', deep: '#6DB585' },
  aqua: { colour: '#9FD8D3', deep: '#4FA39C' },
  lilac: { colour: '#C7B8F0', deep: '#9480D6' },
}

/** What lies there, in turn: a dress, something for a baby, trousers, a blouse, a skirt */
const GARMENT_TURNS: { id: SketchId; tone: Tone; kind: ClothKind }[] = [
  { id: 'slipDress', tone: 'rose', kind: 'plain' },
  { id: 'babyRomper', tone: 'sky', kind: 'gingham' },
  { id: 'trousers', tone: 'mint', kind: 'stripes' },
  { id: 'blouse', tone: 'aqua', kind: 'dots' },
  { id: 'wrapSkirt', tone: 'lilac', kind: 'gingham' },
]

/** Photos of garments, as in the first Sigrid. They come and go on their own, a few at a time, at random,
    while the cloths keep their steady turn, one at a time */
const PHOTOS = [
  '/garments/lace-waist-skirt.jpg',
  '/garments/fold-waist-linen-trousers.jpg',
  '/garments/smocked-stripe-blouse.jpg',
  '/garments/cap-sleeve-button-top.jpg',
  '/garments/fitted-stripe-shirt.jpg',
  '/garments/two-tone-wide-jeans.jpg',
]
/** How much of a photo's square must show on screen, at least */
const PHOTO_SEEN = 0.4
/** At most this many photos at once, always leaving room for the next cloth */
const MAX_PHOTOS = 3
/** A photo stays somewhere between these (ms), and the next may come after a pause between these */
const PHOTO_LIFE: [number, number] = [5500, 9500]
const PHOTO_PAUSE: [number, number] = [900, 3200]
/** How long a cloth and the next share the table while one lies down and the other rises (as in cloth.tsx) */
const OVERLAP_MS = 1300
const between = ([a, b]: [number, number]) => a + Math.random() * (b - a)

/** How long each piece stays, from the first light to gone */
const SHOW_MS = 7600
/** On arrival the mat fades in (.table-reveal), then the form rises (AuthShell), and only then does the first piece come */
const MAT_IN_MS = 2500
/** Pieces lie only below this share of the screen, where the mat has faded in (--clear-top, beside .cutting-table's mask) */
const CLEAR_TOP = 0.22
/** Room kept between a piece and the form, the consent question and the screen's edges */
const GAP = 12
/** The mat's squares, as the CSS lays them out (.table-plane) */
const SIDE = 36
/** A piece needs a square at least this many pixels across and deep on screen, so its garment can be seen */
const MIN_SIZE = 110
const MIN_DEPTH = 64
/** Squares that are deep enough for their width, so the drawing reads well, are chosen first */
const GOOD_DEPTH = 90
const GOOD_RATIO = 0.42
/** Of the places that fit, pieces go to the few nearest the camera, where they're largest */
const NEAREST = 9

/**
 * The squares where a whole piece can be seen: on the screen, where the mat is in, clear of everything over it.
 * Measured as the browser draws them: a stand-in is laid on every square at once, read in one go, and taken away.
 */
/**
 * The squares a piece may lie on, nearest first. A cloth (`anywhere` false) needs its whole square in view, clear
 * of the form, the wordmark and the consent question. A photo (`anywhere` true) may lie on any square that shows
 * enough, even one cut off by the screen's edge or partly under the form, as long as at least PHOTO_SEEN of it
 * shows, it isn't tiny far away, and nothing to read sits on it.
 */
function freeCells(table: HTMLElement, plane: HTMLElement, anywhere = false): Fit[] {
  const { width: w, height: h } = table.getBoundingClientRect()
  const clearTop = parseFloat(getComputedStyle(table).getPropertyValue('--clear-top')) || CLEAR_TOP
  const covers = ['.auth-sheet', '.consent-banner', '.auth-brand']
    .map((q) => document.querySelector(q)?.getBoundingClientRect())
    .filter((r): r is DOMRect => !!r && r.width > 0)
  const probes: HTMLElement[] = []
  const frag = document.createDocumentFragment()
  for (let row = 1; row <= SIDE; row++) {
    for (let col = 1; col <= SIDE; col++) {
      const el = document.createElement('div')
      el.style.gridArea = `${row} / ${col}`
      el.dataset.cell = `${col},${row}`
      probes.push(el)
      frag.append(el)
    }
  }
  plane.append(frag)
  const free: Fit[] = []
  const readable = covers.filter((_, i) => i > 0)
  for (const el of probes) {
    const r = el.getBoundingClientRect()
    if (anywhere) {
      if (r.width < MIN_SIZE * 0.7) continue
      // At least this much of the photo must show: inside the screen, below the faded top, not under the form
      const overlap = (a: { left: number; right: number; top: number; bottom: number }, b: typeof a) =>
        Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
      const seen = overlap(r, { left: 0, right: w, top: h * clearTop, bottom: h }) - (covers[0] ? overlap(r, covers[0]) : 0)
      if (seen < r.width * r.height * PHOTO_SEEN) continue
      if (readable.some((c) => r.left < c.right + GAP && r.right > c.left - GAP && r.top < c.bottom + GAP && r.bottom > c.top - GAP)) continue
      const [col, row] = el.dataset.cell!.split(',').map(Number)
      free.push({ col, row, area: r.width * r.height, good: true })
      continue
    }
    // Loose, the cloth lifts and waves a little beyond its square, so it needs more room the deeper it is on screen
    const room = GAP + r.height * 0.12
    if (r.width < MIN_SIZE || r.height < MIN_DEPTH || r.left < room || r.right > w - room || r.top < h * clearTop || r.bottom > h - room) continue
    if (covers.some((c) => r.left < c.right + room && r.right > c.left - room && r.top < c.bottom + room && r.bottom > c.top - room)) continue
    const [col, row] = el.dataset.cell!.split(',').map(Number)
    free.push({ col, row, area: r.width * r.height, good: r.height >= GOOD_DEPTH && r.height >= r.width * GOOD_RATIO })
  }
  probes.forEach((el) => el.remove())
  if (anywhere) return free
  // The well-proportioned ones if there are any, else whatever fits; largest (nearest) first
  const good = free.filter((f) => f.good)
  return (good.length ? good : free).sort((a, b) => b.area - a.area).slice(0, NEAREST)
}

function Drawing({ id }: { id: SketchId }) {
  const g = GARMENTS[id]()
  return (
    <svg viewBox="0 0 200 260" className="sketch">
      {g.lines.map((d, i) => (
        <path key={`l${i}`} d={d} className="sk-line" pathLength={1} style={{ animationDelay: `${0.7 + i * 0.12}s` }} />
      ))}
      {g.thin?.map((d, i) => (
        <path key={`t${i}`} d={d} className="sk-thin" pathLength={1} style={{ animationDelay: `${1.4 + i * 0.1}s` }} />
      ))}
      {g.folds.map((f, i) => (
        <path key={`f${i}`} d={foldPath(f)} className="sk-fold" style={{ animationDelay: `${1.8 + (i % 8) * 0.07}s` }} />
      ))}
    </svg>
  )
}

/** What the browser can draw never changes while the page is open */
const never = () => () => {}

/** Without WebGL 2: a cloth as a flat square of its colour, with the garment drawn on it, or a photo filling its square */
function FlatPiece({ cell, turn, photo }: Placed) {
  if (photo) {
    return <div className="table-piece table-photo" style={{ gridColumn: cell.col, gridRow: cell.row, backgroundImage: `url(${photo})` }} />
  }
  const t = GARMENT_TURNS[(turn ?? 0) % GARMENT_TURNS.length]
  return (
    <div className={`table-piece tone-${t.tone}`} style={{ gridColumn: cell.col, gridRow: cell.row }}>
      <span className="piece-wash" />
      <div className="piece-garment">
        <Drawing id={t.id} />
      </div>
    </div>
  )
}

/** What the canvas needs to draw a piece: where it lies, how long, its colours, and its garment's lines or photo */
function clothPiece({ n, cell, life, turn, photo }: Placed): ClothPiece {
  const t = GARMENT_TURNS[(turn ?? 0) % GARMENT_TURNS.length]
  const g = GARMENTS[t.id]()
  return {
    key: n, col: cell.col, row: cell.row, life, ...TONES[t.tone], kind: t.kind, seed: (n % 7) + 1,
    drawing: photo ? { lines: [], thin: [], folds: [] } : { lines: g.lines, thin: g.thin ?? [], folds: g.folds.map(foldPath) },
    photo,
  }
}

/**
 * The cutting table: a mat of square tiles lying flat, tilted away to the top right and fading out towards the top.
 * One cloth at a time rises on a square with a garment drawn on it in white, rests a while, then lies down and
 * fades as the next rises somewhere else. Meanwhile photos of garments come and go on their own, a few at a time,
 * at random. Everything goes only where its whole square can be seen on this screen, never under the form, the
 * wordmark or the consent question, and never on a square that's taken.
 */
export function CuttingTable() {
  const ref = useRef<HTMLDivElement>(null)
  const revealRef = useRef<HTMLDivElement>(null)
  const planeRef = useRef<HTMLDivElement>(null)
  // Real cloth where the browser can draw it (WebGL 2), a flat square where it can't
  const cloth = useSyncExternalStore<boolean | null>(never, supportsCloth, () => null)
  // Nothing lies on the mat until it has been laid out and the form is up (MAT_IN_MS)
  const [placed, setPlaced] = useState<Placed[]>([])
  // Bumped when the screen changes size: everything leaves the table at once
  const [epoch, setEpoch] = useState(0)
  const pieces = useMemo(() => (cloth ? placed.map(clothPiece) : []), [placed, cloth])
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let n = 0
    let turn = 0
    let live: Placed[] = []
    let lastCloth: Cell | null = null
    const timers = new Set<number>()
    const later = (fn: () => void, ms: number) => { const id = window.setTimeout(() => { timers.delete(id); fn() }, ms); timers.add(id) }
    const commit = () => setPlaced([...live])
    // A square is taken if anything lies on it or right beside it, diagonals too: there's always a square between
    // (A new cloth may take the very square of the cloth that's leaving: it waits there until that one is gone.)
    const near = (p: Placed, c: Cell) => Math.abs(p.cell.col - c.col) <= 1 && Math.abs(p.cell.row - c.row) <= 1
    const same = (p: Placed, c: Cell) => p.cell.col === c.col && p.cell.row === c.row
    const taken = (c: Cell, forCloth = false) => live.some((p) => near(p, c) && !(forCloth && p.photo === undefined && same(p, c)))
    const open = (anywhere = false) => {
      const table = ref.current, plane = planeRef.current
      return table && plane ? freeCells(table, plane, anywhere).filter((c) => !taken(c, !anywhere)) : []
    }
    const put = (p: Placed) => {
      live.push(p)
      commit()
      later(() => { live = live.filter((q) => q !== p); commit() }, p.life)
    }

    // The cloths: one at a time, on a steady beat, somewhere new each time when there's a choice
    const nextCloth = () => {
      const free = open()
      // Somewhere new each time, when there's a choice
      const fresh = lastCloth ? free.filter((c) => c.col !== lastCloth!.col || c.row !== lastCloth!.row) : free
      const choices = fresh.length ? fresh : free
      const pick = choices[Math.floor(Math.random() * choices.length)]
      if (pick) {
        lastCloth = { col: pick.col, row: pick.row }
        put({ n: n++, cell: lastCloth, life: SHOW_MS + OVERLAP_MS, turn: turn++ })
      }
      later(nextCloth, SHOW_MS)
    }
    // The photos: on their own, at random, a few at a time, each a different one, anywhere on the mat that shows,
    // always leaving a square for a cloth
    const nextPhoto = () => {
      const shown = live.filter((p) => p.photo)
      const free = open(true)
      // Never on the last square a cloth could have
      const forCloth = open()
      const spare = forCloth.length >= 2 ? free : free.filter((c) => !forCloth.some((f) => f.col === c.col && f.row === c.row))
      if (shown.length < MAX_PHOTOS && spare.length) {
        const pick = spare[Math.floor(Math.random() * spare.length)]
        const unused = PHOTOS.filter((src) => !shown.some((p) => p.photo === src))
        const photo = unused[Math.floor(Math.random() * unused.length)]
        put({ n: n++, cell: { col: pick.col, row: pick.row }, life: between(PHOTO_LIFE), photo })
      }
      later(nextPhoto, between(PHOTO_PAUSE))
    }
    later(nextCloth, still ? 0 : MAT_IN_MS)
    later(nextPhoto, still ? 0 : MAT_IN_MS + 1400)

    // When the window changes size the squares move, so everything goes at once; the next turns find new places
    const onResize = () => {
      live = []
      lastCloth = null
      commit()
      setEpoch((e) => e + 1)
    }
    window.addEventListener('resize', onResize)
    return () => { timers.forEach((id) => window.clearTimeout(id)); window.removeEventListener('resize', onResize) }
  }, [])

  return (
    <div ref={ref} aria-hidden className="cutting-table">
      <div ref={revealRef} className="table-reveal">
        <div ref={planeRef} className="table-plane">
          {cloth === false && placed.map((p) => <FlatPiece key={p.n} {...p} />)}
        </div>
      </div>
      {cloth && <ClothStage pieces={pieces} epoch={epoch} reveal={revealRef} plane={planeRef} />}
    </div>
  )
}
