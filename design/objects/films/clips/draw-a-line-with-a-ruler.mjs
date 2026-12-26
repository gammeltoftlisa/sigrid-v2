// 13. Two small marks first. The ruler is laid against both, and the chalk is drawn along its edge from one to the other.
import { Studio, seg, mix, cl, hand } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { ruler } from '../blocks/ruler.js'; import { chalk, stroke } from '../blocks/chalk.js';
export default async () => {
  const MM = 210, S = new Studio({ mm: MM, sh: .12, ky: .78, kz: .62, cx: 0, cy: 2, at: [0, 0, 0], reach: 180, soft: 40 }), R = ruler(S, { len: 170, wide: 28 }), C = await chalk(S);
  const X = [-150, 150], Y = [-120, 120], A = [-58, 8], B = [58, 8], T = 1.6; const mark = (p) => [[p[0], p[1] - 3.4], [p[0], p[1] + 3.4]];
  // when: the first mark, over to the second, the ruler, the line
  const m1 = [1.45, 1.75], m2 = [2.4, 2.7], ln = [5.1, 6.7];
  const state = (t) => [seg(t, ...m1), seg(t, ...m2), seg(t, ...ln)]; let was = ''; const paint = (s) => (g) => { stroke(g, mark(A), s[0], 1); stroke(g, mark(B), s[1], 2); stroke(g, [[A[0], A[1]], [B[0], B[1]]], s[2], 3); }; const print = S.print([-75, -10, 75, 26], 9, paint([0, 0, 0]));
  const lay = (P, uv) => S.cloth(80, 60, P, uv, { ...cotton(1280 / MM), t: T, seed: 5, print });
  const way = (t) => { const [a, b, c] = state(t); const y = (p, k) => p[1] - 3.4 + 6.8 * k; const inn = seg(t, .75, 1.4), hop = seg(t, 1.8, 2.35), out = seg(t, 2.75, 3.6), back = seg(t, 4.2, 5), bye = seg(t, 6.8, 7.8);
    if (t < 1.8) return [mix(A[0] + 190, A[0], inn), mix(60, y(A, a), inn), 26 * (1 - inn)]; if (t < 2.72) return [mix(A[0], B[0], hop), mix(y(A, 1), y(B, b), hop), 13 * Math.sin(Math.PI * hop)];
    if (t < 4) return [mix(B[0], B[0] + 130, out), mix(y(B, 1), 60, out), 24 * out]; if (t < 6.75) return [mix(mix(200, A[0], back), B[0], c), mix(60, A[1], back), 26 * (1 - back)]; return [mix(B[0], B[0] + 140, bye), mix(B[1], 60, bye), 24 * bye]; };
  return { dur: 9.3, out: S.out, draw(t) { const x = S.ctx, s = state(t), k = s.map((v) => v.toFixed(3)).join(); if (k !== was) { print.paint(paint(s)); was = k; } S.begin(); x.clearRect(0, 0, 1280, 960);
    lay((i, j) => [mix(X[0], X[1], i / 80), mix(Y[0], Y[1], j / 60), T / 2], (i, j) => [mix(X[0], X[1], i / 80), mix(Y[0], Y[1], j / 60)]); S.render(); S.flush();
    const u = seg(t, 2.9, 4), d = seg(t, 3.8, 4.35), off = seg(t, 7, 8); if (t > 2.85 && off < 1) R.put([-85 + 30 * (1 - u) - 6 * off, A[1] - .9 - 130 * (1 - u) - 6 * (1 - d) - 150 * off], mix(-9, 0, d) + 6 * off, T + 9 * (1 - d) + 6 * Math.min(1, off * 5));
    C(way(t), T); S.fade(60); } };
};
