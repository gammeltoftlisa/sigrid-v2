// Flat swatches of real materials, built thread by thread (or fibre by fibre) as a height field, lit from the top left and seen
// from above at an angle. node swatch.mjs cotton|wadding|lining|leather|interfacing out.png [width]
// Plane: x to the right, y away from us, h up, 1 unit = 1.25 of the drawing's units; the drawing is 160 x 120.
import sharp from 'sharp';
const [,, kind, outFile, W0] = process.argv;
export const VIEW = { X: 46, Y: 35, KX: 1.25, SH: .32, KY: 1, KZ: .75, CX: 80, CY: 61 };
const { X, Y, KX, SH, KY, KZ, CX, CY } = VIEW, R = 18, MG = 5;                      // R grid points per unit, MG margin round the piece
const GW = Math.round((X + MG) * 2 * R), GH = Math.round((Y + MG) * 2 * R), N = GW * GH;
const H = new Float32Array(N), C = new Float32Array(N), Mac = new Float32Array(N), Thin = new Uint8Array(N);  // height, cover, broad shape
let sd = 7; const rnd = () => { sd = (sd + 0x6D2B79F5) | 0; let q = Math.imul(sd ^ (sd >>> 15), 1 | sd); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };
const hash = (i, j, s) => { let h = (i * 374761393 + j * 668265263 + s * 974634777) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const sm = (t) => t * t * (3 - 2 * t), cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, v) => sm(cl((v - a) / (b - a)));
const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j); return (hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u) * (1 - v) + (hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u) * v - .5; };
const fbm = (x, y, s, o = 3) => { let a = 1, r = 0; for (let k = 0; k < o; k++) { r += a * noise(x, y, s + k * 17); x = x * 2.03 + 5.1; y = y * 2.03 + 1.7; a *= .5; } return r; };
const each = (fn) => { for (let j = 0, k = 0; j < GH; j++) for (let i = 0; i < GW; i++, k++) fn(i / R - X - MG, j / R - Y - MG, k); };
// a fold: a soft ridge along a curved line; steeper on one side when lean isn't 0
const ridge = (x, y, ang, off, w, a, bend = 0, ph = 0, lean = 0) => { const c = Math.cos(ang), s = Math.sin(ang), t = x * c + y * s, d = -x * s + y * c - off - bend * Math.sin(t / 17 + ph), ww = w * (1 + lean * Math.tanh(d / w)); return a * Math.exp(-(d / ww) * (d / ww)) * (.72 + .28 * Math.sin(t / 21 + ph * 2 + 1)); };
const stroke = (pts, w, h, put) => { for (let q = 1; q < pts.length; q++) { const [x0, y0] = pts[q - 1], [x1, y1] = pts[q], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L * R * 1.2)), rr = Math.ceil(w * R) + 1; for (let m = 0; m < n; m++) { const px = (x0 + (x1 - x0) * m / n + X + MG) * R, py = (y0 + (y1 - y0) * m / n + Y + MG) * R, I = Math.round(px), J = Math.round(py); for (let b = -rr; b <= rr; b++) for (let a = -rr; a <= rr; a++) { const i = I + a, j = J + b; if (i < 0 || j < 0 || i >= GW || j >= GH) continue; const d = Math.hypot(i - px, j - py) / R / w; if (d < 1) put(j * GW + i, h * Math.sqrt(1 - d * d), d); } } } };
const curl = (x, y, a, L, k, n = 10) => { const P = [[x, y]]; for (let i = 0; i < n; i++) { a += k * (rnd() - .5) + k * .25; x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; P.push([x, y]); } return P; };
const blur = (A, r, n = 3) => { let a = A.slice(), b = new Float32Array(N); r = Math.max(1, Math.round(r)); const w = 2 * r + 1; for (let q = 0; q < n; q++) { for (let j = 0; j < GH; j++) { let s = 0; const o = j * GW; for (let i = -r; i <= r; i++) s += a[o + cl(i, 0, GW - 1)]; for (let i = 0; i < GW; i++) { b[o + i] = s / w; s += a[o + Math.min(GW - 1, i + r + 1)] - a[o + Math.max(0, i - r)]; } } for (let i = 0; i < GW; i++) { let s = 0; for (let j = -r; j <= r; j++) s += b[cl(j, 0, GH - 1) * GW + i]; for (let j = 0; j < GH; j++) { a[j * GW + i] = s / w; s += b[Math.min(GH - 1, j + r + 1) * GW + i] - b[Math.max(0, j - r) * GW + i]; } } } return a; };

// a woven cloth: warp and weft as round threads going over and under each other, fraying into loose ends past the cut edge
function weave({ p, th, amp, wob, slub, fr, frMin, over, twist, base }) {
  each((x, y, k) => {
    const mx = Math.max(0, Math.abs(x) - X), my = Math.max(0, Math.abs(y) - Y);
    // loose ends bend as they leave the cloth
    const xx = x + (my ? my * my * .35 * noise(x * 1.7, y * .3, 41) * 2 : 0), yy = y + (mx ? mx * mx * .35 * noise(x * .3, y * 1.7, 42) * 2 : 0);
    const u = xx / p + wob * fbm(xx * .11, yy * .05, 1), v = yy / p + wob * fbm(xx * .05, yy * .11, 2), i = Math.floor(u), j = Math.floor(v), a = u - i - .5, b = v - j - .5;
    const wu = th * (1 + slub * 2 * noise(i * 7.3, yy * .16, 11) + slub * noise(i * 3.1, yy * .9, 12)), wv = th * (1 + slub * 2 * noise(xx * .16, j * 7.3, 13) + slub * noise(xx * .9, j * 3.1, 14));
    const s = over(i, j), pu = 1 - (a / wu) ** 2, pv = 1 - (b / wv) ** 2;
    let hu = pu > 0 ? Math.sqrt(pu) * .5 + s * amp * Math.cos(Math.PI * b) : -1, hv = pv > 0 ? Math.sqrt(pv) * .5 - s * amp * Math.cos(Math.PI * a) : -1;
    if (hu > -1) hu += twist * Math.sin((yy / p * 2.2 + a * 3) * 6.283) * .5 + .16 * noise(u * 5, yy * 2.2, 15); if (hv > -1) hv += twist * Math.sin((xx / p * 2.2 + b * 3) * 6.283) * .5 + .16 * noise(xx * 2.2, v * 5, 16);
    if (mx > 0) hu = -1; if (my > 0) hv = -1; if (mx > .12 || my > .12) hu = hv = -1;
    // the last threads at the edge sit a little loose
    const h = Math.max(hu, hv); if (h > -1) { C[k] = 1; H[k] = base + (h + .5) * p * .5; } else if (!mx && !my) { C[k] = 1; H[k] = base; }
  });
  // loose ends along the cut edge: single threads, most of them short, a few long, each bending its own way
  const end = (x, y, a) => { const q = rnd(), L = frMin + fr * q * q * q * (rnd() < .06 ? 1.8 : 1); if (rnd() < .22) return; stroke(curl(x, y, a + (rnd() - .5) * .5, L + .15, .28 + .3 * rnd(), 9), Math.max(.07, p * .24), p * .4, (k, h) => { C[k] = 1; H[k] = Math.max(H[k], base + h); }); };
  for (let x = -X; x < X; x += p) { end(x, -Y, -Math.PI / 2); end(x, Y, Math.PI / 2); } for (let y = -Y; y < Y; y += p) { end(-X, y, Math.PI); end(X, y, 0); }
}
// many fibres lying over each other: evened out, so the surface shows them without growing where they pile up
const felt = (A, r, to) => { const b = blur(A, r * R, 2); let s = 0, n = 0; for (let k = 0; k < N; k++) if (C[k]) { A[k] -= b[k]; s += A[k] * A[k]; n++; } s = to / Math.sqrt(s / n); for (let k = 0; k < N; k++) if (C[k]) H[k] += Math.max(-2.4 * to, Math.min(3 * to, A[k] * s)); };
// distance to the nearest and second nearest of scattered points: the pebbles of leather
const cells = (x, y, s, jit = .85) => { const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const I = i + w, J = j + q, d = Math.hypot(I + .5 + jit * (hash(I, J, s) - .5) - x, J + .5 + jit * (hash(I, J, s + 1) - .5) - y); if (d < a) { b = a; a = d; id = hash(I, J, s + 2); } else if (d < b) b = d; } return [a, b, id]; };
const inside = (x, y, r = 0) => { const dx = Math.max(0, Math.abs(x) - X + r), dy = Math.max(0, Math.abs(y) - Y + r); return r - Math.hypot(dx, dy) + (dx || dy ? 0 : Math.min(X - Math.abs(x), Y - Math.abs(y)) - r); };
const M = {
  cotton: {
mac: (x, y) => .8 + .9 * fbm(x * .035, y * .045, 61, 2) + ridge(x, y, -.6, 9, 6.5, 3.4, 3.5, .4, -.4) + ridge(x, y, -.42, -13, 5, 2.6, 3, 2.1, .35) + ridge(x, y, -.8, 29, 6, 2.6, 2, 3.4, -.3) + ridge(x, y, -.2, -29, 4, 1.3, 1.5, 1, .2),
    make() { weave({ p: .43, th: .56, amp: .24, wob: 2.4, slub: .34, fr: 2.2, frMin: .1, over: (i, j) => (i + j) & 1 ? 1 : -1, twist: .05, base: .1 });
      // short loose fibres lying on the surface
      for (let q = 0; q < 2600; q++) { const x = (rnd() * 2 - 1) * X, y = (rnd() * 2 - 1) * Y; stroke(curl(x, y, rnd() * 6.3, .8 + rnd() * 1.6, 1.2), .055, .06, (k, h) => { H[k] += h * .5; }); } },
    micro: .5, broad: 1.7, amb: .46, dif: .7, ao: .4, spec: 0, thick: .4 },
  // lining: fine, dense and smooth; the light runs in long bands along liquid folds
  lining: {
    mac: (x, y) => .6 + .7 * fbm(x * .03, y * .035, 71, 2) + ridge(x, y, 1.0, 21, 5.2, 2.5, 4, .2, -.4) + ridge(x, y, .86, 3, 3.6, 1.5, 4.5, 1.6, .35) + ridge(x, y, 1.1, -15, 5.6, 2.6, 3.5, 2.9, -.3) + ridge(x, y, .95, -36, 4.6, 1.8, 4, 4.1, .3),
    make() { weave({ p: .27, th: .6, amp: .16, wob: .5, slub: .08, fr: 3.2, frMin: .1, over: (i, j) => ((i + j) % 3 + 3) % 3 ? 1 : -1, twist: 0, base: .05 }); },
    micro: .42, broad: 1.7, amb: .5, dif: .44, ao: .24, q: 92, spec: .36, gloss: 22, sm: 1.7, sf: .1, thick: .26 },
  // leather: rounded pebbles of different sizes with fine creases between, a soft satin light, thick with a clean cut edge
  leather: {
    mac: (x, y) => 1.2 + 1.5 * fbm(x * .03, y * .035, 81, 2) + ridge(x, y, .5, 9, 11, 2.6, 3, .4, -.2) + ridge(x, y, .42, -22, 9, 1.9, 3, 2.4, .2),
    make() { each((x, y, k) => { const d = inside(x + .1 * noise(x * .2, y * .2, 5), y + .1 * noise(x * .2, y * .2, 6), 1.2); if (d <= 0) return; C[k] = 1;
      const wx = x + 1.1 * fbm(x * .22, y * .22, 3, 2), wy = y + 1.1 * fbm(x * .22, y * .22, 4, 2), sc = .98 + .12 * fbm(x * .05, y * .05, 9, 2), [a, b, id] = cells(wx * sc * .92, wy * sc * 1.12, 31), g = b - a, [a2, b2] = cells(wx * 2.1 + 3, wy * 2.2, 37);
      const big = Math.sqrt(cl(g / .62)) * (.7 + .5 * id), fine = ss(0, .4, b2 - a2), deep = .55 + .9 * (fbm(x * .09, y * .09, 12, 2) + .5);
      H[k] = 1.15 + .15 * big * deep + .035 * fine * big + .03 * noise(x * 5, y * 5, 8) - .5 * Math.exp(-d / .22); }); },
    side: (x, y, h, top, v) => (.84 - .13 * ss(.3, 1.4, top - h) + .1 * noise(x * 2.2, h * 5, 3) + .1 * noise(x * 7 + y * 5, h * 9, 4)),
    micro: .5, broad: 1.6, amb: .46, dif: .6, ao: .36, spec: .13, gloss: 12, sm: 1.3, sf: .5, thick: 1.5 },
  // wadding: thick and airy, all fibres; soft rounded edges with fibres standing out
  wadding: {
    mac: () => 0,
    make() { const TH = 5.2; each((x, y, k) => { const d = inside(x + .7 * fbm(x * .5, y * .5, 5, 3), y + .7 * fbm(x * .5, y * .5, 6, 3), 1.6); if (d <= 0) return; C[k] = 1; H[k] = TH * Math.pow(1 - Math.pow(1 - cl(d / 3.4), 2.4), .55) + .7 * fbm(x * .1, y * .12, 7, 2) + .12 * fbm(x * .7, y * .7, 8, 2); });
      const A = new Float32Array(N), put = (k, h) => { if (C[k]) A[k] += h; }, out = (k, h) => { if (!C[k]) { C[k] = 1; Thin[k] = 1; H[k] = up + h; } }; let up = 1;
      const lay = (n, w, h, L0, L1, bend, edge) => { for (let q = 0; q < n; q++) { let x = (rnd() * 2 - 1) * X, y = (rnd() * 2 - 1) * Y; if (edge) { if (rnd() < X / (X + Y)) y = (rnd() < .5 ? -1 : 1) * (Y - .5); else x = (rnd() < .5 ? -1 : 1) * (X - .5); } up = .3 + 3.6 * rnd(); const P = curl(x, y, rnd() * 6.283, L0 + rnd() * L1, bend, 14); if (!edge && inside(...P[P.length - 1]) < .3) continue; stroke(P, w, h * (.5 + rnd()), edge ? out : put); } };
      lay(42000, .06, .05, 1, 2.6, .5); lay(9000, .07, .1, 1.4, 3.4, .55); felt(A, .6, .034); lay(2600, .05, .04, .5, 1.5, .45, true); },
    side: (x, y, h, top, v) => .93 - .13 * ss(0, 4.4, 4.6 - h) + .06 * fbm(x * .7 + y, h * 1.6, 9, 3) + .05 * noise(x * 2.5 + h * 6, h * 4, 10),
    micro: .62, broad: 1, amb: .64, dif: .44, ao: .12, aoR: .8, spec: 0, thick: 9, edge: .3, floor: .78 },
  // interfacing: a thin, crisp sheet of long fibres pressed together at random, a little cloudy where they lie denser
  interfacing: {
    mac: (x, y) => .5 + .5 * fbm(x * .022, y * .03, 91, 2) + 1.5 * Math.exp(-((((X - x) * .8 + (Y - y)) / 13) ** 2)) + .8 * Math.exp(-((((X + x) + (Y + y) * .8) / 11) ** 2)),
    make() { each((x, y, k) => { if (inside(x, y, .15) <= 0) return; C[k] = 1; H[k] = .12 + .035 * fbm(x * .9, y * .9, 5, 3); });
      const A = new Float32Array(N), put = (k, h) => { if (C[k]) A[k] += h; }; const lay = (n, w, h, L0, L1, b) => { for (let q = 0; q < n; q++) stroke(curl((rnd() * 2 - 1) * X, (rnd() * 2 - 1) * Y, (rnd() < .35 ? (rnd() - .5) * 1.8 : rnd() * 6.283), L0 + rnd() * L1, b, 12), w, h * (.5 + rnd()), put); };
      lay(34000, .05, .05, 1.5, 5, .3); lay(3000, .06, .09, 3, 7, .25); felt(A, .55, .021); },
    micro: .5, broad: 1.7, amb: .46, dif: .62, ao: .3, aoR: .5, spec: 0, thick: .32 },
};
const m = M[kind]; m.make();
each((x, y, k) => { Mac[k] = Math.max(0, m.mac(cl(x, -X - 1, X + 1), cl(y, -Y - 1, Y + 1))); });
// light: the broad shape and the threads each give their slope; hollows between threads go darker, folds throw a soft shadow
const el = .86, az = 2.36, lx = Math.cos(az) * Math.cos(el), ly = Math.sin(az) * Math.cos(el), lz = Math.sin(el);
const T = new Float32Array(N); for (let k = 0; k < N; k++) T[k] = C[k] ? H[k] + Mac[k] : 0;
const F = H.slice(); { let s = 0, n = 0; for (let k = 0; k < N; k++) if (C[k]) { s += H[k]; n++; } s /= n; for (let k = 0; k < N; k++) if (!C[k]) F[k] = s * .6; }
const near = blur(F, (m.aoR || .45) * R), wide = blur(Mac, 7 * R), V = new Float32Array(N), Sp = new Float32Array(N), cast = new Float32Array(N);
for (let j = 0; j < GH; j += 3) for (let i = 0; i < GW; i += 3) { const k = j * GW + i; let s = 0; for (let t = 1; t < 26; t++) { const d = t * .6, ii = Math.round(i + lx / Math.cos(el) * d * R), jj = Math.round(j + ly / Math.cos(el) * d * R); if (ii < 0 || jj < 0 || ii >= GW || jj >= GH) break; s = Math.max(s, (Mac[jj * GW + ii] - Mac[k] - d * Math.tan(el) * .62) / (.6 + d * .22)); } for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) if (i + a < GW && j + b < GH) cast[k + b * GW + a] = cl(s); }
const castB = blur(cast, .7 * R);
for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) { const k = j * GW + i, g = R / 2, mx = (Mac[k + 1] - Mac[k - 1]) * g, my = (Mac[k + GW] - Mac[k - GW]) * g, fx = cl((F[k + 1] - F[k - 1]) * g, -1.6, 1.6) * m.micro, fy = cl((F[k + GW] - F[k - GW]) * g, -1.6, 1.6) * m.micro;
  const nx = -mx * m.broad - fx, ny = -my * m.broad - fy, L = Math.hypot(nx, ny, 1), d = Math.max(0, (nx * lx + ny * ly + lz) / L), ao = cl(1 - m.ao * cl((near[k] - F[k]) * 7, -.4, 1) - .07 * cl(wide[k] - Mac[k], -1, 3));
  V[k] = (m.amb + m.dif * d * (1 - .5 * castB[k])) * ao; if (m.floor && V[k] < m.floor + .1) V[k] = m.floor + .1 * Math.exp((V[k] - m.floor - .1) * 6);
  if (m.spec) { const sx = -mx * m.sm - fx * m.sf, sy = -my * m.sm - fy * m.sf, Q = Math.hypot(sx, sy, 1), vy = -.6, vz = .8, hx = lx, hy = ly + vy, hz = lz + vz, HL = Math.hypot(hx, hy, hz); Sp[k] = m.spec * Math.pow(Math.max(0, (sx * hx + sy * hy + hz) / Q / HL), m.gloss) * (1 - .6 * castB[k]); } }
// seen from above at an angle: for each point of the picture, go down along the line of sight until it meets the material
const W = +(W0 || 1440), HH = W * .75, SS = 2, px = W * SS, py = HH * SS, S = 160 / px, buf = Buffer.alloc(W * HH * 4), Tm = T.reduce((a, b) => Math.max(a, b), 0);
const at = (A, x, y) => { const i = (x + X + MG) * R, j = (y + Y + MG) * R; if (i < 0 || j < 0 || i >= GW - 1 || j >= GH - 1) return 0; const I = i | 0, J = j | 0, a = i - I, b = j - J, k = J * GW + I; return (A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + GW] * (1 - a) + A[k + GW + 1] * a) * b; };
const st = Math.max(24, Math.ceil(Tm / Math.min(.16, m.thick * .45))), row = new Float32Array(W * 2);
for (let r = 0; r < HH; r++) { row.fill(0);
  for (let b = 0; b < SS; b++) for (let c = 0; c < px; c++) { const sx = (c + .5) * S - CX, sy = CY - (r * SS + b + .5) * S; let hit = 0, v = 0, lo = 0, hi = Tm + .02;
    const go = (h) => { const y = (sy - KZ * h) / KY; return [(sx - SH * y) / KX, y]; };
    for (let t = 0; t <= st; t++) { const h = (Tm + .02) * (1 - t / st), [x, y] = go(h); if (at(C, x, y) > .5) { const q = at(T, x, y); if (q >= h && q - h < (Thin[Math.round((y + Y + MG) * R) * GW + Math.round((x + X + MG) * R)] ? .14 : m.thick)) { hit = 1; lo = h; break; } } hi = h; }
    if (!hit) continue;
    for (let q = 0; q < 6; q++) { const h = (lo + hi) / 2, [x, y] = go(h); if (at(C, x, y) > .5 && at(T, x, y) >= h) lo = h; else hi = h; }
    const [x, y] = go(lo), top = at(T, x, y); v = at(V, x, y) + at(Sp, x, y); if (m.side && top - lo > (m.edge || .25)) v = m.side(x, y, lo, top, v); row[(c / SS | 0) * 2] += v; row[(c / SS | 0) * 2 + 1] += 1; }
  for (let c = 0; c < W; c++) { const n = row[c * 2 + 1], o = (r * W + c) * 4; if (!n) continue; let v = cl(row[c * 2] / n, 0, 1.02); v = v > .86 ? .86 + (1 - Math.exp(-(v - .86) * 9)) * .138 : v; const g = v * 255, d = (1 - v); buf[o] = cl(g - d * 7, 0, 255); buf[o + 1] = cl(g - d * 2, 0, 255); buf[o + 2] = cl(g + d * 5, 0, 255); buf[o + 3] = 255 * n / SS / SS; } }
await sharp(buf, { raw: { width: W, height: HH, channels: 4 } })[outFile.endsWith('.webp') ? 'webp' : 'png'](outFile.endsWith('.webp') ? { quality: m.q || 72, alphaQuality: 80, effort: 6 } : {}).toFile(outFile);
