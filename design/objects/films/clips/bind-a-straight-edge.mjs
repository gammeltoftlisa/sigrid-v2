// 92. Seen from the end. The binding's first fold is opened and it is laid right side down along the edge. Sewn in the fold, turned up over the edge and round it, and stitched from the right side: the raw edges are inside.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { bubble, after } from '../blocks/bubble.js'; import close from './bind-a-straight-edge-close.mjs'; import { binding } from '../blocks/binding.js';
export default async (kind = 'cotton') => {
  const MM = 128, PI = Math.PI, S = new Studio({ mm: MM, sh: .34, ky: .37, kz: 1, cx: -14, cy: 40, at: [0, 20, 0], reach: 130, soft: 34, light: [-.5, -.35, .9] }), T = .95, Q = 9, c = { ...cloths[kind](1280 / MM), t: T }, B = binding(Q, T), DEEP = 95, n = 150;
  // two seams, both along the edge towards us. The bubble keeps the same time
  const one = await close(kind), two = await close(kind, { turned: true }), A1 = 2.2, E1 = after(one, A1), SH = E1 + .1 - 5.55, A2 = 8.0 + SH, E2 = after(two, A2);
  const end = (t) => { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const wrap = t > E1, a1 = wrap ? PI * seg(t, 5.7 + SH, 7.0 + SH) : 0, a2 = wrap ? PI * seg(t, 6.5 + SH, 7.9 + SH) : 0, up = wrap ? 13 * seg(t, 5.55 + SH, 6.5 + SH) * (1 - seg(t, 7.2 + SH, 8.1 + SH)) : 0, base = (wrap ? 2.35 * T * seg(t, 5.6 + SH, 6.4 + SH) : 0) + up, low = (u) => base * (1 - ss(12, 62, u));
    S.cloth(90, 40, (i, j) => { const u = mix(150, 0, i / 90); return [-u, DEEP * j / 40, low(u) + T / 2]; }, (i, j) => [i, DEEP * j / 40], { ...c, seed: 21 });
    const open = 1 - seg(t, .8, 1.55), down = seg(t, 1.3, 2.3), P = wrap ? B.path(a1, a2) : B.path(PI * open, 0, PI, { hold: true }), dx = wrap ? 0 : 9 * (1 - down), dh = wrap ? base + T : T + 15 * (1 - down);
    S.cloth(n, 40, (i, j) => [-P[i][0] + dx, DEEP * j / 40 + (dx ? 0 : 0), P[i][1] + dh], (i, j) => [P[i][2], DEEP * j / 40], { ...c, seed: 5 });
    const row = (M, w, u, h) => { for (let k = 0; k < M.n; k++) { const a = (k + .06) * M.st, b = Math.min(w, (k + .94) * M.st); if (b < a + .5) break; S.thread([...Array(9)].map((_, i) => { const e = i / 8; return [-u, DEEP - .5 - mix(a, b, e), h + .42 * Math.sin(PI * e) ** .45]; }), .34); } }, w1 = t > A1 ? one.sewn(t - A1) : 0, w2 = t > A2 ? two.sewn(t - A2) : 0;
    if (a1 < 1.4) row(one, w1, Q - .3, base + 2 * T); row(two, w2, Q - 1.4, base + 3.2 * T + .02);
    S.render(); S.flush(); S.fade(44); bubble(S, one, t, A1, [-Q, DEEP - .5 - w1, 2 * T]); bubble(S, two, t, A2, [1.4 - Q, DEEP - .5 - w2, base + 3 * T]); return S.out; };
  return { dur: E2 + 1.5, out: S.out, draw: end };
};
