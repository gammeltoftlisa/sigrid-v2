// Cloth that hangs, drags and settles by its own weight: points held together by threads that don't stretch, worked out once for the
// whole clip, so the same second always gives the same picture. hold(t) -> [[index, x, y, h], …]; floor(x, y) -> height under the cloth.
export function drape({ nx, ny, rest, dur, hold, floor, fps = 30, sub = 14, bend = .25, grip = .35, damp = .996, iter = 5, end }) {
  const M = nx + 1, n = M * (ny + 1), P = new Float64Array(n * 3), Q = new Float64Array(n * 3), w = new Float64Array(n).fill(1); for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k += 3) { const r = rest(i, j); P.set(r, k); Q.set(r, k); }
  const C = []; const link = (a, b, s) => C.push([a * 3, b * 3, Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]), s]);
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * M + i; if (i < nx) link(k, k + 1, 1); if (j < ny) link(k, k + M, 1); if (i < nx && j < ny) { link(k, k + M + 1, .5); link(k + 1, k + M, .5); } if (i < nx - 1) link(k, k + 2, bend); if (j < ny - 1) link(k, k + 2 * M, bend); if (i < nx - 3) link(k, k + 4, bend * .5); if (j < ny - 3) link(k, k + 4 * M, bend * .5); }
  const F = [], N = Math.round(dur * fps), dt = 1 / fps / sub, G = 9810 * .35 * dt * dt;                 // a slower fall, as air holds the cloth
  for (let f = 0; f <= N; f++) { F.push(Float32Array.from(P)); if (f === N) break;
    for (let s = 0; s < sub; s++) { const t = (f + (s + 1) / sub) / fps, H = hold(t); w.fill(1); for (const h of H) w[h[0]] = 0;
      for (let k = 0; k < n; k++) { const a = k * 3; for (let c = 0; c < 3; c++) { const v = (P[a + c] - Q[a + c]) * damp; Q[a + c] = P[a + c]; P[a + c] += v; } P[a + 2] -= G; }
      for (const [k, x, y, h] of H) { P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = h; }
      for (let q = 0; q < iter; q++) for (let e = q & 1 ? C.length - 1 : 0; e >= 0 && e < C.length; e += q & 1 ? -1 : 1) { const [a, b, L, st] = C[e], x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-9, wa = w[a / 3], wb = w[b / 3], W = wa + wb; if (!W) continue; const m = (d - L) / d / W * st; P[a] += x * m * wa; P[a + 1] += y * m * wa; P[a + 2] += z * m * wa; P[b] -= x * m * wb; P[b + 1] -= y * m * wb; P[b + 2] -= z * m * wb; }
      for (let k = 0; k < n; k++) { const a = k * 3, g = floor(P[a], P[a + 1], t); if (P[a + 2] < g) { P[a + 2] = g; if (w[k]) { Q[a] += (P[a] - Q[a]) * grip; Q[a + 1] += (P[a + 1] - Q[a + 1]) * grip; Q[a + 2] = g; } } }
      if (end) end(P, Q, t, M); } }
  return (t) => { const q = Math.min(N, Math.max(0, t * fps)), i = Math.min(N - 1, Math.floor(q)), u = q - i, A = F[i], B = F[i + 1]; return (a, b) => { const k = (b * M + a) * 3; return [0, 1, 2].map((c) => A[k + c] + (B[k + c] - A[k + c]) * u); }; };
}
