import type { GarmentGuide, SewingStep2D, StandardSize } from './types'

const fill = (text: string | undefined, values: Record<string, string>) =>
  text?.replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole)

/** The steps with this size's numbers written in: "{outer}" becomes "31.8 × 21.6 cm" in M */
export function fillSteps(guide: Pick<GarmentGuide, 'steps' | 'values'>, size: StandardSize | null): SewingStep2D[] {
  const values = size ? guide.values?.[size] : undefined
  if (!values) return guide.steps
  return guide.steps.map((s) => ({ ...s, title: fill(s.title, values)!, instruction: fill(s.instruction, values)!, tip: fill(s.tip, values), measurement: fill(s.measurement, values), measures: s.measures?.map((m) => ({ ...m, text: fill(m.text, values)! })) }))
}
