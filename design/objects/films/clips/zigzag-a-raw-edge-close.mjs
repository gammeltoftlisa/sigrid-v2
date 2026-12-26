// The close-up only: shown in the bubble of the clip with the same number, and lent to others through near().
// 44. The needle goes down in the cloth, then just outside its edge, so that the thread lies round the edge. Last the cloth is drawn towards us and shows the even row.
import { seg, mix, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, T, needleAt, fedAt, pace } from '../blocks/machine.js'; import { sideAt, leg } from '../blocks/zigzag.js';
// fresh: from the very end of the edge, nothing sewn yet
export default async (kind, { fresh = false } = {}) => {
  const M = await machine({  }), { S } = M, N = fresh ? 27 : 15, L = 1.75, GO = 1.2, STOP = 5.6, DUR = 8.2, EDGE = 1.7, IN = -2.3, OUT = 2.35, near = fresh ? -130 : -90, far = fresh ? ND + 3 : 120, ny = 120, nx = 130, o = { t: T, ...cotton(1280 / 50) };
  const side = (k) => k % 2 ? OUT : IN, phase = pace((t) => (.4 + .6 * ss(GO + .9, GO + 2, t)) * ss(GO - .05, GO + .25, t) * (1 - .7 * ss(STOP - .7, STOP - .05, t)) * (t < STOP), DUR, N);
  return { dur: DUR, out: S.out, draw(t) { const c = phase(t), feed = fedAt(c) * L, done = M.laid(c), off = 19 * seg(t, 5.95, 7), y = (k) => ND + feed - k * L - off, sw = sideAt(c, side), hole = (k) => [k % 2 ? EDGE + .3 : IN, y(k)], into = side(Math.floor(c)) === IN;
    M.draw({ needle: needleAt(c), swing: sw, deep: into ? 0 : -T, lift: 5.2 * (1 - seg(t, .35, .9) + seg(t, 5.6, 6)), cloth: (give) => S.cloth(nx, ny, (i, j) => { const x = mix(EDGE, -60, (i / nx) ** 1.5), v = mix(near, far, j / ny), p = v + feed - off; return [x, p, -T / 2 - (into ? .5 * give * Math.exp(-((x - IN) ** 2 + (p - ND) ** 2) / 1.5) : 0)]; }, (i, j) => [mix(EDGE, -60, (i / nx) ** 1.5), mix(near, far, j / ny)], { ...o, seed: 21, flip: true }),
      stitches: [...Array(done + (fresh ? 0 : 24))].map((_, i) => { const k = fresh ? i : i - 24; return leg(hole(k), hole(k + 1), EDGE); }), last: hole(done).concat(done % 2 ? -.3 : 0) }); } };
};
