// 3. The cloth's own edge, closely woven, is the selvedge. The threads show, and an arrow grows along them: the grain runs along the selvedge.
import { Studio, seg, mix, INK } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { selvedge } from '../blocks/selvedge.js';
export default async () => {
  const M0 = 226, M1 = 168, S = new Studio({ mm: M0, sh: .16, ky: .78, kz: .62, cx: 0, cy: 0, at: [0, 0, 0], reach: 210, soft: 44 }), T = 1.6, A = -66, B = 170, Y = 130, X = -22, L = 46;
  const print = S.print([A, -130, 100, 130], 8, () => {}); let was = '';
  const paint = (w, u) => (g) => { selvedge(g, A, 1, -130, 130); g.strokeStyle = INK; if (w > 0) { g.lineWidth = .32; g.globalAlpha = .2 * w; g.beginPath(); for (let x = A + 13; x < 100; x += 2.6) { g.moveTo(x, -130); g.lineTo(x, 130); } g.stroke(); g.globalAlpha = .05 * w; g.beginPath(); for (let y = -130; y < 130; y += 2.6) { g.moveTo(A + 11, y); g.lineTo(100, y); } g.stroke(); g.globalAlpha = 1; }
    if (u > .01) { const e = -L + 2 * L * u, h = Math.min(5.5, 2 * L * u); g.lineCap = g.lineJoin = 'round'; for (const [c, l] of [['#fff', 4.6], [INK, 1.5]]) { g.strokeStyle = c; g.globalAlpha = c === INK ? 1 : .75; g.lineWidth = l; g.beginPath(); g.moveTo(X, -L); g.lineTo(X, e); g.moveTo(X - h * .72, e - h); g.lineTo(X, e); g.lineTo(X + h * .72, e - h); g.stroke(); } } };
  return { dur: 7, out: S.out, draw(t) { const w = seg(t, 1.3, 2.9), u = seg(t, 3.1, 5), k = w + '|' + u, z = seg(t, .8, 2.9); if (k !== was) { print.paint(paint(w, u)); was = k; } S.view.mm = mix(M0, M1, z); S.view.cx = mix(0, -20, z); S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    S.cloth(90, 60, (i, j) => [mix(A, B, i / 90), mix(-Y, Y, j / 60), T / 2], (i, j) => [mix(A, B, i / 90), mix(-Y, Y, j / 60)], { ...cotton(1280 / S.view.mm), t: T, seed: 5, print }); S.render(); S.flush(); S.fade(60); } };
};
