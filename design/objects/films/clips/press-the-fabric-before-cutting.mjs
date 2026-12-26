// 1. Creased cloth. The iron is set down and goes in calm rounds, pressed against the cloth the whole time. Wherever the sole has been the cloth is smooth, and stays so behind it. It reaches every edge and corner: at the end all of the cloth lies flat.
import { Studio, mix } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { ironing } from '../blocks/iron.js'; import { crumple } from '../blocks/crumple.js';
export default async (kind = 'cotton') => {
  const MM = 316, S = new Studio({ mm: MM, sh: .22, ky: .64, kz: 1, cx: -4, cy: 20, at: [0, 0, 0], reach: 280, soft: 44 }), c = cloths[kind](1280 / MM), X = 122, Y = 76, nx = 170, ny = 110, P = (await ironing(S)).strokes({ A: 1.7, B: 7.9, x0: 98, x1: -98, y0: 54, L: 48, D: 46 });
  return { dur: 9.8, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const F = P.flat(t), G = P.give(t), N = P.ahead(t);
    S.cloth(nx, ny, (i, j) => { const x = mix(-X, X, i / nx), y = mix(-Y, Y, j / ny); return [x, y, c.t / 2 + (crumple(x, y) + N(x, y)) * (1 - F(x, y)) + G(x, y)]; }, (i, j) => [mix(-X, X, i / nx), mix(-Y, Y, j / ny)], { ...c, seed: 5 });
    P.put(t); S.render(); S.flush(); S.fade(26); } };
};
