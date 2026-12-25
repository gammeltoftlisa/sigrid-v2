// 61. Wrong side up, the seam allowances stand. The iron's tip runs along the seam and lays one each way, the sole is set down and lifted.
// Then the whole piece is turned: the right side is smooth, with only the seam line.
import { Studio, seg, mix, cl, ss, hand } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { tool } from '../blocks/tool.js'; import { samples, curve } from '../blocks/fold.js'; import { over } from '../blocks/turn.js';
export default async (kind = 'cotton') => {
  const MM = 230, S = new Studio({ mm: MM, sh: .26, ky: .62, kz: 1, cx: 0, cy: 12, at: [0, 0, 0], reach: 190, soft: 40, light: [-.55, -.22, .95] }), c = cloths[kind](1280 / MM), T = c.t * 1.05, iron = await tool(S, 'iron');
  const A = 19, D = 58, LEN = A + D, SM = samples(LEN, [A], 22, 14), n = SM.length - 1, X0 = -88, X1 = 150, m = 120, PI = Math.PI, DUR = 10;
  const run = (t) => mix(178, -116, seg(t, .9, 3.9));
  const place = (t) => { const inn = 1 - seg(t, .8, 1.5), out = seg(t, 5.7, 6.5), hop = seg(t, 4.35, 4.85); return { x: run(t) + 88 * hop + 190 * out + 20 * inn, h: 3.6 + 14 * Math.sin(PI * hop) + 60 * out + 40 * inn, turn: 7 * seg(t, .9, 1.4) * (1 - seg(t, 3.8, 4.1)) }; };
  return { dur: DUR, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const px = t < 3.9 ? run(t) : -116, down = seg(t, 3.9, 4.15);
    const cols = []; for (let j = 0; j <= m; j++) { const x = mix(X0, X1, j / m), op = ss(-20, 12, x - px), pr = Math.max(ss(14, 60, x - px), down * ss(-30, 0, x - px + 10));
      const r = mix(mix(.62 * T, 2.2, Math.sin(PI * op) * .6 + .4 * op), .54 * T, pr), a = PI * mix(.5, mix(.9, 1, pr), op), C = curve(SM, [{ s: A, r, a }], D, T / 2), lo = Math.min(...C.map((q) => q[0])); cols.push(C.map(([u, h]) => [u - lo + T / 2 - .12, h])); }
    // turned like a page: the near edge goes up and away, and the piece is drawn back to its place
    const u = seg(t, 6.35, 8.2), f = mix(-D - 3, D + 4, u), R = mix(26 * Math.sin(PI * Math.pow(u, .85)) ** .7, 0, 0) + 1.3 * T, back = 2 * f * ss(0, 1, u) * u;
    const go = (p) => { if (t < 6.35) return p; const q = over(p, [0, 1], f, R); const drop = (q[2] - 2 * T) * 0; return [q[0], q[1] - back, q[2] - drop]; };
    const o = { ...c, flip: true };
    S.cloth(n, m, (i, j) => { const [y, h] = cols[j][i]; return go([mix(X0, X1, j / m), -y, h]); }, (i, j) => [mix(X0, X1, j / m), -SM[i]], { ...o, seed: 5 });
    S.cloth(m, n, (i, j) => { const [y, h] = cols[i][j]; return go([mix(X0, X1, i / m), y, h]); }, (i, j) => [mix(X0, X1, i / m), SM[j] + 200], { ...o, seed: 11 });
    // the seam itself, on the near allowance
    const k0 = SM.findIndex((s) => s >= A - 2.6); if (t < 6.35) for (let x = X0 + 3; x < X1; x += 4.2) { const pt = []; for (let e = 0; e <= 8; e++) { const X = x + 3.3 * e / 8, w = (X - X0) / (X1 - X0) * m, j = Math.min(m - 1, w | 0), a = cols[j][k0], b = cols[j][k0 - 1], dy = b[0] - a[0], dh = b[1] - a[1], l = Math.hypot(dy, dh) || 1; pt.push([X, -(a[0] + dh / l * (T / 2 + .1 + .2 * Math.sin(PI * e / 8))), a[1] - dy / l * (T / 2) ]); } S.thread(pt, .4); }
    const q = place(t); if (t > .7 && t < 6.5) iron.put(-3, q.x, q.h, [20, 98.5], 1.02, q.turn);
    S.render(); S.flush(); S.fade(50); } };
};
