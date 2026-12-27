import type { PieceOutline } from './piece-outline'

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'
export type FitType = 'Oversized' | 'Relaxed' | 'Regular' | 'Fitted' | 'Tailored'
export type GarmentCategory = 'Tops' | 'Bottoms' | 'Dresses' | 'Outerwear' | 'Accessories'
export type StandardSize = 'XXS' | 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL'

export interface Garment {
  id: string
  name: string
  category: GarmentCategory
  difficulty: Difficulty
  estimatedTime: string
  price: number
  isCreator: boolean
  creatorId?: string
  fits?: FitType[]
  sizes: StandardSize[]
  description: string
  /** The photo attached to this garment. null: a published pattern with no photo of its own */
  photo?: string | null
  /** Every photo of it, the cover (`photo`) first; only patterns from the studio have more than one */
  photos?: string[]
  /** Published from the pattern studio on this device */
  published?: boolean
  /** Sizes that aren't body sizes, like a bag's Small, Medium and Large: shown instead of "M / 38" */
  sizeNames?: Partial<Record<StandardSize, string>>
  /** A line under each size where there's no body size to show, such as the finished size */
  sizeDetails?: Partial<Record<StandardSize, string>>
  /** The printable pattern is the maker's own PDF, every size in one file */
  patternPdf?: string
  /** Who drew the pattern, when it's someone else's free pattern */
  credit?: { name: string; url: string; /** Their own mark, from their site */ image?: string }
}

export interface Creator {
  id: string
  handle: string
  name: string
  bio: string
  followerCount: string
  isCertified: boolean
  patternCount: number
  avatarColor: string
}

export interface Pattern {
  id: string
  garmentId: string
  creatorId: string
  name: string
  price: number
  difficulty: Difficulty
  fit: FitType
  timesMade: number
  category: GarmentCategory
  estimatedTime: string
  description: string
}

// ── 2D Step-by-step guide ────────────────────────────────────────────────────

export type StepAction =
  | 'prepare'
  | 'cut'
  | 'mark'
  | 'fold'
  | 'pin'
  | 'sew'
  | 'press'
  | 'attach'

export type PieceEdge = 'top' | 'bottom' | 'left' | 'right'
export type FabricSide = 'right' | 'wrong'

export interface UserMeasurements {
  bust: number
  waist: number
  hips: number
  height: number
  inseam: number
}

export interface PieceDims {
  topWidth: number
  bottomWidth: number
  height: number
}

export interface GuidePiece {
  id: string
  label: string
  name?: string
  shape: 'rectangle' | 'trapezoid'
  dims: PieceDims | ((m: UserMeasurements) => PieceDims)
  /** The real outline (curves, fold, neckline), when known; otherwise it's drawn from dims */
  outline?: PieceOutline
  /** Cut from interfacing instead of the main fabric */
  material?: 'fabric' | 'interfacing'
  /** How many the pattern asks for */
  quantity?: number
  grainLine?: 'vertical' | 'horizontal'
  seamAllowance?: number
}

export interface StepAnnotation {
  type: 'cut-line' | 'fold-line' | 'sew-line' | 'pin-row' | 'measure-arrow'
  edge?: PieceEdge
  amount?: number
  label?: string
}

export interface SewingStep2D {
  id: number
  group: string
  action: StepAction
  title: string
  /** What to do: one short action per line (at most four), with **measurements** and what's easy to miss marked */
  instruction: string
  pieceId?: string
  /**
   * Every piece the step is about, when it joins several (the first is also `pieceId`).
   * "<id>#2" is the second cut of a piece that's cut twice (drawn mirrored), e.g. two overlay halves.
   */
  pieceIds?: string[]
  /** How the pieces of a joining step meet: edge to edge at the sides, onto the top edge (a collar), or laid on top */
  join?: JoinKind
  secondPieceId?: string
  fabricSide?: FabricSide
  annotation?: StepAnnotation
  tool?: 'scissors' | 'pins' | 'needle' | 'iron' | 'chalk' | 'ruler' | 'printer' | 'paper-scissors' | 'zip-foot' | 'hand-needle'
  measurement?: string
  tip?: string
  /** The films that show how, in the order you do it: ids of the guide's own films, or of the library's until it has them (lib/films.ts) */
  films?: string[]
  /** What the step's film measures, shown over it while it does */
  measures?: FilmMeasure[]
  /** When each row of the instruction begins in the step's film, in seconds. One per row, in order: the row's number plays from there */
  rows?: number[]
  /** The parts you work with in this step, from what you've already made (ids of the guide's `parts`) */
  uses?: string[]
  /** The parts you have after it: put aside on the shelf until a step uses them. What was used and isn't left is part of something else now */
  leaves?: string[]
  /** What a part is called from here on, when it's no longer what its name says: the binding left over is "Corner strip" */
  names?: Record<string, string>
}

export type JoinKind = 'side' | 'top' | 'layer'

export interface GarmentGuide {
  garmentId: string
  pieces: GuidePiece[]
  steps: SewingStep2D[]
  /** What you make along the way, in the order it's kept on the shelf over the film: "Bag", "Binding". */
  parts?: { id: string; name: string }[]
  /** Show the maker's sections exactly (patterns from the studio); built-in guides merge one-step sections */
  keepSections?: boolean
  /** The maker's icon per section title (keys of the studio's section icons) */
  sectionIcons?: Record<string, string>
  /**
   * Numbers that change with the size, written into the steps as {name}: "Cut two {outer}" reads
   * "Cut two 31.8 × 21.6 cm" in M. Filled in by fillSteps (lib/guide-values.ts) once the size is known.
   */
  values?: Partial<Record<StandardSize, Record<string, string>>>
}

/** One measurement over a film. Places are in the film's own picture, 1280 × 960; straight across or straight down */
export interface FilmMeasure {
  /** The size's own number: "{notch}", filled in by fillSteps */
  text: string
  from: [x: number, y: number]
  to: [x: number, y: number]
  /**
   * Where the number stands. Left out: to the left of a line down, under a line across. For a line down also `right`, `below`
   * (a short line close to the picture's edge), or `cloth`: to the right of it on the cloth, where there's no room outside
   */
  label?: 'right' | 'below' | 'cloth'
  /** From when to when, in the film's seconds */
  at: [from: number, to: number]
}

/** A guide's outline: see getGuideOutline in lib/data.ts */
export interface GuideOutline {
  steps: { title: string; tool?: SewingStep2D['tool'] }[]
  /** How many steps each stage (section) of the guide holds, in order */
  stages: number[]
  pieces: number
}
