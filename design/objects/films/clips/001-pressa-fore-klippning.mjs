// 1. Creased cloth. The iron is set down, lifted and set down beside: where it has stood the cloth is smooth. It is never slid.
import { Studio, mix } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { tool } from '../blocks/tool.js'; import { crumple, presses } from '../blocks/crumple.js';
export default async (kind = 'cotton') => {
  const MM = 300, S = new Studio({ mm: MM, sh: .22, ky: .64, kz: 1, cx: 0, cy: 14, at: [0, 0, 0], reach: 260, soft: 44 }), c = cloths[kind](1280 / MM), iron = await tool(S, 'iron'), X = 122, Y = 76, nx = 170, ny = 110, P = presses([[-78, 1.4], [0, 3.05], [78, 4.7]], { stand: .8, from: 260, wide: 84 });
  return { dur: 7.6, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    S.cloth(nx, ny, (i, j) => { const x = mix(-X, X, i / nx), y = mix(-Y, Y, j / ny); return [x, y, c.t / 2 + crumple(x, y) * (1 - P.flat(t, x))]; }, (i, j) => [mix(-X, X, i / nx), mix(-Y, Y, j / ny)], { ...c, seed: 5 });
    const q = P.at(t); if (q.on) iron.put(-14, q.x + 30, q.h + 1.6, [80, 98.5], 1.12); S.render(); S.flush(); S.fade(26); } };
};
