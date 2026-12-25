// 43. The cloth is turned a little all the time while it is fed, so that its curved edge meets the plate's line right at the foot. The seam becomes an even bow.
import { seg, mix, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, ST, EDGE, T, needleAt, fedAt, pace } from '../blocks/machine.js';
export default async () => {
  const zoom = .72, M = await machine({ zoom }), { S } = M, R = 46, N = 13, GO = 1.25, STOP = 7.4, DUR = 9, A = ST / R, na = 170, nr = 60, o = { t: T, ...cotton(1280 / 60) };
  const phase = pace((t) => (.45 + .55 * ss(GO + .8, GO + 2, t)) * ss(GO - .05, GO + .25, t) * (1 - .7 * ss(STOP - .7, STOP - .05, t)) * (t < STOP), DUR, N);
  return { dur: DUR, out: S.out, draw(t) { const c = phase(t), f = fedAt(c), done = M.laid(c), p = (r, a) => [r * Math.cos(a) - R, ND + r * Math.sin(a)];
    const layer = (h, d, seed, flip, give) => S.cloth(na, nr, (i, j) => { const [x, y] = p(mix(R + EDGE + d, 2, 1 - (1 - j / nr) ** 1.4), mix(1.95, -1.95, i / na)); return [x, y, h - .5 * give * Math.exp(-(x * x + (y - ND) ** 2) / 1.5)]; }, (i, j) => { const r = mix(R + EDGE + d, 2, 1 - (1 - j / nr) ** 1.4), a = mix(1.95, -1.95, i / na) - f * A; return [r * Math.cos(a), r * Math.sin(a)]; }, { ...o, seed, flip });
    M.draw({ needle: needleAt(c), lift: 5.2 * (1 - seg(t, .35, .9)), cloth: (give) => { layer(-.9 + T / 2, .45, 5, false, 0); layer(-T / 2, 0, 21, true, give); }, stitches: [...Array(done + 5)].map((_, k) => [p(R, (f - k + 5) * A), p(R, (f - k + 4) * A)]), last: p(R, Math.min(1, f - done) * A) }); } };
};
