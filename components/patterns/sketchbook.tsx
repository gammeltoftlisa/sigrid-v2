'use client'

import { useEffect, useState } from 'react'

import { Fluid } from '@/components/patterns/fluid'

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

type Tone = 'rose' | 'blue' | 'green' | 'teal' | 'lilac'
type Piece = { id: SketchId; col: number; row: number; tone: Tone }

/** Strong, clear colours, one per square: the shader's colour, and the thin wash laid over it */
const TONES: Record<Tone, string> = {
  rose: '#F4B9C8', blue: '#AECDF3', green: '#AEDDC6', teal: '#A9DBE0', lilac: '#CFC1F3',
}

/** The places on the mat where a piece can lie: in full view, clear of the form */
const SLOTS: { col: number; row: number }[] = [
  { col: 18, row: 26 },
  { col: 22, row: 26 },
  { col: 19, row: 28 },
  { col: 22, row: 24 },
]

/** What lies there, in turn: a dress, something for a baby, trousers, a blouse, a skirt */
const GARMENT_TURNS: { id: SketchId; tone: Tone }[] = [
  { id: 'slipDress', tone: 'rose' },
  { id: 'babyRomper', tone: 'blue' },
  { id: 'trousers', tone: 'green' },
  { id: 'blouse', tone: 'teal' },
  { id: 'wrapSkirt', tone: 'lilac' },
]

/** Five garments over four places, so each comes back somewhere new */
/** The row nearest the camera among the places */
const NEAREST_ROW = Math.max(...SLOTS.map((s) => s.row))
const TURNS = GARMENT_TURNS.length * SLOTS.length
const pieceAt = (n: number): Piece => ({ ...GARMENT_TURNS[n % GARMENT_TURNS.length], ...SLOTS[n % SLOTS.length] })

/** How long each piece stays, from the first light to gone */
const SHOW_MS = 7600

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

function TablePiece({ piece, index }: { piece: Piece; index: number }) {
  return (
    <div
      className={`table-piece tone-${piece.tone}`}
      // How far up the mat it lies (0 nearest, 1 farthest), so the lines can be drawn bolder further away
      style={{ gridColumn: piece.col, gridRow: piece.row, ['--far' as string]: (NEAREST_ROW - piece.row) / 4 }}
    >
      <Fluid colour={TONES[piece.tone]} seed={index + 1} />
      <span className="piece-wash" />
      <div className="piece-garment">
        <Drawing id={piece.id} />
      </div>
    </div>
  )
}

/**
 * The cutting table: a mat lying flat, seen from low down and fading towards the horizon. One square at
 * a time fades in somewhere on it, a moving colour, the garment drawn on it line by line in white, rests a while,
 * then fades out, and the next fades in somewhere else.
 */
export function CuttingTable() {
  const [current, setCurrent] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setCurrent((n) => (n + 1) % TURNS), SHOW_MS)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div aria-hidden className="cutting-table">
      <div className="table-plane">
        <TablePiece key={current} piece={pieceAt(current)} index={current % GARMENT_TURNS.length} />
      </div>
    </div>
  )
}
