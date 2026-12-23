import { cn } from 'cn'

import { standardSizes } from '@/lib/data'
import type { Garment, StandardSize, UserMeasurements } from '@/lib/types'

/**
 * The drawings in Before you start: line drawings in the interface's stroke, on a square of the mat (`setup-art`),
 * like a sketch on the sewing table. Not icons: each shows the thing itself and what the step is about, and the size
 * drawing writes in the measurements of the size you pick, so it answers the question as you choose.
 */
function Art({ label, children, className, viewBox = '0 0 280 150' }: { label: string; children: React.ReactNode; className?: string; viewBox?: string }) {
  return (
    <figure className={cn('setup-art', className)}>
      <svg viewBox={viewBox} role="img" aria-label={label} className="h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </figure>
  )
}

/**
 * Choose your size: a tape measure pulled out across the mat, with a mark at the size's main measurement (a bag's
 * width, or the bust or waist) and every number of the size written over it. The mark slides as you pick.
 */
export function SizeArt({ garment, size, worn }: { garment: Pick<Garment, 'category' | 'sizeDetails' | 'sizes'>; size: StandardSize | null; worn: boolean }) {
  const bottoms = garment.category === 'Bottoms'
  const keys: (keyof UserMeasurements)[] = bottoms ? ['waist', 'hips'] : ['bust', 'waist', 'hips']
  // The measurement the mark stands on, for any size
  const main = (s: StandardSize) => (worn ? standardSizes[s][keys[0]] : Number(garment.sizeDetails?.[s]?.match(/\d+(?:\.\d+)?/)?.[0] ?? 0))
  const most = Math.max(...garment.sizes.map(main), 1)
  // The tape shows from 0 to the next 10 above the largest size, so every size's mark lands on it
  const span = Math.ceil((most * 1.1) / 10) * 10
  const x0 = 104
  const x1 = 364
  const at = (cm: number) => x0 + (cm / span) * (x1 - x0)
  const value = size ? main(size) : null
  const text = size ? (worn ? keys.map((k) => `${k} ${standardSizes[size][k]}`).join(' · ') + ' cm' : (garment.sizeDetails?.[size] ?? '')) : null
  const step = span <= 40 ? 1 : span <= 100 ? 2 : 5
  const ticks = Array.from({ length: Math.floor(span / step) + 1 }, (_, i) => i * step)
  const every = span > 60 ? 20 : 10
  const x = value !== null ? at(value) : 0
  return (
    <Art viewBox="0 0 400 120" label={text ? `Size ${size}: ${text}` : 'A tape measure'}>
      {/* The tape, pulled out of its case to the right, with the metal end */}
      <rect x={x0 - 8} y={62} width={x1 - x0 + 16} height={30} rx={2} strokeWidth={1.5} className="fill-(--app-panel) stroke-foreground" />
      <path d={`M${x1 + 8} 58 L${x1 + 8} 96`} strokeWidth={2.5} className="stroke-foreground" />
      <g className="stroke-muted-foreground" strokeWidth={1}>
        {ticks.map((t) => (
          <line key={t} x1={at(t)} y1={62} x2={at(t)} y2={62 + (t % every === 0 ? 10 : t % (every / 2) === 0 ? 7 : 4)} />
        ))}
      </g>
      {ticks
        .filter((t) => t > 0 && t < span && t % every === 0)
        .map((t) => (
          <text key={t} x={at(t)} y={86} textAnchor="middle" className="fill-muted-foreground stroke-none font-mono text-2xs tabular-nums">
            {t}
          </text>
        ))}
      {/* The case, rolled up, over the tape's start */}
      <g className="stroke-foreground" strokeWidth={1.5}>
        <rect x={36} y={44} width={68} height={66} rx={18} className="fill-(--app-panel)" />
        <circle cx={70} cy={77} r={15} />
        <circle cx={70} cy={77} r={3.5} />
      </g>
      {/* The size: a pointer onto the tape at its main measurement, and its numbers over it */}
      {value !== null && text && (
        <g className="setup-tape-mark" style={{ transform: `translateX(${x}px)` }}>
          <line x1={0} y1={34} x2={0} y2={56} strokeWidth={1.5} className="stroke-foreground" />
          <path d="M-4 56 L4 56 L0 62 Z" className="fill-foreground stroke-none" />
          <text x={0} y={24} textAnchor={x > 300 ? 'end' : x < 140 ? 'start' : 'middle'} className="fill-foreground stroke-none font-mono text-xs tabular-nums">
            {text}
          </text>
        </g>
      )}
    </Art>
  )
}

/** Print your pattern: two printed pages, a piece drawn across them, and the 10 cm square to measure */
export function PrintArt() {
  return (
    <Art label="Printed pattern pages with a pattern piece and the 10 cm test square">
      {/* The second page, behind */}
      <g transform="rotate(5 168 76)">
        <rect x={128} y={16} width={92} height={120} rx={2} strokeWidth={1.5} className="fill-(--app-panel) stroke-foreground" />
        <path d="M144 40 L196 40 L196 104 L144 104" strokeWidth={1.5} className="stroke-foreground" />
        <path d="M150 46 L190 46 L190 98 L150 98" strokeDasharray="3 3" strokeWidth={1} className="stroke-muted-foreground" />
      </g>
      {/* The first page, in front */}
      <g transform="rotate(-4 114 74)">
        <rect x={66} y={10} width={96} height={128} rx={2} strokeWidth={1.5} className="fill-(--app-panel) stroke-foreground" />
        {/* Corner marks, where the pages meet */}
        <g className="stroke-muted-foreground" strokeWidth={1}>
          <path d="M72 22 L72 16 L78 16" />
          <path d="M150 16 L156 16 L156 22" />
          <path d="M72 126 L72 132 L78 132" />
          <path d="M150 132 L156 132 L156 126" />
        </g>
        {/* Piece A: the cutting line, the seam line inside it, a notch and the grain */}
        <path d="M162 30 L82 30 L82 96 L162 96" strokeWidth={1.5} className="stroke-foreground" />
        <path d="M162 36 L88 36 L88 90 L162 90" strokeDasharray="3 3" strokeWidth={1} className="stroke-muted-foreground" />
        <path d="M82 60 l5 3 l-5 3" strokeWidth={1.5} className="stroke-foreground" />
        <path d="M124 46 L124 80 M120 50 L124 46 L128 50 M120 76 L124 80 L128 76" strokeWidth={1} className="stroke-foreground" />
        <text x={98} y={54} className="fill-foreground stroke-none font-mono text-2xs">A</text>
        {/* The test square */}
        <rect x={82} y={106} width={20} height={20} strokeWidth={1.5} className="stroke-foreground" />
        <text x={108} y={119} className="fill-foreground stroke-none font-mono text-2xs tabular-nums">10 cm</text>
      </g>
    </Art>
  )
}
