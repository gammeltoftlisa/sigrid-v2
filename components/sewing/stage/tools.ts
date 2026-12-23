import type { ToolId, V2 } from './scene'

/**
 * The tools, drawn the way the interface draws: a white body with a 1.5px ink line, round ends, seen from above.
 * Each is drawn at its working point (the scissors' cut, the needle, the iron's tip), pointing the way it moves,
 * always the same size on screen. `working` is true while it's at work: the scissors snip, the needle goes up
 * and down.
 */

type Ctx = CanvasRenderingContext2D

function style(ctx: Ctx, ink: string, paper: string) {
  ctx.strokeStyle = ink
  ctx.fillStyle = paper
  ctx.lineWidth = 1.5
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
}

/** A soft shadow under what's held a little above the table */
function lifted(ctx: Ctx, on: boolean) {
  ctx.shadowColor = on ? 'rgba(20,16,12,.18)' : 'transparent'
  ctx.shadowBlur = on ? 10 : 0
  ctx.shadowOffsetX = on ? 4 : 0
  ctx.shadowOffsetY = on ? 6 : 0
}

function both(ctx: Ctx, path: Path2D) {
  lifted(ctx, true)
  ctx.fill(path)
  lifted(ctx, false)
  ctx.stroke(path)
}

/** Fabric scissors: the blades meet at the cut, opening and closing as they go */
function scissors(ctx: Ctx, clock: number, working: boolean) {
  const open = working ? 0.5 + 0.5 * Math.sin(clock * 9) : 0.6
  const spread = 0.05 + open * 0.13
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(-46, 0)
    ctx.rotate(side * spread)
    const blade = new Path2D()
    // A long blade from the pivot to its point, the edge straight, the back curved
    blade.moveTo(0, 0)
    blade.lineTo(52, side * 0.5)
    blade.quadraticCurveTo(30, side * 6.5, 0, side * 5)
    blade.closePath()
    both(ctx, blade)
    // The handle, a loop behind the pivot
    const handle = new Path2D()
    handle.moveTo(0, side * 2)
    handle.quadraticCurveTo(-8, side * 3, -14, side * 8)
    handle.ellipse(-26, side * 12, 13, 8, side * 0.35, 0, Math.PI * 2)
    both(ctx, handle)
    const hole = new Path2D()
    hole.ellipse(-26, side * 12, 8, 4.5, side * 0.35, 0, Math.PI * 2)
    ctx.stroke(hole)
    ctx.restore()
  }
  const pivot = new Path2D()
  pivot.arc(-46, 0, 2.2, 0, Math.PI * 2)
  ctx.stroke(pivot)
}

/** The machine's presser foot, from above: two toes either side of the needle, the shank behind */
function foot(ctx: Ctx, clock: number, working: boolean, narrow: boolean, ink: string) {
  const w = narrow ? 9 : 18
  const shank = new Path2D()
  shank.roundRect(-30, -5, 22, 10, 3)
  both(ctx, shank)
  const body = new Path2D()
  if (narrow) {
    // A zip foot: one narrow toe beside the needle, so it sews close to the teeth
    body.roundRect(-14, -w - 2, 28, w, 4)
  } else {
    body.moveTo(-14, -w / 2)
    body.lineTo(10, -w / 2)
    body.quadraticCurveTo(18, -w / 2, 18, -w / 2 + 5)
    body.lineTo(18, w / 2 - 5)
    body.quadraticCurveTo(18, w / 2, 10, w / 2)
    body.lineTo(-14, w / 2)
    body.closePath()
  }
  both(ctx, body)
  if (!narrow) {
    // The slot the needle goes through
    ctx.beginPath()
    ctx.moveTo(-8, 0)
    ctx.lineTo(12, 0)
    ctx.stroke()
  }
  // The needle, going up and down as it sews
  const down = working ? (Math.sin(clock * 22) > 0 ? 1 : 0) : 0
  ctx.beginPath()
  ctx.arc(0, 0, down ? 1.6 : 2.8, 0, Math.PI * 2)
  ctx.fillStyle = ink
  ctx.fill()
}

/** The iron's soleplate from above: pointed at the front, the handle along its back */
function iron(ctx: Ctx) {
  ctx.translate(-8, 0)
  const plate = new Path2D()
  plate.moveTo(14, 0)
  plate.bezierCurveTo(6, -14, -18, -22, -54, -20)
  plate.quadraticCurveTo(-60, -20, -60, -14)
  plate.lineTo(-60, 14)
  plate.quadraticCurveTo(-60, 20, -54, 20)
  plate.bezierCurveTo(-18, 22, 6, 14, 14, 0)
  plate.closePath()
  both(ctx, plate)
  const handle = new Path2D()
  handle.moveTo(-2, 0)
  handle.bezierCurveTo(-10, -8, -36, -9, -50, -7)
  handle.lineTo(-50, 7)
  handle.bezierCurveTo(-36, 9, -10, 8, -2, 0)
  ctx.stroke(handle)
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.arc(-20 - i * 9, 13 - i * 0.5, 1, 0, Math.PI * 2)
    ctx.stroke()
  }
}

/** A hand needle with its thread trailing behind, dipping in and out of the cloth */
function handNeedle(ctx: Ctx, clock: number, working: boolean, ink: string) {
  const dip = working ? Math.sin(clock * 5) * 5 : 0
  ctx.translate(0, dip)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(-38, 0)
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.ellipse(-34, 0, 3, 1.4, 0, 0, Math.PI * 2)
  ctx.stroke()
  // The thread, from the eye back over the work
  ctx.beginPath()
  ctx.moveTo(-34, 0)
  ctx.bezierCurveTo(-56, -dip * 2 - 18, -80, 20, -104, 6)
  ctx.strokeStyle = ink
  ctx.lineWidth = 1
  ctx.stroke()
}

/** Tailor's chalk: a flat wedge, its edge on the line */
function chalk(ctx: Ctx) {
  const c = new Path2D()
  c.moveTo(2, 0)
  c.lineTo(-24, -14)
  c.lineTo(-30, -4)
  c.lineTo(-30, 4)
  c.lineTo(-24, 14)
  c.closePath()
  both(ctx, c)
}

export function drawTool(ctx: Ctx, tool: ToolId, x: number, y: number, heading: number, clock: number, working: boolean, alpha: number, ink: string, paper: string) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  ctx.rotate(heading)
  style(ctx, ink, paper)
  if (tool === 'scissors') scissors(ctx, clock, working)
  else if (tool === 'machine') foot(ctx, clock, working, false, ink)
  else if (tool === 'zip-foot') foot(ctx, clock, working, true, ink)
  else if (tool === 'iron') iron(ctx)
  else if (tool === 'hand-needle') handNeedle(ctx, clock, working, ink)
  else if (tool === 'chalk') chalk(ctx)
  ctx.restore()
}

/** A pin pushed in through the layers: the shaft goes in, the round head stays on top */
export function drawPin(ctx: Ctx, x: number, y: number, angle: number, inK: number, alpha: number, ink: string, paper: string) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  ctx.rotate((angle * Math.PI) / 180)
  style(ctx, ink, paper)
  const len = 26
  // Going in: the pin slides in from further out
  const off = (1 - inK) * 14
  ctx.beginPath()
  ctx.moveTo(-len / 2 + off, 0)
  ctx.lineTo(len / 2 + off, 0)
  ctx.lineWidth = 1.2
  ctx.stroke()
  ctx.lineWidth = 1.5
  const head = new Path2D()
  head.arc(-len / 2 + off, 0, 4, 0, Math.PI * 2)
  lifted(ctx, true)
  ctx.fillStyle = ink
  ctx.fill(head)
  lifted(ctx, false)
  ctx.restore()
}

/** A ruler lying along a line on the table, its ticks towards it: drawn on the table, so it's in perspective */
export function drawRuler(ctx: Ctx, project: (x: number, y: number, z: number) => [number, number], p0: V2, p1: V2, alpha: number, ink: string, paper: string) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1]
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len, uy = dy / len
  // It lies just beside the line, on the outside
  const nx = -uy, ny = ux
  const ext = 2
  const a: V2 = [p0[0] - ux * ext, p0[1] - uy * ext]
  const b: V2 = [p1[0] + ux * ext, p1[1] + uy * ext]
  const width = 3.2
  const corners = [a, b, [b[0] + nx * width, b[1] + ny * width], [a[0] + nx * width, a[1] + ny * width]].map((q) => project(q[0], q[1], 0.25))
  ctx.save()
  ctx.globalAlpha = alpha
  style(ctx, ink, paper)
  const body = new Path2D()
  corners.forEach(([x, y], i) => (i ? body.lineTo(x, y) : body.moveTo(x, y)))
  body.closePath()
  both(ctx, body)
  ctx.lineWidth = 1
  const total = len + ext * 2
  for (let d = 0; d <= total; d += 1) {
    const q: V2 = [a[0] + ux * d, a[1] + uy * d]
    const long = Math.round(d) % 5 === 0 ? 1.2 : 0.6
    const [x0, y0] = project(q[0], q[1], 0.25)
    const [x1, y1] = project(q[0] + nx * long, q[1] + ny * long, 0.25)
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.lineTo(x1, y1)
    ctx.stroke()
  }
  ctx.restore()
}
