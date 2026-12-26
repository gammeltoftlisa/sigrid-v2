// S1: a seam round in a square, N stitches a side. In every corner the needle stays down, the foot goes up and the whole is turned a quarter.
// The square lies in 0 … −1 both ways: it starts in the corner furthest away to the right and goes towards us first.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { ND, needleAt, softAt, pace } from './machine.js'; import { footAt } from './bubble.js';
const C = [[0, 0], [0, -1], [-1, -1], [-1, 0], [0, 0]];
export const place = (k, N) => { const q = Math.min(3, Math.floor(k / N + 1e-9)), f = Math.min(1, k / N - q); return [mix(C[q][0], C[q + 1][0], f), mix(C[q][1], C[q + 1][1], f)]; };
export const box = (M, { GO, N, st, rate = 3.7, turn = .55 }) => { const key = []; let t0 = GO; for (let k = 0; k < 4; k++) { const n = k === 0 ? N + .5 : k === 3 ? N - .5 : N, d = n / rate; key.push({ a: t0, b: t0 + d, from: k ? k * N + .5 : 0, p: pace((t) => ss(-.05, .2, t) * (1 - .5 * ss(d - .25, d, t)), d, n) }); t0 += d + turn; } const STOP = key[3].b, L = N * st, hole = (k) => place(k, N).map((v) => v * L);
  const count = (t) => { let v = 0; for (const q of key) if (t >= q.a) v = q.from + q.p(cl(t - q.a, 0, q.b - q.a)); return Math.min(4 * N, v); }, sewn = (t) => softAt(count(t) + 1e-7);
  // w: puts a place in the square's own mm at the machine. draw: what machine.draw() needs. sewn(t): stitches done
  return { STOP, sewn, L, at(t) { const k = count(t), done = M.laid(k), h = hole(sewn(t)); let ang = 0, up = 0; for (let q = 1; q < 4; q++) { ang += seg(t, key[q - 1].b + .06, key[q].a - .04) * Math.PI / 2; up += 3.6 * (seg(t, key[q - 1].b, key[q - 1].b + .16) - seg(t, key[q].a - .16, key[q].a)); }
    const c = Math.cos(ang), s = Math.sin(ang), w = ([x, y]) => { const u = x - h[0], v = y - h[1]; return [u * c - v * s, u * s + v * c + ND]; };
    return { w, draw: { needle: needleAt(k), lift: footAt(t, GO, STOP) + up, stitches: [...Array(done)].map((_, i) => [w(hole(i)), w(hole(i + 1)), .1, .2]), last: w(hole(done)) } }; } }; };
// the same seam in the big picture, as far as it has come: map([x, y] in the square, how high the thread stands) → [x, y, h]
export const boxLine = (S, map, N, sewn, r = .32) => { for (let i = 0; i < 4 * N; i++) { const e = Math.min(.94, sewn - i); if (e < .2) break; const a = place(i, N), b = i === 4 * N - 1 ? [0, 0] : place(i + 1, N), P = [...Array(9)].map((_, k) => { const u = k / 8, v = mix(.06, e, u); return map([mix(a[0], b[0], v), mix(a[1], b[1], v)], .42 * Math.sin(Math.PI * u) ** .45); }); if (P.every(Boolean)) S.thread(P, r); } };
