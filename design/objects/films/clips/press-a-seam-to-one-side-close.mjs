// The close-up only: shown in the bubble of the clip with the same number, and lent to others through near().
// 62. Wrong side up, the seam allowances stand. The iron lays both to the same side, then goes back over them, pressed down the whole way.
import { Studio, seg, mix, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { tool } from '../blocks/tool.js'; import { calm } from '../blocks/iron.js'; import { samples, curve } from '../blocks/fold.js';
export default async (kind = 'cotton') => {
  const MM = 170, S = new Studio({ mm: MM, sh: .26, ky: .62, kz: 1, cx: 0, cy: 9, at: [0, 0, 0], reach: 190, soft: 40, light: [-.55, -.22, .95] }), c = cloths[kind](1280 / MM), T = c.t * 1.05, iron = await tool(S, 'iron');
  const A = 19, D = 58, LEN = A + D, SM = samples(LEN, [A + 2, A], 24, 14), n = SM.length - 1, X0 = -66, X1 = 150, m = 120, PI = Math.PI, kA = SM.findIndex((s) => s >= A);
  const run = (t) => mix(178, -80, seg(t, .9, 3.65)) + 270 * seg(t, 3.8, 6.0), place = (t) => { const f = seg(t, 3.5, 3.9); return { x: run(t) + 20 * (1 - seg(t, .8, 1.5)), h: mix(4.4, 3.4, f) + 40 * (1 - seg(t, .8, 1.5)), turn: 7 * seg(t, .9, 1.4) * (1 - f) }; };
  // the near piece goes straight on, up over the far one's fold; b: how steeply, found so that it just lies on it
  const near = (q, b) => curve(SM, [{ s: A + 2, r: 1.6, a: PI / 2 * (1 - q) + b * q }, { s: A - 1.6, r: 1.6, a: -b * q }], D, T / 2); let lo = 0, hi = 1.3; for (let i = 0; i < 24; i++) { const b = (lo + hi) / 2; near(1, b)[0][1] < 2.62 * T ? lo = b : hi = b; } const B = lo;
  const K = calm(7.8, [[.7, 6.2, 1.35]]); return { dur: K.dur, out: S.out, draw(q0) { const t = K.at(q0); S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const px = t < 3.65 ? run(t) : -80, back1 = t > 3.6 ? run(t) + 92 : -1e3, F = [], N = [];
    for (let j = 0; j <= m; j++) { const x = mix(X0, X1, j / m), op = ss(-20, 12, x - px), pr = Math.max(ss(14, 60, x - px), ss(0, 34, back1 - x)), q = op * mix(.9, 1, pr), r = mix(mix(.62 * T, 2.2, Math.sin(PI * op) * .6 + .4 * op), .54 * T, pr), f = curve(SM, [{ s: A, r, a: PI * mix(.5, 1, q) }], D, T / 2), l = Math.min(...f.map((p) => p[0])); F.push(f.map(([u, h]) => [u - l + T / 2 - .12, h]));
      const g = near(q, B), k = g[kA][0]; N.push(g.map(([u, h]) => [u - k + T / 2 - .1 + .6 * q, h])); }
    const o = { ...c, flip: false };
    S.cloth(n, m, (i, j) => { const [y, h] = N[j][i]; return [mix(X0, X1, j / m), y, h]; }, (i, j) => [mix(X0, X1, j / m), -SM[i]], { ...o, seed: 5 });
    S.cloth(m, n, (i, j) => { const [y, h] = F[i][j]; return [mix(X0, X1, i / m), -y, h]; }, (i, j) => [mix(X0, X1, i / m), SM[j] + 200], { ...o, seed: 11 });
    const k0 = SM.findIndex((s) => s >= A - 2.6); for (const [C, g] of [[N, 1], [F, -1]]) if (g > 0 || t < 4.2) for (let x = X0 + 3; x < X1; x += 4.2) { const pt = []; for (let e = 0; e <= 8; e++) { const X = x + 3.3 * e / 8, j = Math.min(m - 1, (X - X0) / (X1 - X0) * m | 0), a = C[j][k0], b = C[j][k0 - 1], dy = b[0] - a[0], dh = b[1] - a[1], l = Math.hypot(dy, dh) || 1; pt.push([X, g * (a[0] + dh / l * (T / 2 + .1 + .2 * Math.sin(PI * e / 8))), a[1] - dy / l * (T / 2 + .1)]); } S.thread(pt, .4); }
    const q = place(t); if (t > .7 && t < 6.1) iron.put(-3, q.x, q.h, [20, 98.5], 1.02, q.turn); S.render(); S.flush(); S.fade(50); } };
};
