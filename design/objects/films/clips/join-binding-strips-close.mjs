// The close-up only: shown in the bubble of the clip with the same number. sewn(t): how far the seam has come, mm, so that the big view keeps the same time.
import { mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, softAt } from '../blocks/machine.js'; import { run, dent } from '../blocks/row.js'; import { footAt } from '../blocks/bubble.js';
// the seam comes towards us over the strips' corners, with the one to be cut off to the right. place: where a strip lies on the table
export default async (kind, { place, L, W, LONG, n = 13 }) => {
  const Z = .74, M = await machine({ zoom: Z, up: 8, left: 0, plate: false }), tm = .75, om = { ...cloths[kind](1280 * Z / 50), t: tm }, st = 2 * L / n, GO = 1.2, STOP = GO + n / 3.9, at = run(M, { go: GO, stop: STOP, n, st, pre: 0, fed: softAt });
  const draw = (t) => { const s = at(t), yc = ND + s.feed - L; M.draw({ ...s.draw, lift: footAt(t, GO, STOP), fade: 54, cloth: (give) => { for (const k of [0, 1]) M.S.cloth(80, 60, (i, j) => { const sL = LONG * (i / 80) ** 1.4, w = W * (k ? 1 - j / 60 : j / 60), p = place[k](sL, w), x = -p[1], y = yc + p[0], h = (k ? -.5 : -1.5) * tm; return [x, y, h - dent(give, x, y)]; }, (i, j) => [LONG * (i / 80) ** 1.4 + 200 * k, W * (k ? 1 - j / 60 : j / 60)], { ...om, seed: k ? 21 : 5, flip: k === 0 }); } }); return M.S.out; };
  return { dur: STOP + .6, GO, STOP, n, st, out: M.S.out, draw, sewn: (t) => at(t).feed };
};
