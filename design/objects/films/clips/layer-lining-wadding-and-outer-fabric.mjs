// 87. The lining is down with its wrong side up. The wadding is laid on it, then the outer cloth, right side up. The corner shows three layers in their order.
import { Studio, seg, mix, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js';
export default async () => {
  const MM = 330, px = 1280 / MM, S = new Studio({ mm: MM, sh: .2, ky: .66, kz: .85, cx: 0, cy: -2, at: [0, 0, 0], reach: 260, soft: 40 }), L = cloths.lining(px), W = cloths.wadding(px), O = cloths.cotton(px), nx = 110, ny = 70;
  const lay = [{ c: L, x: 129, y: 99, h: 0, seed: 9, flip: true }, { c: { ...W, t: 7 }, x: 118, y: 88, h: L.t, seed: 5, from: .8, to: 3 }, { c: O, x: 108, y: 78, h: L.t + 7, seed: 21, from: 3.1, to: 5.2 }];
  // let down from the left: it comes in lifted at the right side and is laid as its own bend runs along
  const curve = (q, t) => { const u = seg(t, q.from, q.to), inn = seg(t, q.from, mix(q.from, q.to, .5)), run = mix(-30, 2 * q.x + 90, seg(t, mix(q.from, q.to, .28), q.to)), pts = [], n = nx; let X = -q.x + 330 * (1 - inn), h = 34 * (1 - seg(t, mix(q.from, q.to, .2), mix(q.from, q.to, .52))); pts.push([X, h]); for (let i = 1; i <= n; i++) { const a = .42 * ss(0, 90, (i - .5) / n * 2 * q.x - run); X += Math.cos(a) * 2 * q.x / n; h += Math.sin(a) * 2 * q.x / n; pts.push([X, h]); } return pts; };
  return { dur: 8.3, out: S.out, draw(t) { const z = seg(t, 5.3, 6.6); S.view.mm = mix(MM, 128, z); S.view.cx = mix(0, 74, z); S.view.cy = mix(-2, -44, z); S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    for (const q of lay) { if (q.from && t < q.from) continue; const p = q.from ? curve(q, t) : null, soft = (i, j) => q.c.stuff === 3 ? .5 * Math.sin(i * .19) * Math.sin(j * .23 + 1) : 0; S.cloth(nx, ny, (i, j) => [p ? p[i][0] : mix(-q.x, q.x, i / nx), mix(-q.y, q.y, j / ny), q.h + q.c.t / 2 + (p ? p[i][1] : 0) + soft(i, j)], (i, j) => [i / nx * 2 * q.x, j / ny * 2 * q.y], { ...q.c, seed: q.seed, flip: q.flip }); }
    S.render(); S.flush(); S.fade(26); } };
};
