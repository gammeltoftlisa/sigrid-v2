// A side seam that is already sewn, crossing a hem that is folded: the wrong side is up, the allowances are pressed open and finished with zigzag.
// They follow the cloth, and take up room inside the fold. rows[j][i] = the cloth's middle at y = mix(Y0, Y1, j / ny) and SM[i] from the edge
import { mix, ss, cl } from '../engine/engine.js';
export const YS = 6, WIDE = 11;
// how thick it is there, 0–1
export const bulk = (y) => 1 - ss(WIDE - 2, WIDE + 18, Math.abs(y - YS));
// the seam on the right side: a fine line in the cloth's own print. swap: the print's x runs along y
export const seamPrint = (S, [Y0, Y1], LEN, swap) => S.print(swap ? [Y0, 0, Y1, LEN] : [0, Y0, LEN, Y1], 5, (g) => { g.globalAlpha = .62; if (swap) g.fillRect(YS - .28, 0, .56, LEN); else g.fillRect(0, YS - .28, LEN, .56); }, 'both');
export const sideseam = (S, rows, SM, { Y0, Y1, look, T, ta }) => { const ny = rows.length - 1, n = SM.length - 1, z = T / 2 + ta / 2 + .06;
  const at = (i, y, up) => { const q = (y - Y0) / (Y1 - Y0) * ny, j = cl(q | 0, 0, ny - 1), w = q - j, g = (k) => [0, 1, 2].map((c) => mix(rows[j][k][c], rows[j + 1][k][c], w)), p = g(i), a = g(Math.max(0, i - 1)), b = g(Math.min(n, i + 1)), dx = b[0] - a[0], dh = b[2] - a[2], l = Math.hypot(dx, dh) || 1; return [p[0] - dh / l * up, y, p[2] + dx / l * up]; };
  for (const s of [-1, 1]) { const e0 = s < 0 ? -WIDE : .3, e1 = s < 0 ? -.3 : WIDE; S.cloth(n, 8, (i, j) => { const e = mix(e0, e1, j / 8); return at(i, YS + e, z + .25 * (1 - ss(0, 2.4, Math.abs(e)))); }, (i, j) => [SM[i] + 40 * s, mix(e0, e1, j / 8)], { ...look, t: ta, seed: 11 + s, frays: [0, 0, 0, 0] });
    // the zigzag along its edge
    let i = 0; for (let v = 1, k = 0; v < SM[n] - 3; v += 2.6, k++) { const L = []; for (let e = 0; e <= 5; e++) { const u = e / 5, d = v + 2.6 * u; while (i < n && SM[i] < d) i++; while (i > 1 && SM[i - 1] > d) i--; const w = cl((d - SM[i - 1]) / (SM[i] - SM[i - 1])), y = YS + s * (WIDE - mix(.15, 3.6, k % 2 ? 1 - u : u)), a = at(i - 1, y, z + ta / 2 + .12), b = at(i, y, z + ta / 2 + .12); L.push(a.map((c, q) => mix(c, b[q], w))); } S.thread(L, .26); } } };
