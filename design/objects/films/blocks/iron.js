// V3: the iron at work. It is pressed against the cloth and moves the whole time: calm rounds on an open cloth, a slow glide along a seam or a hem, tip first. Never dabbed.
// It lands heel first, leans into its way, the cloth gives under it, and what it has passed stays smooth.
import { seg, mix, ss, cl } from '../engine/engine.js'; import { tool } from './tool.js';
export const SOLE = { u: 63, v: 97, tip: 43, heel: 41 }; // the drawing: the sole's middle, and how far it is to its ends (times sc)
// even pushes: on, a shade slower, on. 0–1 → 0–1, soft at both ends
const pace = (u, n) => { const e = .1, w = u < e ? u * u / (2 * e * (1 - e)) : u > 1 - e ? 1 - (1 - u) ** 2 / (2 * e * (1 - e)) : (u - e / 2) / (1 - e); return w - Math.sin(w * n * 6.2832) * .55 / (n * 6.2832); };
const wrap = (S, img, o) => { const { A, B, sc, way, from, to, base, h0 } = o, IN = .75, OUT = .9;
  // where the sole's middle is, how high, how hard it presses and how it leans
  const state = (t) => { const u = cl((t - A) / (B - A)), p = way(u, t), i = 1 - seg(t, A - IN, A), x = seg(t, B, B + OUT), hard = seg(t, A - .1, A + .18) * (1 - seg(t, B - .02, B + .16)), q = way(cl(u + .012), t), v = cl((q[0] - p[0]) / -4, -1, 1) * hard;
    return { on: t > A - IN && t < B + OUT, x: p[0] + from * i + to * x, y: p[1], h: h0 + 64 * i * i + 60 * x * x - .5 * hard, hard, turn: -6 * i * (1 - i) * 4 * .8 + 1.5 * v - 7 * Math.sin(Math.PI * Math.min(1, x * 1.3)) }; };
  // the cloth gives a little under the sole and next to it
  const give = (t) => { const s = state(t); return !s.on || !s.hard ? () => 0 : (x, y) => { const d = Math.hypot((x - s.x) / (SOLE.tip * sc), (y - s.y - 4) / (24 * sc)); return d > 1.7 ? 0 : -1.3 * s.hard * (1 - ss(.85, 1.7, d)); }; };
  const put = (t) => { const s = state(t); if (s.on) img.put(s.y - base, s.x, s.h, [SOLE.u, SOLE.v], sc, s.turn); };
  return { state, give, put, A, B, end: B + OUT }; };
export const ironing = async (S) => { const img = await tool(S, 'iron'); return {
  // straight on from x0 to x1 (the sole's middle), y: the middle in depth. passed(t)(x): 0–1, how far the sole has pressed there
  glide({ A, B, x0, x1, y = 0, sc = 1.12, base = 13, h0 = 1.4, from, to, n = 3 }) { const d = Math.sign(x1 - x0), way = (u) => [mix(x0, x1, pace(u, n)), y + 1.6 * Math.sin(u * n * 6.2832)], w = wrap(S, img, { A, B, sc, way, from: from ?? -d * 250, to: to ?? d * 250, base, h0 });
    return { ...w, passed: (t) => { const on = seg(t, A - .08, A + .2), far = way(cl((t - A) / (B - A)))[0]; return (x) => on * ss(SOLE.tip * sc * 1.02, SOLE.tip * sc * .45, Math.max(0, (x - far) * d, (x0 - x) * d)); } }; },
  // rounds that move on from x0 to x1. flat(t)(x, y): 0–1 how smooth it is there; ahead(t)(x, y): loose cloth that rises a little just outside the sole
  rounds({ A, B, x0, x1, N = 4, rx = 21, ry = 50, y = 0, sc = 1.12, base = 13, h0 = 1.4, from = 270, to = -270, L = 41, D = 36 }) { L *= sc; D *= sc; const way = (u) => { const w = pace(u, N), q = w * N * 2 * Math.PI, r = ss(0, .07, u) * (1 - .4 * ss(.95, 1, u)); return [mix(x0, x1, w) + rx * r * Math.sin(q), y + ry * r * Math.sin(q + 1.2)]; }, w = wrap(S, img, { A, B, sc, way, from, to, base, h0 }), M = Math.round((B - A) * 28), path = Array.from({ length: M + 1 }, (_, i) => [mix(A, B, i / M), way(i / M)]);
    const far = (a, b, p) => Math.hypot((a - p[0]) / L, (b - p[1]) / D);
    return { ...w, flat: (t) => (a, b) => { let f = 0; for (const [s, p] of path) { if (s > t + .1) break; if (f > .999) break; if (Math.abs(a - p[0]) > L * 1.42 || Math.abs(b - p[1]) > D * 1.42) continue; const v = 1 - ss(.8, 1.4, far(a, b, p)); if (v > f) f = Math.max(f, v * cl((t + .1 - s) / .16)); } return f; }, ahead: (t) => { const s = w.state(t), p = [s.x, s.y]; return (a, b) => 1.6 * s.hard * Math.exp(-(((far(a, b, p) - 1.42) / .2) ** 2)); } }; } }; };
// a scene built with its fold running away from us, turned a quarter so that the fold lies along the picture: (x, y) → (−y, x − ox)
export const quarter = (S, ox = 0) => { const r = ([x, y, h]) => [-y, x - ox, h]; return { cloth: (nx, ny, P, uv, o) => S.cloth(nx, ny, (i, j) => r(P(i, j)), uv, o), thread: (p, w) => S.thread(p.map(r), w), print: (...a) => S.print(...a) }; };
