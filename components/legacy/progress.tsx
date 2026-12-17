'use client'


/**
 * One visual language for progress, used by the step tracker, journeys,
 * guide steps and sub-step lists:
 *
 * - upcoming → neutral: grey circle, readable text, outlined row
 * - active   → strongest: solid amber circle, bold text, the only filled row
 * - done     → recedes: soft amber circle with a check, faded text, no box
 */
export type ProgressState = 'upcoming' | 'active' | 'done'

export const progressStateOf = (index: number, current: number): ProgressState =>
  index < current ? 'done' : index === current ? 'active' : 'upcoming'

