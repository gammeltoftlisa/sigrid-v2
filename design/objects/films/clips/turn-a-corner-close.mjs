// The close-up only: shown in the bubble of the clip with the same number, and lent to others through near().
// 42. The seam reaches the corner and the needle stops down in the cloth. The foot goes up, the cloth is turned round the needle, the foot goes down and the seam goes on.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, ST, EDGE, T, needleAt, fedAt, pace } from '../blocks/machine.js';
export default async () => {
  const zoom = .84, M = await machine({ zoom }), { S } = M, PRE = 5, A = 5, B = 6, DUR = 10, nx = 130, ny = 130, o = { t: T, ...cotton(1280 / 50) };
  const p1 = pace((t) => ss(0, .3, t) * (1 - .75 * ss(1.3, 2.05, t)), 2.05, A + .5), p2 = pace((t) => (.5 + .5 * ss(.2, .8, t)) * ss(0, .2, t) * (1 - .6 * ss(1.7, 2.1, t)), 2.1, B - .5), G1 = .8, G2 = 5.7;
  const phase = (t) => t < G2 ? p1(cl((t - G1) / 2.05) * 2.05) : A + .5 + p2(cl((t - G2) / 2.1) * 2.1);
  // the holes on the cloth, the corner is hole A
  const hole = (k) => k <= A ? [0, -k * ST] : [-(k - A) * ST, -A * ST], yB = -A * ST - EDGE, X0 = -80, Y1 = 80;
  return { dur: DUR, out: S.out, draw(t) { const c = phase(t), k = Math.floor(c + 1e-6), f = cl(fedAt(c) - k), a = hole(k), b = hole(k + 1), h = [mix(a[0], b[0], f), mix(a[1], b[1], f)], turn = seg(t, 3.5, 5.05) * Math.PI / 2, C = Math.cos(turn), N = Math.sin(turn), out = seg(t, 8.05, 9);
    const w = ([x, y]) => { const u = x - h[0], v = y - h[1]; return [u * C - v * N - 15 * out, u * N + v * C + ND - 13 * out]; }, done = M.laid(c);
    const layer = (z, d, seed, flip, give) => { const q = (i, j) => [mix(X0, EDGE + d, 1 - (1 - i / nx) ** 1.6), mix(yB - d, Y1, (j / ny) ** 1.6)]; S.cloth(nx, ny, (i, j) => { const [x, y] = w(q(i, j)); return [x, y, z - .5 * give * Math.exp(-(x * x + (y - ND) ** 2 + out * 99) / 1.5)]; }, q, { ...o, seed, flip }); };
    M.draw({ needle: needleAt(c), lift: 5.2 * (seg(t, 2.98, 3.4) - seg(t, 5.15, 5.55) + seg(t, 7.85, 8.15)), cloth: (give) => { layer(-.9 + T / 2, .45, 5, false, 0); layer(-T / 2, 0, 21, true, give); },
      stitches: [...Array(done + PRE)].map((_, i) => [w(hole(i - PRE)), w(hole(i - PRE + 1))]), last: w(hole(done)) }); } };
};
