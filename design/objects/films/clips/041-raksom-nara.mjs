// The close-up only: shown in the bubble of the clip with the same number, and lent to others through near().
// 41. The foot comes down, the needle goes down and up, and the cloth is fed when the needle is up. The cloth's edge follows the plate's line.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, ST, EDGE, T, needleAt, fedAt, pace } from '../blocks/machine.js';
export default async () => {
  const M = await machine(), { S } = M, N = 12, DOWN = .9, GO = 1.35, STOP = 8.3, DUR = 9.8, X = -27, near = -70, nx = 90, ny = 200, o = { t: T, ...cotton(1280 / 50) };
  // the machine starts slowly, finds its pace and slows down to a stop with the needle up
  const phase = pace((t) => (.34 + .66 * ss(GO + 1.6, GO + 3, t)) * ss(GO - .05, GO + .25, t) * (1 - .7 * ss(STOP - .7, STOP - .05, t)) * (t < STOP), DUR, N);
  return { dur: DUR, out: S.out, draw(t) { const c = phase(t), feed = fedAt(c) * ST, far = .3 + feed, done = M.laid(c), y = (k) => ND + feed - k * ST;
    // two layers, right sides together: the wrong side is up; the lower one shows just outside the edge
    const layer = (h, d, seed, flip, give) => S.cloth(ny, nx, (j, i) => { const px = mix(EDGE + d, X, i / nx), y = near + (far + d - near) * (j / ny); return [px, y, h - .5 * give * Math.exp(-(px * px + (y - ND) ** 2) / 1.5)]; }, (j, i) => [near + (far + d - near) * (j / ny) - feed, mix(EDGE + d, X, i / nx)], { ...o, seed, flip });
    M.draw({ needle: needleAt(c), lift: 5.2 * (1 - seg(t, .35, DOWN)), cloth: (give) => { layer(-.9 + T / 2, .45, 5, false, 0); layer(-T / 2, 0, 21, true, give); }, stitches: [...Array(done)].map((_, k) => [[0, y(k)], [0, y(k + 1)]]), last: c > M.uE ? [0, Math.min(ND + ST, y(done))] : null }); } };
};
