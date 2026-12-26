// The close-up only: shown in the bubble of the clip with the same number. sewn(t): how far the seam has come, mm, so that the big view keeps the same time.
import { mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, softAt } from '../blocks/machine.js'; import { run, dent } from '../blocks/row.js'; import { footAt } from '../blocks/bubble.js'; import { binding } from '../blocks/binding.js';
// the cloth is the one on the table: here it is turned all the time so that the seam comes towards us under the foot, with the edge to the right
export default async (kind, { arc, piece, LEN, Q, n = 40 }) => {
  const PI = Math.PI, Z = .62, M = await machine({ zoom: Z, up: 6, left: 0, plate: false }), tm = .75, b = binding(Q, tm), P = b.path(0, 0, PI, { n: 100 }), om = { ...cloths[kind](1280 * Z / 50), t: tm }, st = LEN / n, GO = 1.2, STOP = GO + n / 4.3, at = run(M, { go: GO, stop: STOP, n, st, pre: 0, fed: softAt }), ns = 150;
  const draw = (t) => { const r = at(t), s0 = LEN - r.feed, [ex, ey, a] = arc(s0), px = ex - Math.cos(a) * Q, py = ey - Math.sin(a) * Q, g = Math.atan2(-Math.sin(a), Math.cos(a)), C = Math.cos(g), N = Math.sin(g), put = (X, Y) => { const x = X - px, y = Y - py; return [x * C - y * N, ND + x * N + y * C]; }, on = (s, u = Q) => { const [x, y, q] = arc(cl(s, 0, LEN)); return put(x - Math.cos(q) * u, y - Math.sin(q) * u); };
    M.draw({ ...r.draw, lift: footAt(t, GO, STOP), fade: 54, cloth: (give) => { M.S.cloth(ns, 40, (i, j) => [...put(...piece(LEN * i / ns, j / 40)), -1.5 * tm], (i, j) => piece(LEN * i / ns, j / 40).slice(0, 2), { ...om, seed: 21 });
        M.S.cloth(ns * 2, 100, (i, j) => { const w = P[j], [x, y] = on(LEN * i / ns / 2, w[0]); return [x, y, w[1] - tm - dent(give, x, y) - .2 * Math.exp(-(((w[0] - Q) / .5) ** 2))]; }, (i, j) => [LEN * i / ns / 2, P[j][2]], { ...om, seed: 5, flip: true }); },
      stitches: [...Array(r.done)].map((_, i) => [on(LEN - i * st), on(LEN - (i + 1) * st), .1, .1]).filter(([a]) => Math.hypot(...a) < 90), last: on(LEN - r.done * st) }); return M.S.out; };
  return { dur: STOP + .6, GO, STOP, n, st, out: M.S.out, draw, sewn: (t) => at(t).feed };
};
