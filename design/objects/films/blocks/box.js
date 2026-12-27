// The bag as it is boxed: one shape from flat to standing, nothing stretched on the way. The four notches close by themselves as the sides and ends turn up. Lining out, the zip underneath.
// spin(a): move() for turning it round on the table.
// P = box(G, { phi, j, move }): phi 0 flat, π/2 standing; j(sx, sy): 0–1, how far that corner's two raw edges have been brought together, standing out in one line. P(c, x, n) → [x, y, h], as in body.js; draw it with bagOf(…).draw(P)
import { mix, cl, ss } from '../engine/engine.js'; import { round, ALLOW, BAND } from './body.js';
export const EDGE = 6, FLAP = 45; // the seams' allowance; how far the ends reach past the notches, up to their own seam
const lin = (a, b, v) => cl((v - a) / (b - a)), PI = Math.PI, R = Math.SQRT1_2;
export const spin = (a) => ([x, y, h]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), h];
export const LOOK = { sh: .34, ky: .55, kz: .84, light: [-.5, -.42, 1.1] }; // how it is seen when it stands
export const box = (G, { phi = 0, j = () => 0, move = (p) => p, base = 1 } = {}) => { const L = round(G), M = L / 2, X1 = G.X - G.deep, C0 = G.levels[0] - ALLOW + BAND, C1 = G.levels[1] - ALLOW + BAND, DC = .5, N = Math.round(M / DC), Y = [0], Z = [base];
  const turn = (c) => phi * lin(C0 - 5, C0 + 5, c) + (PI - 2 * phi) * lin((C0 + C1) / 2 - 7.85, (C0 + C1) / 2 + 7.85, c) + phi * lin(C1 - 5, C1 + 5, c); for (let i = 0; i < N; i++) { const a = turn((i + .5) * DC); Y.push(Y[i] - Math.cos(a) * DC); Z.push(Z[i] + Math.sin(a) * DC); }
  const off = Y[N], read = (A, c) => { const f = cl(c / DC, 0, N), i = Math.min(N - 1, f | 0); return mix(A[i], A[i + 1], f - i); }, ty = (c) => read(Y, c) - off * ss(M / 2, M, c), th = (c) => read(Z, c), HB = Z[0], HT = Z[N], HM = (HT + HB) / 2, HH = (HT - HB) / 2, GAP = .72;
  // an end: from the notches it turns towards the middle of the height, and past its seam straight out
  const prof = (a) => { const x = [0], d = [0]; for (let i = 0; i < 130; i++) { const v = -5 + (i + .5) * .5, q = a * (lin(-5, 5, v) - lin(FLAP - 3, FLAP + 1, v)); x.push(x[i] + Math.cos(q) * .5); d.push(d[i] + Math.sin(q) * .5); } return { x, d, a }; }; let lo = 0, hi = PI / 2; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; prof(m).d.at(-1) < HH - GAP ? lo = m : hi = m; } const F = prof(lo), K = (HH - GAP) / F.d.at(-1), at = (A, d) => { const f = cl((d + 5) * 2, 0, 130), i = Math.min(129, f | 0); return mix(A[i], A[i + 1], f - i); }, fx = (d) => X1 - 5 + at(F.x, d), fd = (d) => at(F.d, d) * K;
  // what the corner does to a point e in from the raw edge, v from the end of the seam: how far along the face, how far across it
  const joint = (sx, sy, e, v, along, side) => { const k = j(sx, sy) * ss(0, 7, v); if (k <= 0 || e > 28) return null; const w = ss(28, EDGE, e), Xp = fx(Math.min(v, FLAP)), Yp = -ty((C0 + C1) / 2 + (C1 - C0) / 2 - Math.min(v, FLAP)), S0 = (side ? Xp : Yp) - 3, own = side ? X1 - EDGE : -ty(C1 + EDGE), out = Math.max(0, EDGE - e), ga = (e < EDGE ? S0 + R * out : along + (S0 - own) * w) - along, sep = .75 * ss(16, 5, e); return { da: k * (ga - R * sep), dx: k * (-3 * w + R * out + R * sep), k }; };
  const P = (c, x, n = 0) => { let q = ((c % L) + L) % L; if (q > M) q -= L; const s = q < 0 ? -1 : 1, a = Math.abs(q), th0 = turn(a), sx = x < 0 ? -1 : 1, d = Math.abs(x) - X1, mid = a > C0 && a < C1; let p = [x, s * (ty(a) + n * Math.sin(th0)), th(a) + n * Math.cos(th0)];
    if (mid) { const J = joint(sx, s > 0 ? -1 : 1, -d, Math.min(a - C0, C1 - a), Math.abs(x), true); if (J) { p[0] += sx * J.da; p[1] -= s * J.dx; } }
    else if (d > -5) { const top = a > C1, dn = fd(d); p[0] = sx * fx(d); p[2] += (top ? -1 : 1) * dn; const e = top ? a - C1 : C0 - a, J = joint(sx, s > 0 ? -1 : 1, e, cl(d, 0, FLAP), Math.abs(p[1]), false); if (J) { p[1] += Math.sign(p[1]) * J.da; p[0] += sx * J.dx; } }
    return move(p, 1); };
  P.thin = (c, x) => { let q = ((c % L) + L) % L; if (q > M) q -= L; const a = Math.abs(q), d = Math.abs(x) - X1, mid = a > C0 && a < C1, e = mid ? -d : a > C1 ? a - C1 : C0 - a, k = j(x < 0 ? -1 : 1, q > 0 ? -1 : 1), near = k * ss(11, 5, e) * (mid ? 1 : ss(-6, 0, d)); return Math.max(near, mid ? 0 : ss(-2, 3, d) * ss(4.9, 1.8, HH - fd(d))); };
  const Vv = C1 - C0;
  return Object.assign(P, { HB, HT, HM, X1, V: Vv, fx, fd, 
    // the bound seam at an end: v 0–1 across it, u in from its raw edge, h up from the middle
    rim: (sx, W) => (v, [u, h]) => { const y = (v - .5) * W, d = FLAP + EDGE - u, e = W / 2 - Math.abs(y), J = joint(sx, y < 0 ? -1 : 1, e, FLAP, Math.abs(y), false), p = [sx * (fx(FLAP) + d - FLAP), y, HM - h - 1.65]; if (J) { p[1] += Math.sign(y) * J.da; p[0] += sx * J.dx; } return move(p, 1); },
    // a corner's seam: s from the top, u out from the seam towards the raw edges, k to the end's side of them
    seam: (sx, sy) => (s, u = 0, k = 0) => { const v = Math.min(s, Vv - s), t = ss(0, 7, v), Xp = fx(Math.min(v, FLAP)) - 3 * t, Yp = -ty(C1 - Math.min(v, FLAP)) - 3 * t, h = s < Vv / 2 ? th(C1 - s) : th(C0 + Vv - s); return move([sx * (Xp + R * (u + k)), sy * (Yp + R * (u - k)), h], 1); } }); };
