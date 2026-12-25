// 86. The cloth lies wrong side up. The interfacing is laid on it with its glue dots down. The iron is set down, stands still, is lifted and set down beside.
// Last a corner is lifted: they have become one.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { tool } from '../blocks/tool.js'; import { over } from '../blocks/turn.js';
export default async () => {
  const MM = 268, px = 1280 / MM, S = new Studio({ mm: MM, sh: .24, ky: .64, kz: 1, cx: 0, cy: 12, at: [0, 0, 0], reach: 240, soft: 44 }), C = cloths.cotton(px), I = cloths.interfacing(px), iron = await tool(S, 'iron'), nx = 110, ny = 80, X = 104, Y = 76, B = 97, D = 69, PI = Math.PI;
  const F = [.75, 2.9], SP = [[-34, 3.35], [40, 5.0]]; // where the iron is set down (x) and when
  const at = (t) => { const a = SP[0][1], b = SP[1][1], on = seg(t, a - .55, a), hop = seg(t, a + 1.15, b), off = seg(t, b + 1.15, b + 1.9); return { x: mix(-34, 40, hop) + 230 * (1 - on) + 200 * off, h: 60 * (1 - on) + 15 * Math.sin(PI * hop) + 60 * off, on: t > a - .6 && off < 1 }; };
  const Z = 7.05;
  return { dur: 10, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    // fused where the iron has stood: flat and close; before that it lies loosely
    const flat = (x) => Math.max(seg(t, 3.35, 3.6) * (1 - ss(20, 62, x + 34)), seg(t, 5, 5.3)), k = seg(t, Z, Z + .95) - seg(t, Z + 1.6, Z + 2.3) * .0;
    const peel = (p) => { if (k <= 0) return p; const n = [.74, -.67], f0 = -(X * n[0] + Y * -n[1]); return over(p, [-n[0], -n[1]], f0 + 66 * k, 9); };
    S.cloth(nx, ny, (i, j) => peel([mix(-X, X, i / nx), mix(-Y, Y, j / ny), C.t / 2]), (i, j) => [mix(-X, X, i / nx), mix(-Y, Y, j / ny)], { ...C, seed: 5, flip: true });
    // its left side is set down first, the rest bent back so that the glue dots show, and rolled out to the right
    if (t > F[0]) { const u = seg(t, ...F), inn = seg(t, F[0], 1.75), run = mix(16, 2 * B + 90, seg(t, 1.45, F[1])), pts = []; let x = -B - 270 * (1 - inn), h = 26 * (1 - seg(t, 1.05, 1.8)); pts.push([x, h]); for (let i = 1; i <= nx; i++) { const d = (i - .5) / nx * 2 * B - run, a = 3.02 * ss(0, 62, d); x += Math.cos(a) * 2 * B / nx; h += Math.sin(a) * 2 * B / nx; pts.push([x, h]); }
      S.cloth(nx, ny, (i, j) => { const [a, z] = pts[i], b = mix(-D, D, j / ny), loose = (1 - flat(a)) * (.35 + .5 * Math.sin(i * .17 + 1) * Math.sin(j * .15)) * ss(0, .3, u); return peel([a, b, C.t + I.t / 2 + z + Math.max(0, loose)]); }, (i, j) => [mix(-B, B, i / nx), mix(-D, D, j / ny)], { ...I, seed: 11, flip: true }); }
    const q = at(t); if (q.on) iron.put(-22, q.x + 30, q.h + 2, [80, 98.5], 1.12); S.render(); S.flush(); S.fade(26); } };
};
