// 93. The edge is a curve. The binding, cut on the bias, gives and is shaped along it. Sewn while the cloth is turned a little all the time, then turned over the edge and round it: it lies smooth.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { bubble, after } from '../blocks/bubble.js'; import close from './093-kantband-kurva-nara.mjs'; import { binding } from '../blocks/binding.js';
export default async (kind = 'cotton') => {
  const MM = 165, PI = Math.PI, S = new Studio({ mm: MM, sh: .06, ky: .74, kz: .8, cx: -16, cy: 13, at: [0, -10, 0], reach: 150, soft: 34, light: [-.45, -.6, 1.25] }), c = cloths[kind](1280 / MM), T = 1.15, Q = 8, B = binding(Q, T), R = 58, UP = 12, LEN = PI * R + 2 * UP, ns = 240, n = 120;
  // the edge: straight towards us, round half a circle and away again to a straight edge. s runs along it from the left
  const arc = (s) => { if (s < UP) return [-R, UP - s, -PI]; if (s > LEN - UP) return [R, s - LEN + UP, 0]; const a = -PI + (s - UP) / R; return [R * Math.cos(a), R * Math.sin(a), a]; };
  // the strip is laid as far as f; from there it goes on straight, with a soft bend between
  const edge = (f) => { const P = []; let [x, y] = arc(0), a = arc(0)[2] + PI / 2; const d = LEN / ns; for (let i = 0; i <= ns; i++) { P.push([x, y, a]); const q = (i + .5) * d, k = (q > UP && q < LEN - UP ? 1 / R : 0) * (1 - ss(-16, 16, (i + .5) * d - f)); a += k * d / 2; x += Math.cos(a) * d; y += Math.sin(a) * d; a += k * d / 2; } return P; };
  const piece = (s, v) => { const [x, y] = arc(s); return [mix(x, 0, v * .999), mix(y, UP, v * .999), R * v]; };
  // the edge lies towards us, so the seam runs from right to left. The bubble keeps the same time
  const M = await close(kind, { arc, piece, LEN, Q }), A0 = 3.5, END = after(M, A0), SH = END + .1 - 6.0;
  const table = (t) => { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const wrap = t > A0, w = wrap ? M.sewn(t - A0) : 0, f = wrap ? LEN + 40 : mix(UP + 20, LEN + 40, seg(t, .8, 3.45)), E = edge(f), loose = (s) => wrap ? 0 : ss(-6, 60, s - f);
    const go = (s, late) => seg(t, 6.0 + SH + .6 * s / LEN + late, 7.5 + SH + .6 * s / LEN + late), lift = (s) => { if (!wrap) return 0; const a = go(s, 0), b = go(s, .75); return 2.3 * T * a + 11 * Math.sin(PI * cl(a * .5 + b * .5)) ** 1.5; };
    S.cloth(ns, 60, (i, j) => { const s = LEN * i / ns, [x, y, u] = piece(s, j / 60); return [x, y, T / 2 + lift(s) * (1 - ss(12, 52, u))]; }, (i, j) => piece(LEN * i / ns, j / 60).slice(0, 2), { ...c, t: T, seed: 21 });
    const rows = [...Array(ns + 1)].map((_, i) => { const s = LEN * i / ns; return B.path(PI * go(s, 0), PI * go(s, .75), PI, { n }); });
    S.cloth(ns, n, (i, j) => { const s = LEN * i / ns, [x, y, a] = E[i], [u, h] = rows[i][j], k = loose(s); return [x - Math.sin(a) * u, y + Math.cos(a) * u, h + T + lift(s) + 7 * k + .02]; }, (i, j) => [(LEN * i / ns + rows[i][j][2]) * .707, (LEN * i / ns - rows[i][j][2]) * .707], { ...c, t: T, seed: 5, flip: true });
    if (wrap) { for (let k = 0; k < M.n; k++) { const s = LEN - k * M.st, to = Math.min(.94, (w - k * M.st) / M.st); if (to < .15) break; if (go(s, 0) > .45) continue; S.thread([...Array(8)].map((_, e) => { const v = e / 7, [x, y, a] = arc(s - M.st * mix(.06, to, v)), u = Q - .4; return [x - Math.cos(a) * u, y - Math.sin(a) * u, 2 * T + lift(s) + .1 + .4 * Math.sin(PI * v) ** .45]; }), .34); } }
    S.render(); S.flush(); S.fade(40); const [ex, ey, ea] = arc(LEN - w); bubble(S, M, t, A0, [ex - Math.cos(ea) * Q, ey - Math.sin(ea) * Q, 2 * T]); return S.out; };
  return { dur: 9.4 + SH, out: S.out, draw: table };
};
