// 45. The cloth's edge runs along the guide on the foot's right side, and the stitches close round it. Last the cloth is drawn towards us.
import { seg, mix, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, T, needleAt, fedAt, pace } from '../blocks/machine.js'; import { sideAt, leg } from '../blocks/zigzag.js';
export default async () => {
  const M = await machine({ foot: 'overlock' }), { S } = M, N = 15, L = 1.75, GO = 1.2, STOP = 5.6, DUR = 8.2, EDGE = 2.5, IN = -2.3, OUT = 2.95, near = -90, far = 120, ny = 120, nx = 130, o = { t: T, ...cotton(1280 / 50) };
  const side = (k) => k % 2 ? OUT : IN, phase = pace((t) => (.4 + .6 * ss(GO + .9, GO + 2, t)) * ss(GO - .05, GO + .25, t) * (1 - .7 * ss(STOP - .7, STOP - .05, t)) * (t < STOP), DUR, N);
  return { dur: DUR, out: S.out, draw(t) { const c = phase(t), feed = fedAt(c) * L, done = M.laid(c), off = 19 * seg(t, 5.95, 7), y = (k) => ND + feed - k * L - off, sw = sideAt(c, side), hole = (k) => [k % 2 ? EDGE + .3 : IN, y(k)], into = side(Math.floor(c)) === IN;
    M.draw({ needle: needleAt(c), swing: sw, deep: into ? 0 : -T, lift: 5.2 * (1 - seg(t, .35, .9) + seg(t, 5.6, 6)), cloth: (give) => S.cloth(nx, ny, (i, j) => { const x = mix(EDGE, -60, (i / nx) ** 1.5), v = mix(near, far, j / ny), p = v + feed - off; return [x, p, -T / 2 - (into ? .5 * give * Math.exp(-((x - IN) ** 2 + (p - ND) ** 2) / 1.5) : 0)]; }, (i, j) => [mix(EDGE, -60, (i / nx) ** 1.5), mix(near, far, j / ny)], { ...o, seed: 21, flip: true }),
      stitches: [...Array(done + 24)].map((_, i) => leg(hole(i - 24), hole(i - 23), EDGE)), last: hole(done).concat(done % 2 ? -.3 : 0) }); } };
};
