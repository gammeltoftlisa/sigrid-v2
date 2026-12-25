// 86. The cloth lies wrong side up. The interfacing is laid on it with its glue dots down. The iron goes slowly over all of it, pressed against it.
// Last a corner is lifted: they have become one.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { ironing, calm } from '../blocks/iron.js'; import { hold, rip, air } from '../blocks/drape.js'; import { drape } from '../blocks/drape.js';
export default async () => {
  const MM = 268, px = 1280 / MM, S = new Studio({ mm: MM, sh: .24, ky: .64, kz: 1, cx: 0, cy: 12, at: [0, 0, 0], reach: 240, soft: 44 }), C = cloths.cotton(px), I = cloths.interfacing(px), I2 = await ironing(S), nx = 110, ny = 80, X = 104, Y = 76, B = 97, D = 69, PI = Math.PI;
  const F = [.75, 2.75], P = I2.strokes({ A: 3.3, B: 6.9, x0: 62, x1: -60, N: 2, y0: 32, h0: 2.2, L: 46, D: 42 });
  const Z = 7.75;
  const K = calm(10.6, [[2.7, 7.5, 1.25]], 1.04); return { dur: K.dur, out: S.out, draw(q0) { const t = K.at(q0);  S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    // fused where the iron has stood: flat and close; before that it lies loosely
    const flat = P.flat(t), G = P.give(t), k = seg(t, Z, Z + .95) - seg(t, Z + 1.6, Z + 2.3) * .0;
    const peel = (p) => { if (k <= 0) return p; const n = [.74, -.67], f0 = -(X * n[0] + Y * -n[1]); return drape(p, [-n[0], -n[1]], f0 + 66 * k, 9, { u: .15 + .5 * k, v0: -110, v1: 110, one: true, lead: 10, sink: .5, T: 2 }); };
    S.cloth(nx, ny, (i, j) => peel([mix(-X, X, i / nx), mix(-Y, Y, j / ny), C.t / 2 + G(mix(-X, X, i / nx), mix(-Y, Y, j / ny))]), (i, j) => [mix(-X, X, i / nx), mix(-Y, Y, j / ny)], { ...C, seed: 5, flip: true });
    // its left side is set down first, the rest bent back so that the glue dots show, and rolled out to the right
    if (t > F[0]) { const u = seg(t, ...F), inn = seg(t, F[0], 1.75), go = seg(t, 1.45, F[1]), w = air(go), rows = Array.from({ length: ny + 1 }, (_, j) => { const v = j / ny, run = mix(16, 2 * B + 90, go) - 6 * w * (hold(v) - .5), pts = [], R = 1 / (1 + .08 * w * rip(v)); let x = -B - 270 * (1 - inn), h = 26 * (1 - seg(t, 1.05, 1.8)); pts.push([x, h]); for (let i = 1; i <= nx; i++) { const d = (i - .5) / nx * 2 * B - run, a = 3.02 * ss(0, 62, d * R); x += Math.cos(a) * 2 * B / nx; h += Math.sin(a) * 2 * B / nx; pts.push([x, h]); } return pts; });
      S.cloth(nx, ny, (i, j) => { const [a, z] = rows[j][i], b = mix(-D, D, j / ny), loose = (1 - flat(a, b)) * (.35 + .5 * Math.sin(i * .17 + 1) * Math.sin(j * .15)) * ss(0, .3, u); return peel([a, b, C.t + I.t / 2 + z + Math.max(0, loose) + G(a, b)]); }, (i, j) => [mix(-B, B, i / nx), mix(-D, D, j / ny)], { ...I, seed: 11, flip: true }); }
    P.put(t); S.render(); S.flush(); S.fade(26); } };
};
