// 78. Two cloths just alike. On the left the iron is pushed to and fro, and the cloth is drawn askew with it, row by row. On the right it goes in calm rounds, pressed against the cloth: the cloth stays straight. Both are smooth all over at the end: only the threads tell them apart.
import { Studio, seg, mix, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { ironing, calm } from '../blocks/iron.js'; import { crumple } from '../blocks/crumple.js';
export default async (kind = 'cotton') => {
  const MM = 318, S = new Studio({ mm: MM, sh: 0, ky: .78, kz: 1, cx: 0, cy: 6, at: [0, 0, 0], reach: 280, soft: 44 }), c = cloths[kind](1280 / MM), X = 62, Y = 88, C = 76, nx = 90, ny = 90, SC = .8;
  // fine woven stripes, so that it shows where the threads go
  const stripes = S.print([-X, -Y, X, Y], 8, (g) => { g.globalAlpha = .2; for (let x = -X + 11.5; x < X; x += 11.2) g.fillRect(x - 1.3, -Y, 2.6, 2 * Y); });
  // left: quick rows to and fro, and each one takes the cloth with it: to the right, to the left, to the right
  const I = await ironing(S), LA = 1.5, LB = 4.3, ROW = [58, 0, -58], PULL = [11, -12, 12], Q = I.strokes({ A: LA, B: LB, x0: -C - 36, x1: -C + 36, N: 3, y0: 58, sc: SC, L: 56, D: 52, from: -200, to: -200 }), step = (LB - LA) / 3;
  const drag = (t, y) => PULL.reduce((v, d, k) => v + d * seg(t, LA + k * step + .1, LA + (k + 1) * step - .05) * Math.exp(-(((y - ROW[k]) / 30) ** 2)), 0);
  const P = I.strokes({ A: 5.3, B: 8.4, x0: C + 38, x1: C - 38, N: 3, y0: 61, sc: SC, L: 56, D: 52, from: 200, to: 200 });
  const K = calm(10.6, [[4.7, 8.9, 1.4]], 1.04); return { dur: K.dur, out: S.out, draw(q0) { const t = K.at(q0);  S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    const F0 = Q.flat(t), G0 = Q.give(t), N0 = Q.ahead(t);
    S.cloth(nx, ny, (i, j) => { const x = mix(-X, X, i / nx), y = mix(-Y, Y, j / ny), d = drag(t, y), px = x - C + d * (.72 + .28 * ss(-X, 10, x)), py = y + d * .1 * Math.sin((x + 10) / 46);
      return [px, py, c.t / 2 + (.55 * crumple(x, y) + .9 * N0(px, py)) * (1 - F0(x - C, y)) + G0(px, py)]; }, (i, j) => [mix(-X, X, i / nx), mix(-Y, Y, j / ny)], { ...c, seed: 5, print: stripes });
    const F = P.flat(t), G = P.give(t), N = P.ahead(t), f = (x, y) => F(x + C, y);
    S.cloth(nx, ny, (i, j) => { const x = mix(-X, X, i / nx), y = mix(-Y, Y, j / ny); return [x + C, y, c.t / 2 + (.55 * crumple(x, y) + .6 * N(x + C, y)) * (1 - f(x, y)) + G(x + C, y)]; }, (i, j) => [mix(-X, X, i / nx), mix(-Y, Y, j / ny)], { ...c, seed: 5, print: stripes });
    Q.put(t);
    P.put(t); S.render(); S.flush(); S.fade(20); } };
};
