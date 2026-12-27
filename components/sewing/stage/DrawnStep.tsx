'use client'

import type { StandardSize } from '@/lib/types'
import { filmsFor } from './films'
import { GuideStage } from './GuideStage'

/** A step's older drawn scene, where it has one. Loaded only when a step has no film (the guide page), since the drawing engine is big */
export default function DrawnStep({ garmentId, size, photo, stepId, label }: { garmentId: string; size: StandardSize | null; photo?: string | null; stepId: number; label: string }) {
  const scene = filmsFor(garmentId, size, photo)?.[stepId]
  return scene ? <GuideStage scene={scene} label={label} /> : null
}
