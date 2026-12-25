// 77. A thin cloth is laid between: the iron goes in calm rounds on it, pressed against it, and the cloth is taken away. Under it the fabric is smooth.
import { Studio, seg, mix, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { ironing } from '../blocks/iron.js'; import { crumple } from '../blocks/crumple.js'; import { hold, rip, air } from '../blocks/drape.js';
export default async (kind = 'cotton') => {
  const MM = 268, px = 1280 / MM, S = new Studio({ mm: MM, sh: .24, ky: .64, kz: 1, cx: 0, cy: 12, at: [0, 0, 0], reach: 240, soft: 44 }), c = cloths[kind](px), D = { ...cloths.cotton(px), t: .7, flip: true }, I = await ironing(S), X = 104, Y = 74, B = 78, H = 58, nx = 120, ny = 90, P = I.rounds({ A: 3.1, B: 6.2, x0: 58, x1: -62, N: 3, rx: 16, ry: 40, h0: 2.4, L: 46, D: 42 });
  return { dur: 9.8, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const F = P.flat(t), G = P.give(t), N = P.ahead(t), still = (x, y) => (crumple(x, y) + N(x, y)) * (1 - F(x, y)), low = (x, y) => G(x, y);
    S.cloth(nx, ny, (i, j) => { const x = mix(-X, X, i / nx), y = mix(-Y, Y, j / ny); return [x, y, c.t / 2 + still(x, y) + low(x, y)]; }, (i, j) => [mix(-X, X, i / nx), mix(-Y, Y, j / ny)], { ...c, seed: 5 });
    // rolled out from the left as in clip 86, and taken off the same way back
    const go = seg(t, .75, 2.3) - seg(t, 7.0, 8.4); if (t > .75 && t < 8.4) { const inn = 1 - ss(0, .3, go), w = air(go), rows = Array.from({ length: ny + 1 }, (_, j) => { const v = j / ny, run = mix(-10, 2 * B + 90, go) - 6 * w * (hold(v) - .5), pts = [], R = 1 / (1 + .08 * w * rip(v)); let x = -B - 250 * inn, h = 24 * (1 - ss(.1, .55, go)); pts.push([x, h]); for (let i = 1; i <= nx; i++) { const d = (i - .5) / nx * 2 * B - run, a = 3.02 * ss(0, 58, d * R); x += Math.cos(a) * 2 * B / nx; h += Math.sin(a) * 2 * B / nx; pts.push([x, h]); } return pts; });
      S.cloth(nx, ny, (i, j) => { const [a, z] = rows[j][i], b = mix(-H, H, j / ny); return [a, b, c.t + .8 + z + still(a, b) * .96 + low(a, b)]; }, (i, j) => [mix(-B, B, i / nx), mix(-H, H, j / ny)], { ...D, seed: 11 }); }
    P.put(t); S.render(); S.flush(); S.fade(26); } };
};
