// V3: the iron at work. It is pressed against the cloth and moves the whole time: long calm strokes back and forth on an open cloth, a slow glide there and back along a seam or a hem. Never dabbed, never hurried.
// It lands heel first, leans into its way, the cloth gives under it, and what it has passed stays smooth.
import { seg, mix, ss, cl } from '../engine/engine.js'; import { tool } from './tool.js';
export const SOLE = { u: 63, v: 97, tip: 43, heel: 41 }; // the drawing: the sole's middle, and how far it is to its ends (times sc)
// back and forth as an arm does it: soft in the turns, even between them. sway(0) = 0, sway(1) = 1, sway(2) = 0 …; soft: a soft start
const sway = (w) => .5 - .5 * Math.cos(Math.PI * w), soft = (u) => cl(u);
// clip time slowed down k times between a and b, with soft changes of pace: calm(dur, [[a, b, k]]) → { dur, at(film time) }
export const calm = (dur, spans, base = 1) => { const n = 1200, q = [0], slow = (t) => spans.reduce((v, [a, b, k]) => v + (k - 1) * ss(a, a + .5, t) * (1 - ss(b - .5, b, t)), 1); for (let i = 1; i <= n; i++) q.push(q[i - 1] + dur / n * slow((i - .5) / n * dur) / base); return { dur: Math.round(q[n] * 30) / 30, at(T) { let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; q[m] <= T ? a = m : b = m; } return (a + cl((T - q[a]) / (q[b] - q[a]))) / n * dur; } }; };
const wrap = (S, img, o) => { const { A, B, sc, way, from, to, base, h0 } = o, IN = 1, OUT = 1.1;
  // where the sole's middle is, how high, how hard it presses and how it leans
  const state = (t) => { const u = cl((t - A) / (B - A)), p = way(u, t), i = 1 - seg(t, A - IN, A + .25), x = seg(t, B - .2, B + OUT), hard = seg(t, A - .1, A + .3) * (1 - seg(t, B - .2, B + .15)), q = way(cl(u + .012), t), v = cl((q[0] - p[0]) / -4, -1, 1) * hard;
    return { on: t > A - IN && t < B + OUT, x: p[0] + from * i + to * x, y: p[1], h: h0 + 64 * i * i + 60 * x * x - .5 * hard, hard, turn: -6 * i * (1 - i) * 4 * .5 + v - 3.5 * Math.sin(Math.PI * Math.min(1, x * 1.3)) }; };
  // the cloth gives a little under the sole and next to it
  const give = (t) => { const s = state(t); return !s.on || !s.hard ? () => 0 : (x, y) => { const d = Math.hypot((x - s.x) / (SOLE.tip * sc), (y - s.y - 4) / (24 * sc)); return d > 1.7 ? 0 : -1.3 * s.hard * (1 - ss(.85, 1.7, d)); }; };
  const put = (t) => { const s = state(t); if (s.on) img.put(s.y - base, s.x, s.h, [SOLE.u, SOLE.v], sc, s.turn); };
  return { state, give, put, A, B, end: B + OUT }; };
export const ironing = async (S) => { const img = await tool(S, 'iron'); return {
  // along a seam or a fold, from x0 to x1 and softly back again (back: false, only there). passed(t)(x): 0–1, how far the sole has pressed there
  glide({ A, B, x0, x1, y = 0, sc = 1.12, base = 13, h0 = 1.4, from, to, back = true }) { const d = Math.sign(x1 - x0), N = back ? 2 : 1, way = (u) => { const w = soft(u) * N; return [mix(x0, x1, sway(w)), y + 2.5 * ss(.8, 1.4, w)]; }, w = wrap(S, img, { A, B, sc, way, from: from ?? -d * 250, to: to ?? (back ? -d : d) * 250, base, h0 });
    return { ...w, passed: (t) => { const on = seg(t, A - .08, A + .2), u = cl((t - A) / (B - A)), far = soft(u) * N > 1 ? x1 : way(u)[0]; return (x) => on * ss(SOLE.tip * sc * 1.02, SOLE.tip * sc * .45, Math.max(0, (x - far) * d, (x0 - x) * d)); } }; },
  // long calm strokes over an open cloth, back and forth from x0 to x1, each a little nearer than the last (y0 to y1), with soft round turns.
  // flat(t)(x, y): 0–1 how smooth it is there; ahead(t)(x, y): loose cloth that rises a little just outside the sole
  strokes({ A, B, x0, x1, N = 3, y0 = 46, y1 = -y0, sc = 1.12, base = 13, h0 = 1.4, from = 270, to = N % 2 ? -270 : 270, L = 41, D = 36 }) { L *= sc; D *= sc; const way = (u) => { const w = soft(u) * N, k = Math.floor(w + .5), row = N < 2 ? 0 : cl(k - 1 + ss(-.3, .3, w - k), 0, N - 1) / (N - 1); return [mix(x0, x1, sway(w)), mix(y0, y1, k < 1 ? 0 : row)]; }, w = wrap(S, img, { A, B, sc, way, from, to, base, h0 }), M = Math.round((B - A) * 28), path = Array.from({ length: M + 1 }, (_, i) => [mix(A, B, i / M), way(i / M)]);
    const far = (a, b, p) => Math.hypot((a - p[0]) / L, (b - p[1]) / D);
    return { ...w, flat: (t) => (a, b) => { let f = 0; for (const [s, p] of path) { if (s > t + .1) break; if (f > .999) break; if (Math.abs(a - p[0]) > L * 1.42 || Math.abs(b - p[1]) > D * 1.42) continue; const v = 1 - ss(.8, 1.4, far(a, b, p)); if (v > f) f = Math.max(f, v * cl((t + .1 - s) / .16)); } return f; }, ahead: (t) => { const s = w.state(t), p = [s.x, s.y]; return (a, b) => 1.6 * s.hard * Math.exp(-(((far(a, b, p) - 1.42) / .2) ** 2)); } }; } }; };
// a scene built with its fold running away from us, turned a quarter so that the fold lies along the picture: (x, y) → (−y, x − ox)
export const quarter = (S, ox = 0) => { const r = ([x, y, h]) => [-y, x - ox, h]; return { cloth: (nx, ny, P, uv, o) => S.cloth(nx, ny, (i, j) => r(P(i, j)), uv, o), thread: (p, w) => S.thread(p.map(r), w), print: (...a) => S.print(...a) }; };
