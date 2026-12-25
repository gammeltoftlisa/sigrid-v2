// 77. A thin cloth is laid between: the iron is set down on it, lifted, and the cloth is taken away. Under it the fabric is smooth.
import { Studio, seg, mix, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { tool } from '../blocks/tool.js'; import { crumple, presses } from '../blocks/crumple.js'; import { over } from '../blocks/turn.js';
export default async (kind = 'cotton') => {
  const MM = 268, px = 1280 / MM, S = new Studio({ mm: MM, sh: .24, ky: .64, kz: 1, cx: 0, cy: 12, at: [0, 0, 0], reach: 240, soft: 44 }), c = cloths[kind](px), D = { ...cloths.cotton(px), t: .7, flip: true }, iron = await tool(S, 'iron'), X = 104, Y = 74, B = 78, H = 58, nx = 120, ny = 90, P = presses([[0, 3.1]], { stand: 1.1, wide: 210, from: 240 });
  return { dur: 8.2, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const still = (x, y) => crumple(x, y) * (1 - P.flat(t, x));
    S.cloth(nx, ny, (i, j) => { const x = mix(-X, X, i / nx), y = mix(-Y, Y, j / ny); return [x, y, c.t / 2 + still(x, y)]; }, (i, j) => [mix(-X, X, i / nx), mix(-Y, Y, j / ny)], { ...c, seed: 5 });
    // rolled out from the left as in clip 86, and taken off the same way back
    const go = seg(t, .75, 2.3) - seg(t, 5.35, 6.75); if (t > .75 && t < 6.75) { const run = mix(-10, 2 * B + 90, go), pts = [], inn = 1 - ss(0, .3, go); let x = -B - 250 * inn, h = 24 * (1 - ss(.1, .55, go)); pts.push([x, h]); for (let i = 1; i <= nx; i++) { const d = (i - .5) / nx * 2 * B - run, a = 3.02 * ss(0, 58, d); x += Math.cos(a) * 2 * B / nx; h += Math.sin(a) * 2 * B / nx; pts.push([x, h]); }
      S.cloth(nx, ny, (i, j) => { const [a, z] = pts[i], b = mix(-H, H, j / ny); return [a, b, c.t + .8 + z + still(a, b) * .96]; }, (i, j) => [mix(-B, B, i / nx), mix(-H, H, j / ny)], { ...D, seed: 11 }); }
    const q = P.at(t); if (q.on) iron.put(-14, q.x + 26, q.h + 2.6, [80, 98.5], 1.12); S.render(); S.flush(); S.fade(26); } };
};
