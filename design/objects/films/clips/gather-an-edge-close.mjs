// The close-up only: shown in the bubble of the clip with the same number. sewn(t): how far the seam has come, so that the big view keeps the same time.
// first: the first of the two rows; otherwise the second, beside it
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, needleAt, fedAt, pace } from '../blocks/machine.js';
export default async (kind = 'cotton', first = false) => {
  const PI = Math.PI, Z = .8, M = await machine({ zoom: Z, plate: false }), T = .8, o = { ...cloths[kind](1280 * Z / 50), t: T }, ST = 6, n = 26, GO = 1.2, STOP = 6.6, GAP = 5, EDGE = first ? 6 : 11, p = pace((t) => ss(-.05, .3, t) * (1 - .4 * ss(STOP - GO - .5, STOP - GO, t)), STOP - GO, n);
  const sew = (t) => { const k = p(cl(t - GO, 0, STOP - GO)), feed = fedAt(k) * ST, done = M.laid(k), y = (i) => ND + feed - i * ST;
    M.draw({ needle: needleAt(k), lift: 5 * (1 - seg(t, .3, .9) + seg(t, STOP + .1, STOP + .5)), cloth: (give) => M.S.cloth(90, 120, (i, j) => { const x = mix(-75, EDGE, i / 90), v = mix(-60, y(0) + 1, j / 120); return [x, v, -T / 2 - .5 * give * Math.exp(-(x * x + (v - ND) ** 2) / 1.5)]; }, (i, j) => [mix(-75, EDGE, i / 90), mix(-60, y(0) + 1, j / 120) - feed], { ...o, seed: 5 }),
      stitches: [...(first ? [] : [...Array(n)].map((_, i) => [[GAP, y(i) - 1.4], [GAP, y(i + 1) - 1.4], .1, .12]).filter(([a]) => a[1] > -60)), ...[...Array(done)].map((_, i) => [[0, y(i)], [0, y(i + 1)], .1, .12])], last: [0, Math.min(ND + ST, y(done))] }); return M.S.out; };
  return { dur: STOP + .6, GO, STOP, out: M.S.out, draw: sew, sewn: (t) => fedAt(p(cl(t - GO, 0, STOP - GO))) / n };
};
