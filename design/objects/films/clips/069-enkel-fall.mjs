// 69. The edge is already sewn with zigzag. It is folded up once, to the line, and pressed.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { tool } from '../blocks/tool.js'; import { samples, curve } from '../blocks/fold.js';
export default async (kind = 'cotton') => {
  const MM = 220, S = new Studio({ mm: MM, sh: .3, ky: .6, kz: 1, cx: 0, cy: 6, at: [0, 0, 0], reach: 190, soft: 40 }), c = cloths[kind](1280 / MM), T = c.t * 1.1, iron = await tool(S, 'iron');
  const A = 30, X1 = 175, Y0 = -62, Y1 = 66, LEN = X1 + 62, SM = samples(LEN, [A]), ny = 64, PI = Math.PI, F = [.8, 2.6], P = 3.2, SPOT = [26, -30], LINE = 2 * A + .6;
  const press = (t, s) => { const d = [s, s + .42, s + .72, s + .98, s + 1.5, s + 2.2], away = 1 - seg(t, d[0] - .6, d[1]) + seg(t, d[4], d[5]), hop = Math.sin(PI * seg(t, d[2], d[3] + .1)); return { on: t > d[0] - .6 && t < d[5], y: mix(SPOT[0], SPOT[1], seg(t, d[2], d[3] + .1)), up: 14 * hop + 60 * away, x: 205 * away }; };
  const flat = (t, y) => Math.max(seg(t, P + .28, P + .5) * (1 - ss(18, 46, Math.abs(y - SPOT[0]))), seg(t, P + .98, P + 1.18) * (1 - ss(18, 46, y - SPOT[1])), seg(t, P + .98, P + 1.4));
  return { dur: 7.4, out: S.out, draw(t) { S.view.cx = 24; S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const rows = [];
    for (let j = 0; j <= ny; j++) { const y = mix(Y0, Y1, j / ny), late = (j / ny) * .22, u = seg(t, F[0] + late, F[1] + late), f = flat(t, y), r = mix(mix(11, 3.4, ss(.5, 1, u)), .54 * T, f), C = curve(SM, [{ s: A, r, a: u * PI + ss(.7, 1, u) * Math.asin(cl((2 * r - 1.04 * T) / Math.max(4, A - PI * r), 0, .9)) }], X1, T / 2); rows.push(C.map(([x, h]) => [x, y, h])); }
    S.cloth(ny, SM.length - 1, (j, i) => rows[j][i], (j, i) => [mix(Y0, Y1, j / ny), SM[i]], { ...c, seed: 5, line: [LINE, .55, -1e3, -1] });
    // the zigzag round the edge, seen from both sides
    const pt = (y, s) => { const q = (y - Y0) / (Y1 - Y0) * ny, j = cl(q | 0, 0, ny - 1), w = q - j; let i = 1; while (SM[i] < s) i++; const e = (s - SM[i - 1]) / (SM[i] - SM[i - 1]), g = (R) => [0, 1, 2].map((k) => mix(R[i - 1][k], R[i][k], e)), a = g(rows[j]), b = g(rows[j + 1]), p = a.map((v, k) => mix(v, b[k], w)), dx = rows[j][i][0] - rows[j][i - 1][0], dh = rows[j][i][2] - rows[j][i - 1][2], l = Math.hypot(dx, dh) || 1; return [p, [-dh / l, dx / l]]; };
    for (const f of [-1, 1]) for (let y = Y0 + 1, k = 0; y < Y1 - 3; y += 2.6, k++) { const L = []; for (let e = 0; e <= 6; e++) { const v = e / 6, [p, n] = pt(y + 2.6 * v, mix(.15, 4.4, k % 2 ? 1 - v : v)), z = f * (c.t / 2 + .12); L.push([p[0] + n[0] * z, p[1], p[2] + n[1] * z]); } S.thread(L, .3); }
    const q = press(t, P); if (q.on) iron.put(q.y - 16, X1 - LEN + A - 4 + q.x, q.up + T, [20, 98.5], 1.12); S.render(); S.flush(); S.fade(50); } };
};
