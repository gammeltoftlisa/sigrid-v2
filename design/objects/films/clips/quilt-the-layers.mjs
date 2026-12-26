// 88. Outer cloth, wadding and lining under the foot. The first seam runs down the middle, the next beside it, and so outwards: the cloth between them puffs up.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { lens } from '../blocks/lens.js'; import close from './quilt-the-layers-close.mjs';
export default async () => {
  const PI = Math.PI, M = await close(), A0 = .5, END = A0 + M.STOP + .9, L = M.N * M.ST + 3, HI = 43, MM = 205, S = new Studio({ mm: MM, sh: .1, ky: .76, kz: 1, cx: 6, cy: 33, at: [0, 0, 0], reach: 170, soft: 36 }), o = { ...cotton(1280 / MM), t: .8 }, NX = 150, NY = 150, X0 = L / 2 - 1.5;
  // every seam runs from right to left: the first in the middle, the next nearer us, the last beyond the first. The bubble keeps the same time
  const ROW = [0, -M.GAP, M.GAP];
  const draw = (t) => { const m = t - A0, q = M.state(Math.max(0, m)); S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    const puff = (x, y) => { let h = M.H; ROW.forEach((r, i) => { const d = Math.abs(y - r), front = X0 - q.done[i], w = q.done[i] ? ss(front - 8, front - .5, x) : 0; h -= (M.H - .5) * w * Math.exp(-Math.pow(d / 4.6, 1.3)); }); const e = Math.min(L / 2 - Math.abs(x), HI - Math.abs(y)); return 1.3 + Math.max(.2, h) * Math.sqrt(1 - (1 - cl(e / 5)) ** 2 * .96); };
    S.cloth(60, 40, (i, j) => [mix(-L / 2, L / 2, i / 60), mix(-HI, HI, j / 40), .4], (i, j) => [i / 60 * L, 300 + j / 40 * 2 * HI], { ...o, seed: 9 });
    S.cloth(NX, NY, (i, j) => { const x = mix(-L / 2, L / 2, i / NX), y = mix(-HI, HI, j / NY); return [x, y, puff(x, y)]; }, (i, j) => [i / NX * L, j / NY * 2 * HI], { ...o, seed: 21 });
    ROW.forEach((y, i) => { for (let k = 0; k < M.N; k++) { const a = k * M.ST, b = Math.min(q.done[i], a + M.ST * .92); if (b < a + .6) break; S.thread([...Array(8)].map((_, e) => { const x = X0 - mix(a + .3, b, e / 7); return [x, y, puff(x, y) + .5 + .3 * Math.sin(PI * e / 7)]; }), .42); } });
    S.render(); S.flush(); S.fade(40); const k = seg(m, .1, .6) * (1 - seg(m, M.STOP + .35, M.STOP + .85)); if (k > 0) { M.draw(cl(m, 0, M.dur)); lens(S.ctx, [[M.out]], { spot: S.at(X0 - q.at, -q.x, 1.8), k }); } return S.out; };
  return { dur: END + 1.6, out: S.out, draw };
};
