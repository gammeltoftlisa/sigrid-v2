// 40. Three stitches forward, three back in the same holes, forward along the seam, and the same at the other end. Then the piece is drawn out and shows it.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, ST, EDGE, T, needleAt, fedAt, pace } from '../blocks/machine.js';
export default async () => {
  const zoom = .84, M = await machine({ zoom }), { S } = M, L = 8, D = [...Array(3).fill(1), ...Array(3).fill(-1), ...Array(L).fill(1), ...Array(3).fill(-1), ...Array(3).fill(1), 0], H = [0], N = D.length; D.forEach((d, k) => H.push(H[k] + d));
  const GO = 1.1, STOP = 7.75, DUR = 10, X = -52, Y1 = 3, Y0 = -L * ST - 3.4, nx = 90, ny = 90, o = { t: T, ...cotton(1280 / 50) };
  // slow where it turns, a little quicker in between
  const phase = pace((t) => ss(GO - .05, GO + .2, t) * (.8 + .5 * ss(GO + 2.3, GO + 3, t) * (1 - ss(STOP - 2.6, STOP - 2, t))) * (1 - .6 * ss(STOP - .4, STOP, t)) * (t < STOP), DUR, N);
  // the three passes lie side by side, a thread apart, in the same holes
  const pass = D.map((d, k) => k < 3 ? 0 : k < 6 ? 1 : k < 6 + L ? 2 : k < 9 + L ? 1 : 0), off = [.46, -.46, 0];
  return { dur: DUR, out: S.out, draw(t) { const c = phase(t), k = Math.min(N - 1, Math.floor(c)), at = H[k] + D[k] * (fedAt(c) - k), out = seg(t, 8.0, 8.95), dx = -17.5 * out, dy = -9 * out, y = (q) => ND + (at - q) * ST + dy, done = Math.min(N - 1, M.laid(c));
    const layer = (h, d, seed, flip, give) => S.cloth(ny, nx, (j, i) => { const px = mix(EDGE + d, X, i / nx), v = mix(Y0 - d, Y1 + d, j / ny), w = ND + at * ST + v; return [px + dx, w + dy, h - .5 * give * Math.exp(-(px * px + (w - ND) ** 2) / 1.5)]; }, (j, i) => [mix(Y0 - d, Y1 + d, j / ny), mix(EDGE + d, X, i / nx)], { ...o, seed, flip });
    M.draw({ needle: needleAt(c), lift: 5.2 * (1 - seg(t, .45, .9) + seg(t, 7.8, 8.1)), cloth: (give) => { layer(-.9 + T / 2, .45, 5, false, 0); layer(-T / 2, 0, 21, true, give); },
      stitches: [...Array(done)].map((_, i) => [[dx + off[pass[i]] * .8, y(H[i])], [dx + off[pass[i]] * .8, y(H[i + 1])], [.1, 0, .2][pass[i]]]), last: c > M.uE ? [dx, y(H[done])] : null }); } };
};
