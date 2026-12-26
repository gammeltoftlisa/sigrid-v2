// The close-up only: shown in the bubble of the clip with the same number, and lent to others through near().
// 47. A pressed seam, right side up. The foot's inner side follows the seam, and an even row of stitches is laid beside it, the same distance all the way.
// Last the foot goes up and the cloth is drawn towards us, so the finished row is seen.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, ST, T, needleAt, fedAt, pace } from '../blocks/machine.js';
// fresh: from the very end of the piece, nothing sewn yet
export default async (kind, { fresh = false } = {}) => {
  const M = await machine(), { S } = M, N = fresh ? 20 : 9, GO = 1.3, STOP = 5.6, DUR = 8.4, SEAM = 2.7, near = fresh ? -150 : -90, nx = 150, ny = 120, o = { t: T, ...cotton(1280 / 50) };
  const phase = pace((t) => (.4 + .6 * ss(GO + 1, GO + 2.2, t)) * ss(GO - .05, GO + .25, t) * (1 - .7 * ss(STOP - .7, STOP - .05, t)) * (t < STOP), DUR, N);
  // the seam is a soft narrow valley; the allowances are pressed to the side of the stitches, so the cloth lies a little higher there
  const lie = (x) => .5 * (1 - ss(SEAM - 1.1, SEAM + .1, x)) * ss(-9, -7, x) - .42 * Math.exp(-((x - SEAM) ** 2) / .35), xs = []; for (let i = 0; i <= nx; i++) { const u = i / nx; xs.push(u < .22 ? mix(-52, -4, u / .22) : u < .86 ? mix(-4, 9, (u - .22) / .64) : mix(9, 70, (u - .86) / .14)); }
  return { dur: DUR, out: S.out, draw(t) { const c = phase(t), feed = fedAt(c) * ST, far = fresh ? ND + 3 + feed : 120, off = 21 * seg(t, 5.95, 7), done = M.laid(c), y = (k) => ND + feed - k * ST;
    M.draw({ needle: needleAt(c), lift: 5.2 * (1 - seg(t, .35, .9) + seg(t, 5.6, 6)), cloth: (give) => { S.cloth(nx, ny, (i, j) => { const py = mix(near, far, j / ny); return [xs[i], py - off, -T / 2 + lie(xs[i]) - .5 * give * Math.exp(-(xs[i] ** 2 + (py - ND) ** 2 + off * 9) / 1.5)]; }, (i, j) => [xs[i] + (xs[i] > SEAM ? 40 : 0), mix(near, far, j / ny) - feed], { ...o, seed: 21 }); },
      stitches: [...Array(done + 11)].map((_, i) => i).filter((i) => !fresh || i >= 11).map((i) => [[0, y(i - 11) - off], [0, y(i - 10) - off], 0, .5]), last: [0, Math.min(ND + ST, y(done)) - off] }); } };
};
