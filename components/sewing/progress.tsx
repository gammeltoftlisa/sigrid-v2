/**
 * One visual language for progress, used by the step card and All steps:
 *
 * - upcoming → neutral
 * - active   → strongest
 * - done     → recedes
 */
export type ProgressState = 'upcoming' | 'active' | 'done'

export const progressStateOf = (index: number, current: number): ProgressState =>
  index < current ? 'done' : index === current ? 'active' : 'upcoming'

