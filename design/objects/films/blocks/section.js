// T2/T3: a cloth's cross-section as a line that starts somewhere and turns as it goes. trace(start, angle, [[length, turn] …]): turn is spread evenly over the length (0 = straight).
// Gives points about .3 mm apart, each [y, h, s]. at(P, s): the point s along it. even(P, n): n + 1 points, equally far apart
import { mix, cl } from '../engine/engine.js';
export const trace = ([y, h], a, segs, step = .3) => { const P = [[y, h, 0]]; let s = 0; for (const [L, turn] of segs) { if (L <= 0) { a += turn; continue; } const m = Math.max(1, Math.round(L / step)); for (let i = 0; i < m; i++) { a += turn / m / 2; y += Math.cos(a) * L / m; h += Math.sin(a) * L / m; a += turn / m / 2; s += L / m; P.push([y, h, s]); } } return P; };
export const at = (P, s) => { const S = P[P.length - 1][2]; s = cl(s, 0, S); let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; P[m][2] <= s ? a = m : b = m; } const u = (s - P[a][2]) / (P[b][2] - P[a][2] || 1); return P[a].map((v, c) => mix(v, P[b][c], u)); };
export const even = (P, n) => { const S = P[P.length - 1][2]; return [...Array(n + 1)].map((_, i) => at(P, S * i / n)); };
// the row of stitches along x at (y, h) of the cloth's face
export const row = (S, X0, X1, st, place, r = .3) => { for (let x = X0 + .4; x < X1 - st; x += st) S.thread([...Array(9)].map((_, i) => { const u = i / 8, X = x + st * (.05 + .9 * u); return place(X, .02 + .42 * Math.pow(Math.sin(Math.PI * u), .45)); }), r); };

// the same scene seen straight from its right end: the section faces us, and the seam runs away from us
export const quarterEnd = (S, X1) => { const r = ([x, y, h]) => [y, X1 - x, h]; return { cloth: (nx, ny, P, uv, o) => S.cloth(nx, ny, (i, j) => r(P(i, j)), uv, o), thread: (p, ...a) => S.thread(p.map(r), ...a) }; };
