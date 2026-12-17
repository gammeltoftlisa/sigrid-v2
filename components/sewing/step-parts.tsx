import { IconBulb } from '@tabler/icons-react'

/**
 * The parts of a guide step, each with one look so you always know what you're reading, shared by the sewer's
 * `StepCard` and the studio's write-in-place card:
 *
 *   Title                     what to do, with every measurement written into the instruction
 *   Instruction, 1.5 cm …
 *   ┌ ✱ TIP ───────────┐      StepTip: the one shaded box, so advice never looks like an instruction
 *   └──────────────────┘
 *   ─────────────────────     StepTools: under a line, only what you need in your hands for this step
 *   YOU'LL NEED
 *   ✂  Scissors
 */
export function StepTools({ children }: { children: React.ReactNode }) {
  return (
    <section aria-label="You’ll need" className="step-tools divider-top">
      <p className="eyebrow text-muted-foreground">You’ll need</p>
      <ul>{children}</ul>
    </section>
  )
}

export function StepTool({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="step-tool">
      {icon}
      {children}
    </li>
  )
}

export function StepTip({ children }: { children: React.ReactNode }) {
  return (
    <aside aria-label="Tip" className="step-tip">
      <p className="eyebrow flex items-center gap-1.5 text-muted-foreground">
        <IconBulb aria-hidden />
        Tip
      </p>
      {children}
    </aside>
  )
}
