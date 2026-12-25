// 70. The wrong side is up. The edge is folded over once and pressed, then once more and pressed: the raw edge is inside. The iron is set down
// and lifted, never slid. The hem runs away from us, so its end shows the layers.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { tool } from '../blocks/tool.js'; import { samples, curve } from '../blocks/fold.js';
export default async (kind = 'cotton') => {
  const MM = 250, S = new Studio({ mm: MM, sh: .34, ky: .55, kz: 1, cx: 0, cy: 0, at: [20, 0, 0], reach: 190, soft: 40 }), c = cloths[kind](1280 / MM), T = c.t * 1.15, iron = await tool(S, 'iron');
  const A = 17, B = 30, X1 = 175, Y0 = -62, Y1 = 66, LEN = X1 + 78, SM = samples(LEN, [A, A + B]), ny = 64, PI = Math.PI;
  const F1 = [.8, 2.0], P1 = 2.45, F2 = [4.35, 5.6], P2 = 6.0, DUR = 10, SPOT = [26, -30];
  // one pressing: down at the far spot, up, down at the near one, up and away. h = height, k = how pressed the cloth is there
  const press = (t, s) => { const d = [s, s + .42, s + .72, s + .98, s + 1.3, s + 1.95]; const away = 1 - seg(t, d[0] - .55, d[1]) + seg(t, d[4], d[5]); const hop = Math.sin(PI * seg(t, d[2], d[3] + .1)); return { on: t > d[0] - .55 && t < d[5], y: mix(SPOT[0], SPOT[1], seg(t, d[2], d[3] + .1)), up: 14 * hop + 60 * away, x: 205 * away }; };
  const flat = (t, s, y) => { const a = seg(t, s + .28, s + .5) * (1 - ss(18, 46, Math.abs(y - SPOT[0]))), b = seg(t, s + .98, s + 1.18), n = b * (1 - ss(18, 46, y - SPOT[1])), all = seg(t, s + .98, s + 1.4); return Math.max(a, n, all); };
  return { dur: DUR, out: S.out, draw(t) { const zoom = seg(t, 7.6, 8.7); S.view.mm = mix(MM, 118, zoom); S.view.cx = mix(22, -26, zoom); S.view.cy = mix(16, -11, zoom); S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    const ease = seg(t, 7.6, 8.7); const rows = []; let edge = 0; for (let j = 0; j <= ny; j++) { const y = mix(Y0, Y1, j / ny), late = (y - Y0) / (Y1 - Y0) * .18, f1 = flat(t, P1, y), f2 = flat(t, P2, y);
      const u1 = seg(t, F1[0] + late, F1[1] + late), u2 = seg(t, F2[0] + late, F2[1] + late), r1 = mix(mix(7, 2.6, ss(.5, 1, u1)), (.52 + .16 * ease) * T, f1), r2 = mix(mix(9, 4, ss(.5, 1, u2)), (1.02 + .42 * ease) * T, f2);
      const dip = (r, gap, fl) => Math.asin(cl((2 * r - gap) / Math.max(4, fl - PI * r), 0, .9));
      const folds = [{ s: A, r: r1, a: u1 * PI + ss(.7, 1, u1) * dip(r1, 1.04 * T, A) }, { s: A + B, r: r2, a: u2 * PI + ss(.7, 1, u2) * dip(r2, 2.04 * T, B) }];
      const C = curve(SM, folds, X1, T / 2); rows.push(C.map(([x, h]) => [x, y, h])); }
    S.cloth(SM.length - 1, ny, (i, j) => rows[j][i], (i, j) => [SM[i], mix(Y0, Y1, j / ny)], { ...c, t: c.t, seed: 5, flip: true });
    for (const [s, e] of [[P1, A], [P2, A + B]]) { const q = press(t, s); if (q.on) iron.put(q.y - 16, X1 - LEN + e - 4 + q.x, q.up + (s === P1 ? 2 : 3) * T - 1, [20, 98.5], 1.12); }
    S.render(); S.flush(); S.fade(50); } };
};
