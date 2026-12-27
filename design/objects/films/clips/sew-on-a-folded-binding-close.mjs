// The close-up only: shown in the bubble of the clip with the same number. The raw edges lie to the right, the binding's fold to the left. sewn(t): how far the seam has come, mm.
import { mix } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, softAt } from '../blocks/machine.js'; import { run, dent } from '../blocks/row.js'; import { footAt } from '../blocks/bubble.js'; import { trace, even } from '../blocks/section.js';
export default async (kind = 'cotton', { LEN = 95, n = 22, WD = 27, AL = 7, tone = .1 } = {}) => {
  const PI = Math.PI, Z = .74, M = await machine({ zoom: Z, up: 8, left: 2, plate: false }), T = .75, om = { ...cloths[kind](1280 * Z / 50), t: T }, st = (LEN - 1) / n, GO = 1.2, STOP = GO + n / 4.4, at = run(M, { go: GO, stop: STOP, n, st, pre: 0, fed: softAt }), hs = 4 * T, R = .56 * T, P = even(trace([0, 2.5 * T], 0, [[WD - PI * R / 2, 0], [PI * R, PI], [WD - PI * R / 2, 0]], .12), 170);
  const draw = (t) => { const s = at(t), far = ND + s.feed + .5, y = (j) => mix(Math.max(-110, far - LEN), Math.min(110, far), j / 90); M.draw({ ...s.draw, lift: footAt(t, GO, STOP), fade: 54, cloth: (give) => {
    for (const l of [0, 1]) M.S.cloth(80, 90, (i, j) => [mix(AL - 90, AL, i / 80), y(j), T * (l + .5) - hs], (i, j) => [i, y(j) - s.feed], { ...om, seed: 21 + l });
    M.S.cloth(170, 90, (i, j) => { const p = P[i], x = AL - p[0], v = y(j), up = p[2] > WD ? 1 : 0; return [x, v, p[1] - hs - up * (dent(give, x, v) + .22 * Math.exp(-((x / .5) ** 2)))]; }, (i, j) => [P[i][2] + 200, y(j) - s.feed], { ...om, ...cloths.cotton(1280 * Z / 50), t: T, seed: 5, tone }); } }); return M.S.out; };
  return { dur: STOP + .6, GO, STOP, n, st, LEN, out: M.S.out, draw, sewn: (t) => at(t).feed / ((n) * st) };
};
