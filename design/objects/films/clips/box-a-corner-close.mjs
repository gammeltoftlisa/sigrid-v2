// The close-up only: shown in the bubble of the clip with the same number. sewn(t): how far the seam has come, mm, so that the big view keeps the same time.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, needleAt, softAt as fedAt, pace } from '../blocks/machine.js';
// cut: how much of the point is already cut away, mm
export default async ({ cut = .01 } = {}) => {
  // the point lies to the right and the seams run in under the foot, where they meet
  const D = 27, AL = 6, n = 17, ST = 3.1, M = await machine({ zoom: .66, up: 3, plate: false }), GO = 1.2, STOP = 5.2, p = pace((t) => ss(-.05, .4, t) * (1 - .4 * ss(STOP - GO - .5, STOP - GO, t)), STOP - GO, n), om = { t: .7, ...cotton(1280 / 76) }, C0 = ND - n * ST / 2, groove = (m) => -.5 * Math.exp(-((m / .7) ** 2));
  const draw = (t) => { const c = p(cl(t - GO, 0, STOP - GO)), feed = fedAt(c) * ST, done = M.laid(c), y = (k) => ND + feed - k * ST, T = M.S, over = (v) => .9 * ss(AL + 1, AL - .4, Math.abs(v - C0));
    M.draw({ needle: needleAt(c), lift: 5 * (1 - seg(t, .4, 1) + seg(t, STOP + .1, STOP + .5)), fade: 60, cloth: () => { const n = 70, d = (i) => mix(130, cut, (i / n)), G = (h) => (i, j) => { const q = d(i), m = (j / 60 * 2 - 1) * Math.min(q, 110); return [D - q, C0 + feed + m, h + (h > -1 ? groove(m) : 0)]; }, uv = (i, j) => [d(i), (j / 60 * 2 - 1) * Math.min(d(i), 110)];
      T.cloth(n, 60, G(-1.5), uv, { ...om, seed: 5 }); T.cloth(n, 60, G(-.6), uv, { ...om, seed: 21 });
      for (const s of [-1, 1]) T.cloth(n, 8, (i, j) => { const k = s < 0 ? 1 - j / 8 : j / 8, m = s * k * Math.min(AL, d(i) * .7); return [D - d(i), C0 + feed + m, .15 - .75 * Math.pow(1 - k, 3)]; }, (i, j) => [d(i), s * (60 + j)], { ...om, seed: 30 + s }); },
      stitches: [...Array(done)].map((_, i) => { const a = y(i), b = y(i + 1); return [[0, a], [0, b], 0, .3 + over((a + b) / 2 - feed)]; }), last: [0, Math.min(ND + ST, y(done))] }); return T.out; };
  return { dur: STOP + .6, GO, STOP, out: M.S.out, draw, sewn: (t) => fedAt(p(cl(t - GO, 0, STOP - GO))) * ST };
};
