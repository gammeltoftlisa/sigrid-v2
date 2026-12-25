// 105. The seam along a zip nears the pull. The machine stops with the needle down, the foot goes up, the pull is drawn past, the foot goes down and the seam goes on.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, ST, needleAt, fedAt, pace } from '../blocks/machine.js'; import { zip } from '../blocks/zip.js';
export default async () => {
  const zoom = .74, M = await machine({ zoom, up: 3, left: -2, plate: false, foot: 'zip' }), { S } = M, DUR = 9.2, A = [.8, 3.1], B = [5.75, 7.6], N1 = 7.5, N2 = 5.5, X = 7.4, E = 2.4, px = 1280 / 68, o = { t: .6, ...cotton(px) };
  const p1 = pace((t) => ss(0, .3, t) * (1 - .75 * ss(1.5, 2.25, t)), A[1] - A[0], N1), p2 = pace((t) => (.25 + .75 * ss(.1, .5, t)) * (1 - .6 * ss(1.3, 1.85, t)), B[1] - B[0], N2);
  const near = -120, far = 130, nx = 70, ny = 60, Z = zip(S, { from: near - 60, to: far, px });
  return { dur: DUR, out: S.out, draw(t) { const c = p1(cl(t - A[0], 0, A[1] - A[0])) + p2(cl(t - B[0], 0, B[1] - B[0])), feed = fedAt(c) * ST, done = M.laid(c), y = (k) => ND + feed - k * ST;
    const lift = 5.2 * (seg(t, 3.3, 3.75) - seg(t, 5.2, 5.6)), at = mix(-52, ND + 14, seg(t, 3.85, 5.1)), map = (u, v, h) => [X + u, v + feed, -1 + h];
    M.draw({ needle: needleAt(c), lift, fade: 60, cloth: (give) => { Z.tape(map); Z.teeth(map, [1]); Z.slider(map, at);
      // on each side a cloth with its folded edge along the teeth: this side is being sewn, the other is done
      for (const s of [-1, 1]) S.cloth(nx, ny, (i, j) => { const w = Math.pow(i / nx, 1.8) * 95, x = X + s * (X - E + w), py = mix(near, far, j / ny); return [x, py, -.05 - .55 * Math.pow(1 - cl(w / .9), 2) - (s < 0 ? .5 * give * Math.exp(-(x * x + (py - ND) ** 2) / 1.5) : 0)]; }, (i, j) => [s * Math.pow(i / nx, 1.8) * 95 + s * 200, mix(near, far, j / ny) - feed], { ...o, seed: 21 + s, flip: s < 0 }); },
      stitches: [...Array(done + 22)].map((_, i) => [[0, y(i - 22)], [0, y(i - 21)], 0, .32]).concat([...Array(60)].map((_, i) => [[2 * X, y(i - 24)], [2 * X, y(i - 23)], 0, .32])), last: [0, Math.min(ND + ST, y(done))] }); } };
};
