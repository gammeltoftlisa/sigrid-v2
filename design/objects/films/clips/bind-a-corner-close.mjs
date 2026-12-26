// The close-up only: shown in the bubble of the clip with the same number. sewn(t): how far the seam has come, mm, so that the big view keeps the same time.
import { mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, softAt } from '../blocks/machine.js'; import { run, dent } from '../blocks/row.js'; import { footAt } from '../blocks/bubble.js'; import { binding } from '../blocks/binding.js';
// the first seam stops one allowance from the corner; second: true, the next one, that starts from the edge by the fold
export default async (kind = 'cotton', { second = false, LEN = 100, Q = 11, n = 19 } = {}) => {
  const PI = Math.PI, Z = .66, M = await machine({ zoom: Z, up: 8, left: 2, plate: false }), tm = .75, q = Q - 2, bm = binding(q, tm), G = bm.path(0, 0, PI, { n: 100 }), om = { ...cloths[kind](1280 * Z / 50), t: tm }, st = (second ? LEN - 1 : LEN - Q) / n, GO = 1.2, STOP = GO + n / 4.3, at = run(M, { go: GO, stop: STOP, n, st, pre: 0, fed: softAt });
  const draw = (t) => { const s = at(t), far = ND + s.feed + .4, top = Math.min(110, far), low = Math.max(-120, far - LEN), k = second ? 1 : 0; M.draw({ ...s.draw, lift: footAt(t, GO, STOP), fade: 54, cloth: (give) => {
      M.S.cloth(60, 90, (i, j) => [mix(-80, q, i / 60), mix(low, top, j / 90), -(k ? 3.6 : 1.5) * tm], (i, j) => [i, mix(low, top, j / 90) - s.feed], { ...om, seed: 21 });
      // the fold of the binding lies along the edge that is furthest away; under it the strip that comes from the side
      if (k && far < 110) M.S.cloth(60, 60, (i, j) => [mix(-80, q, i / 60), far - bm.c3 * j / 60, -2.6 * tm], (i, j) => [i, j], { ...om, seed: 6 });
      const y0 = k ? low : -120; M.S.cloth(100, 110, (i, j) => { const x = q - G[i][0], y = mix(y0, top, j / 110), rim = k * ss(1.2, 0, far - y); return [x, y, G[i][1] - tm - dent(give, x, y) - .7 * tm * rim * rim]; }, (i, j) => [G[i][2], mix(y0, top, j / 110) - s.feed], { ...om, seed: 5 }); } }); return M.S.out; };
  return { dur: STOP + .6, GO, STOP, n, st, out: M.S.out, draw, sewn: (t) => at(t).feed };
};
