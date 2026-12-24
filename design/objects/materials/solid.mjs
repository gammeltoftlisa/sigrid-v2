// Notions that stand up from the table (a zip, bias binding, elastic, piping cord), built as real surfaces after photos, with the
// yarns as fine relief, lit softly from the top left and the sky, their own shadow on the table in the picture.
// node solid.mjs zip|bias|elastic|cord out.webp [width]. World: x right, y away, z up; 1 unit = 1 of the drawing's units times K.
import sharp from 'sharp';
const [,, kind, outFile, W0] = process.argv, PI = Math.PI, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, f) => a + (b - a) * f;
const hash = (i, j, s) => { let h = (i * 374761393 + j * 668265263 + s * 974634777) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u) * (1 - v) + (hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u) * v - .5; };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// a surface is a grid of points with texture coordinates in the same units, a relief h(u, v) and a tone
const parts = [];
const surf = (nu, nv, f, { h = null, tone = null, spec = 0, gloss = 30 } = {}) => { const n = (nu + 1) * (nv + 1), P = new Float32Array(n * 3), Q = new Float32Array(n * 2), M = new Float32Array(n * 3);
  for (let i = 0, k = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, k++) { const [p, u, v] = f(i / nu, j / nv, i, j); P.set(p, k * 3); Q[k * 2] = u; Q[k * 2 + 1] = v; }
  const g = (i, j) => { const k = (i * (nv + 1) + j) * 3; return [P[k], P[k + 1], P[k + 2]]; };
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const at = (k) => (k < 0 || k > nu || isNaN(P[(k * (nv + 1) + j) * 3]) ? i : k), a = add(g(at(i + 1), j), g(at(i - 1), j), -1), b = add(g(i, Math.min(nv, j + 1)), g(i, Math.max(0, j - 1)), -1); M.set(unit(cross(a, b)), (i * (nv + 1) + j) * 3); }
  parts.push({ nu, nv, P, Q, M, h, tone, spec, gloss }); };
// many short threads as one part: each a line of points, a break between them
const hairs = (list, r, o) => { const nv = 5, m = list[0].length, rows = list.length * (m + 1); surf(rows - 1, nv, (_, b, i) => { const q = list[i / (m + 1) | 0], k = i % (m + 1); if (k === m) return [[NaN, NaN, NaN], 0, 0]; const T = unit(add(q[Math.min(m - 1, k + 1)], q[Math.max(0, k - 1)], -1)), A = unit(cross(T, Math.abs(T[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), B = cross(T, A), a = b * 2 * PI; return [add(add(q[k], A, r * Math.cos(a)), B, r * Math.sin(a)), k, b]; }, o); };
// a smooth line through points of any length, evenly spaced, each with every number carried along
const line = (pts, ds) => { const g = (i) => pts[cl(i, 0, pts.length - 1)], raw = []; for (let i = 0; i < pts.length - 1; i++) { const p = [g(i - 1), g(i), g(i + 1), g(i + 2)], t = [0]; for (let q = 1; q < 4; q++) t.push(t[q - 1] + Math.max(1e-4, Math.sqrt(Math.hypot(p[q][0] - p[q - 1][0], p[q][1] - p[q - 1][1], p[q][2] - p[q - 1][2])))); const n = 40; for (let k = 0; k < n; k++) { const x = mix(t[1], t[2], k / n), L = (a, b, ta, tb) => a.map((v, c) => ((tb - x) * v + (x - ta) * b[c]) / (tb - ta)); const A = L(p[0], p[1], t[0], t[1]), B = L(p[1], p[2], t[1], t[2]), C = L(p[2], p[3], t[2], t[3]); raw.push(L(L(A, B, t[0], t[2]), L(B, C, t[1], t[3]), t[1], t[2])); } } raw.push(pts[pts.length - 1]);
  const out = [raw[0]]; let need = ds; for (let i = 1; i < raw.length; i++) { let a = raw[i - 1]; const b = raw[i]; let L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); while (L >= need) { const f = need / L; a = a.map((v, c) => mix(v, b[c], f)); out.push(a); L -= need; need = ds; } need -= L; } return out; };
// a band along a path [x, y, z, tilt]: tilt 0 stands on its edge, PI/2 lies flat. section(s, i) gives points [across, out, v]
const sweep = (path, ds, section, o) => { const n = path.length - 1, nv = section(0, 0).length - 1, fr = path.map((p, i) => { const T = unit(add(path[Math.min(n, i + 1)], path[Math.max(0, i - 1)], -1)), side = unit([T[1], -T[0], 0]), up = unit(cross(side, T)), a = p[3] || 0, W = add([up[0] * Math.cos(a), up[1] * Math.cos(a), up[2] * Math.cos(a)], side, Math.sin(a)); return [W, cross(T, W)]; }); let last = -1, sec;
  surf(n, nv, (_, __, i, j) => { if (i !== last) { sec = section(i * ds, i); last = i; } const [a, b, v] = sec[j], [W, N] = fr[i]; return [add(add(path[i], W, a), N, b), i * ds, v]; }, o); return fr; };
const tube = (path, ds, r, o, nv = 20) => sweep(path, ds, (s, i) => { const R = typeof r === 'function' ? r(s, i) : r, A = []; for (let j = 0; j <= nv; j++) { const t = j / nv * 2 * PI; A.push([R * Math.cos(t), R * Math.sin(t), t * R]); } return A; }, o);
const weave = (p, d) => (u, v) => { const a = u / p, b = v / p, i = Math.floor(a), j = Math.floor(b), x = Math.cos(PI * (a - i - .5)), y = Math.cos(PI * (b - j - .5)); return d * ((i + j) & 1 ? .35 + .65 * x * Math.sqrt(y) : .35 + .65 * y * Math.sqrt(x)) + d * .5 * noise(u * .7, j, 3) + d * .4 * noise(i, v * .7, 4); };

const SCENE = {
  // elastic: a flat woven band on its edge, one long length rolled up, with its end laid out in two soft loops
  elastic: { K: 1.04, E: 38, cy: -5, cx: 6, make() {
    const w = 17, t = 1.1, ds = .7, c = [37, 24], r0 = 3.2, r1 = 29, pitch = 1.42, turns = (r1 - r0) / pitch, pts = [];
    const m = Math.round(turns * 40); for (let i = 0; i <= m; i++) { const f = i / m, r = mix(r0, r1, f) + .16 * Math.sin(f * 90), a = -PI / 2 - (f - 1) * turns * 2 * PI * -1; pts.push([c[0] + r * Math.cos(-a - PI), c[1] - r * Math.sin(-a - PI) * -1, w / 2 + .5 * noise(f * turns, 1, 2), 0]); }
    const z = w / 2, tail = [[22, -6], [4, -2], [-12, 4], [-22, 5.5], [-28, 0], [-24, -8], [-8, -21], [8, -33], [15, -41], [11, -47], [1, -45], [-24, -32], [-46, -18], [-57, -9], [-58, 0], [-50, 7], [-39, 8.4], [-28, 7.8], [-17, 6.6]].map(([x, y]) => [x, y, z, 0]);
    const path = line([...pts, ...tail], ds), sec = []; const H = w / 2 - .3;
    for (let k = 0; k <= 6; k++) sec.push([mix(-H, H, k / 6), t / 2, mix(-H, H, k / 6)]); for (let k = 1; k < 5; k++) { const a = PI * k / 5; sec.push([H + .3 * Math.sin(a), t / 2 * Math.cos(a), H + k * .2]); } for (let k = 0; k <= 6; k++) sec.push([mix(H, -H, k / 6), -t / 2, 40 + mix(H, -H, k / 6)]);
    const h = (u, v) => { if (v > 30) v -= 40; const p = .92, r = Math.floor(v / p), a = Math.abs(Math.cos(PI * (v / p - r - .5))), b = .5 + .5 * Math.cos(2 * PI * (u / .95 + (r & 1) * .5 + .3 * noise(u * .4, r, 5))); return .17 * Math.sqrt(a) * (.45 + .55 * b) + .13 * noise(u * 1.7, v * 1.9, 6) + .08 * noise(u * .5, v * 1.1, 7); };
    sweep(path, ds, () => sec, { h, tone: (u, v) => .95 + .4 * h(u, v) });
    const P = path[path.length - 1], T = unit(add(P, path[path.length - 3], -1)), N = unit([T[1], -T[0], 0]); surf(10, 2, (a, b) => [[P[0] + N[0] * (b - .5) * t, P[1] + N[1] * (b - .5) * t, a * w], a * w, b * t], { h: (u, v) => .15 * noise(u * 3, v * 3, 8) });
  } },
  // bias binding: folded in from both sides, wound round a card core, the end running round, over itself and out, folds opening
  bias: { K: 1.02, E: 37, cy: -3, make() {
    const w = 15, ds = .7, c = [4, 32], r0 = 10.8, r1 = 34, pitch = .98, turns = (r1 - r0) / pitch, pts = [], m = Math.round(turns * 40);
    for (let i = 0; i <= m; i++) { const f = i / m, a = PI / 2 + (f - 1) * turns * 2 * PI, r = mix(r0, r1, f) + .12 * Math.sin(f * 60); pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), w / 2 + .5 * noise(f * turns * .7, 1, 2), 0]); }
    const tail = [[-14, 65, 0, 0], [-32, 57, 0, 0], [-45, 42, 0, 0], [-49, 25, 0, 0], [-42, 9, 0, 0], [-24, -3, 0, 0], [0, -10, 0, 0], [26, -17, 0, 0], [44, -18, 0, .0], [54, -10, 0, .03], [53, 2, .3, .1], [42, 10, 1.5, .3], [28, 9, 5, .75], [14, 0, 9.6, 1.25], [2, -14, 6.5, 1.5], [-9, -31, 0, 1.56], [-22, -47, -5, PI / 2], [-40, -61, -6.6, PI / 2]].map(([x, y, z, a]) => [x, y, z + w / 2, -a]);
    const path = line([...pts, ...tail], ds), n = path.length, g = .35;
    const section = (s, i) => { const e = (n - i) * ds, lift = (.04 + .1 * ss(150, 110, e) * 0 + .26 * ss(85, 45, e) + .5 * ss(30, 0, e)), L = w / 2 - g, A = [], flap = (sg) => { const F = []; for (let k = 0; k <= 8; k++) { const f = k / 8, d = L * f, an = lift * (1.25 - .5 * f); F.push([sg * (w / 2 - d * Math.cos(an)), .16 + d * Math.sin(an) + .28 * Math.min(1, f * 6), sg * (30 + d)]); } return F; };
      const a = flap(-1).reverse(), b = flap(1); A.push(...a); for (let k = 0; k <= 8; k++) { const x = mix(-w / 2, w / 2, k / 8), q = (x / (w / 2)) ** 2; A.push([x * .995, -.16 - .12 * (1 - q), x]); } A.push(...b); return A; };
    const wv = weave(.62, .1), h = (u, v) => wv((u + v) * .707, (u - v) * .707) + .1 * noise(u * .18, v * .3, 9);
    sweep(path, ds, section, { h, tone: (u, v) => .96 + .25 * h(u, v) });
    // the card core
    const card = { h: (u, v) => .05 * noise(u * 1.2, v * 1.2, 4), tone: () => .8 }; surf(90, 2, (a, b) => [[c[0] + 8.9 * Math.cos(a * 2 * PI), c[1] + 8.9 * Math.sin(a * 2 * PI), b * (w - .4)], a * 56, b * w], card); surf(90, 2, (a, b) => [[c[0] + mix(8.9, 10.4, b) * Math.cos(a * 2 * PI), c[1] + mix(8.9, 10.4, b) * Math.sin(a * 2 * PI), w - .4], a * 56, b], card);
  } },
  // piping cord with a tape to sew it in by, wound on a spool
  cord: { K: 1.13, E: 34, cy: -22, cx: 7, make() {
    const c = [-8, 14], R = 40, z0 = 2.6, H = 25, plastic = { spec: .16, gloss: 40, tone: () => .9 };
    const disc = (z, hole) => { const prof = [[hole, 0], [hole, 2.2], [hole + .3, 2.5], [R - 5, 2.5], [R - 4.6, 2.75], [R - .8, 2.75], [R - .2, 2.4], [R, 1.6], [R, .7], [R - .5, 0], [hole, 0]]; for (let k = 1; k < prof.length; k++) surf(160, 1, (a, b) => { const r = mix(prof[k - 1][0], prof[k][0], b); return [[c[0] + r * Math.cos(a * 2 * PI), c[1] + r * Math.sin(a * 2 * PI), z + mix(prof[k - 1][1], prof[k][1], b)], a * 6 * r, r]; }, plastic); };
    disc(0, 4.5); disc(z0 + H, 4.5);
    // a plain paper label, a little ink ring round it, and the hub
    surf(160, 6, (a, b) => { const r = mix(14.5, 32.5, b); return [[c[0] + r * Math.cos(a * 2 * PI), c[1] + r * Math.sin(a * 2 * PI), z0 + H + 2.72], a * 100, r]; }, { tone: (u, r) => r > 30.6 && r < 31.2 ? .6 : 1 });
    surf(60, 2, (a, b) => [[c[0] + 4.5 * Math.cos(a * 2 * PI), c[1] + 4.5 * Math.sin(a * 2 * PI), z0 + H + 2.4 - b * 14], a, b], { tone: () => .5 });
    const wv = weave(1.05, .2), rc = 2.25;
    // the tape wound underneath
    surf(240, 4, (a, b) => [[c[0] + 33.6 * Math.cos(a * 2 * PI), c[1] + 33.6 * Math.sin(a * 2 * PI), z0 + b * H], a * 211, b * H], { h: (u, v) => wv(u, v), tone: (u, v) => .88 + .5 * wv(u, v) });
    // the cord: tight turns, the last one climbing; it leaves the spool in front and lies out on the table
    const ds = .5, rr = 35.3, P = [], turn = 4.55; const ang = (a) => [c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a)];
    const free = [[46, 7, rc], [56, 1, rc], [62, -11, rc], [55, -23, rc], [41, -27.5, rc], [28, -25.6, rc + .3], [14, -22.6, z0 + rc - .2]].map((p) => [...p, 0]);
    for (let i = 0; i <= 40 * 4; i++) { const f = i / 40, a = -PI / 2 - f * 2 * PI; P.push([...ang(a), z0 + rc + .15 + f * turn * .97, 0]); }
    const top = []; for (let i = 0; i <= 40; i++) { const f = i / 40, a = f * 2 * PI + .4; top.push([...ang(a), z0 + H - rc - .3 - 3.2 * ss(.35, .62, f) * ss(.98, .7, f), 0]); }
    const yarn = (u, v) => { const row = v / .62, i = Math.floor(row), x = Math.abs(Math.cos(PI * (row - i - .5))), a = .5 + .5 * Math.cos(2 * PI * (u / .85 + (i & 1) * .5)); return .13 * Math.sqrt(x) * (.4 + .6 * a) + .06 * noise(u * 2, v * 2, 5); }, co = { h: yarn, tone: (u, v) => .95 + .45 * yarn(u, v) };
    const all = line([...free, ...P], ds); tube(all, ds, rc, co); tube(line(top, ds), ds, rc, co);
    let n = 0; while (all[n][0] > c[0] + 14 || all[n][1] > 0) n++;
    // its tape lies flat on the table beside it, with a line of small holes where the two meet
    surf(n, 10, (_, b, i) => { const p = all[i], T = add(all[i + 1], all[Math.max(0, i - 1)], -1), side = unit([T[1], -T[0], 0]), near = ss(3, 18, (n - i) * ds), d = 1.4 + b * 7.2; return [[p[0] + side[0] * d * near, p[1] + side[1] * d * near, mix(p[2] - rc * .75, .32, ss(0, .35, b)) + .25 * noise(i * .05, b, 3)], i * ds, b * 7.2]; }, { h: wv, tone: (u, v) => (.94 + .45 * wv(u, v)) * (v > .5 && v < 1.15 && (u / 1.05 % 1 + 1) % 1 > .45 ? .55 : 1) });
    const e = all[0], T = unit(add(e, all[2], -1)), s1 = [T[1], -T[0], 0]; surf(24, 5, (a, b) => { const q = a * 2 * PI, r = rc * b; return [[e[0] + s1[0] * r * Math.cos(q) + T[0] * .35 * (1 - b * b), e[1] + s1[1] * r * Math.cos(q) + T[1] * .35 * (1 - b * b), e[2] + r * Math.sin(q)], r * Math.cos(q), r * Math.sin(q)]; }, { h: (u, v) => .35 * noise(u * 2.6, v * 2.6, 7), tone: (u, v) => .8 + .3 * noise(u * 2.6, v * 2.6, 7) });
  } },
  // hook and loop tape: the hook side peeled up off the loop side, every loop and hook a thread of its own
  velcro: { K: 1.27, E: 42, cy: -10, cx: -1, make() {
    const fi = -.72, d = [Math.cos(fi), Math.sin(fi), 0], sd = [-d[1], d[0], 0], w = 18, U0 = -52, U1 = 45, m = 13.4, R = (i, s) => hash(i, 7, s), at = (u, v, z) => [d[0] * u + sd[0] * v, d[1] * u + sd[1] * v, z];
    const twill = (u, v) => { const a = (u + v * .9) / .62, b = v / .62, f = Math.cos(2 * PI * a); return .1 * f + .06 * Math.cos(2 * PI * b) + .05 * noise(u * 1.5, v * 1.5, 3); }, ribs = (u, v) => { const j = Math.floor(v / .58), f = Math.abs(Math.cos(PI * (v / .58 - j - .5))); return .13 * Math.sqrt(Math.abs(Math.cos(PI * (u / .92 + (j & 1) * .12)))) * (.5 + .5 * f) + .05 * noise(u, v * 1.5, 4); }, fine = (u, v) => .035 * noise(u * 1.9, v * 1.9, 5) + .05 * noise(u * .8, v * .8, 6) + .025 * Math.cos(2 * PI * u / .7) * Math.cos(2 * PI * v / .7);
    // a tape's cross-section: flat top and underside, thin rounded edges
    const sec = (t) => { const A = []; for (let k = 0; k <= 12; k++) A.push([mix(-w, w, k / 12), t]); for (let k = 1; k < 6; k++) { const a = PI * k / 6; A.push([w + t / 2 * Math.sin(a), t / 2 + t / 2 * Math.cos(a)]); } for (let k = 0; k <= 12; k++) A.push([mix(w, -w, k / 12), 0]); for (let k = 1; k < 6; k++) { const a = PI * k / 6; A.push([-w - t / 2 * Math.sin(a), t / 2 - t / 2 * Math.cos(a)]); } A.push([-w, t]); return A; };
    const s1 = sec(.9), top = (j) => j <= 12;
    surf(120, s1.length - 1, (a, _, i, j) => { const u = mix(U0, U1, a), [v, z] = s1[j]; return [at(u, v, z), u, j <= 12 ? v : v + .3 * j]; }, { h: twill, tone: (u, v) => .97 + .5 * twill(u, v) });
    const loops = []; let n = 0; for (let u = U0 + .6; u < U1 - .4; u += .5) for (let v = -m; v < m; v += .5) { n++; if (u < -8 && Math.abs(v) < 11) continue; const x = u + R(n, 1) - .5, y = v + (R(n, 2) - .5) * 1.1, a = R(n, 3) * 2 * PI, l = .7 + 1.5 * R(n, 4), h = .5 + 1.25 * R(n, 5) * R(n, 6) + .25, b = (R(n, 8) - .5) * 1.6, q = []; for (let k = 0; k <= 7; k++) { const f = k / 7, p = Math.sin(PI * f); q.push(at(cl(x + Math.cos(a) * l * (f - .5) - Math.sin(a) * b * p, U0, U1), y + Math.sin(a) * l * (f - .5) + Math.cos(a) * b * p, .85 + h * p)); } loops.push(q); }
    hairs(loops, .075, { spec: .22, gloss: 14, tone: () => 1.02 });
    // the hook side: flat on the loops, then up in a soft bend
    const ds = .5, L = 60, C = [], z0 = 2.1; let u = U0, z = z0; for (let s = 0; u < -4; s += ds) { C.push([u, z, 0]); u += ds; } for (let s = 0; s < L; s += ds) { const th = 1.95 * ss(0, 40, s) - .42 * ss(34, L, s); C.push([u, z, th]); u += Math.cos(th) * ds; z += Math.sin(th) * ds; }
    const s2 = sec(.8), on = (i, v, q) => { const [a, b, th] = C[i]; return at(a - Math.sin(th) * q, v, b + Math.cos(th) * q); };
    surf(C.length - 1, s2.length - 1, (_, __, i, j) => { const [v, q] = s2[j]; return [on(i, v, q), i * ds, j <= 12 ? v : j < 18 ? 60 : 100 + v]; }, { h: (u, v) => v > 70 ? ribs(u, v - 100) : v > 40 ? 0 : fine(u, v), tone: (u, v) => v > 70 ? 1 + .5 * ribs(u, v - 100) : 1 });
    const hooks = []; n = 0; for (let i = 3; i < C.length - 3; i += 3) for (let v = -m; v <= m; v += 1.1) { n++; const y = v + (R(n, 11) - .5) * .5, g = (R(n, 12) - .5) * .5, sg = (n & 1) ? 1 : -1, q = []; if (R(n, 13) < .08) continue; const h = .8 + .35 * R(n, 14), r = .42; for (let k = 0; k <= 8; k++) { const f = k / 8; let a, b; if (f < .4) { a = 0; b = h * f / .4; } else { const t = (f - .4) / .6 * PI * 1.25; a = r * (1 - Math.cos(t)); b = h + r * Math.sin(t); } q.push([y + sg * a * .8 + g * f, -b, sg * a * .6]); } hooks.push(q.map(([yy, b, x]) => { const p = on(i, yy, b), T = C[i][2]; return add(p, at(Math.cos(T), 0, Math.sin(T)), x); })); }
    hairs(hooks, .09, { spec: .4, gloss: 16, tone: () => 1 });
  } },
  // concealed zip: two knitted tapes meeting in a fine line, the teeth hidden behind, parting above a slim slider with a drop-shaped pull
  zip: { K: 1.27, E: 62, cy: 0, make() {
    const A = .6, ca = Math.cos(A), sa = Math.sin(A), at = (p, q, z) => [p * ca - q * sa, p * sa + q * ca, z], w = 11.5, L0 = -58, L1 = 58, S0 = 14;
    const part = (p) => p > S0 ? 5.2 * Math.pow((p - S0) / (L1 - S0), 1.35) : 0;
    for (const sg of [-1, 1]) {
      // columns of knitted loops along the tape, open rows near the outer edge, a rolled edge along the middle
      const col = .72, tex = (u, v) => { const r = Math.floor(v / col), f = v / col - r, op = v > w - 3 && r % 2 === 1 ? 1 : 0, b = .5 + .5 * Math.cos(2 * PI * (u / .72 + (op ? 0 : .5 * (r & 1)))); return op ? .02 + .13 * Math.pow(b, 3) : .14 * Math.sqrt(Math.abs(Math.cos(PI * (f - .5)))) * (.5 + .5 * b) + .05 * noise(u * 2, v * 2, 3); };
      surf(300, 44, (a, b) => { const p = mix(L0, L1, a), v = b * w, roll = Math.exp(-((v / 1.7) ** 2)), wob = .35 * noise(p * .05, sg, 6); const z = .55 + 1.75 * Math.sqrt(1 - (1 - cl(v / 1.5)) ** 2) * Math.exp(-((Math.max(0, v - 1.2) / 2.6) ** 2)) + .35 * noise(p * .06, b * 2, sg + 5); void roll; return [at(p, sg * (.12 + part(p) + v) + wob, z), p, v]; },
        { h: tex, tone: (u, v) => { const r = Math.floor(v / col), op = v > w - 3 && r % 2 === 1; return op ? .66 + 2.2 * tex(u, v) : .9 + .6 * tex(u, v); } });
    }
    const pl = { spec: .22, gloss: 26, tone: () => .93 };
    // slider: a small barrel over the line, a link through it, and the pull lying back over the closed part
    const barrel = (x0, x1, ry, rz, z) => { const P = [], prof = [[0, .01], [0, .75], [.35, .95], [.9, 1], [x1 - x0 - .9, 1], [x1 - x0 - .35, .95], [x1 - x0, .75], [x1 - x0, .01]]; void P; surf(prof.length - 1, 28, (_, b, i) => { const [d, r] = prof[i], t = b * 2 * PI, sq = (v) => Math.sign(v) * Math.pow(Math.abs(v), .75); return [at(x0 + d, ry * r * sq(Math.cos(t)), z + rz * r * sq(Math.sin(t))), d, t]; }, pl); };
    barrel(S0 - 2, S0 + 7.2, 2.5, 2.1, 2.9); barrel(S0 - 4.6, S0 - 1.6, 1.15, 1.2, 3.8);
    const ring = []; for (let i = 0; i <= 48; i++) { const t = i / 48 * 2 * PI; ring.push([...at(S0 - 7 + 4.1 * Math.cos(t), 2.75 * Math.sin(t) * (1 - .22 * Math.cos(t)), 4.4 + .5 * Math.cos(t))]); } tube(line(ring, .35), .35, .62, pl, 12);
    surf(60, 36, (a, b) => { const x = a * 27, f = a, half = f < .12 ? 1.75 : 1.35 + 2.1 * Math.pow(Math.sin(PI * cl((f - .12) / .93)), 1.25) + .4 * ss(.3, .12, f), end = Math.sqrt(cl(1 - Math.pow(cl((f - .93) / .07), 2))) * Math.sqrt(cl(f / .03)), th = f < .16 ? 1 : 1 + .75 * Math.sin(PI * cl((f - .16) / .9)), t = b * 2 * PI, sq = (v) => Math.sign(v) * Math.pow(Math.abs(v), .85); return [at(S0 - 9.4 - x, half * end * sq(Math.cos(t)) , 5 - .7 * f + th * end * sq(Math.sin(t))), x, t]; }, pl);
  } },
};
const sc = SCENE[kind]; sc.make();

// camera: straight from the front, tilted down; everything parallel
const W = +(W0 || 1440), HH = W * .75, SS = 2, pw = W * SS, ph = HH * SS, sE = Math.sin(sc.E * PI / 180), cE = Math.cos(sc.E * PI / 180), PX = pw / 160 * sc.K, D = [0, -cE, sE];
const project = (x, y, z) => [pw / 2 + (x - (sc.cx || 0)) * PX, ph / 2 - (y * sE + z * cE) * PX + sc.cy * -pw / 160, -y * cE + z * sE];
const tris = (fn, put, W2, H2) => { parts.forEach((q, id) => { const { nu, nv, P } = q, n = (nu + 1) * (nv + 1), A = new Float32Array(n), B = new Float32Array(n), Z = new Float32Array(n); for (let k = 0; k < n; k++) { const r = fn(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]); A[k] = r[0]; B[k] = r[1]; Z[k] = r[2]; }
  const tri = (a, b, c, cell, half) => { const x0 = A[a], y0 = B[a], x1 = A[b], y1 = B[b], x2 = A[c], y2 = B[c], ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(ar) < 1e-9) return; const lx = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - .5)), hx = Math.min(W2 - 1, Math.floor(Math.max(x0, x1, x2) - .5)), ly = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - .5)), hy = Math.min(H2 - 1, Math.floor(Math.max(y0, y1, y2) - .5));
    for (let j = ly; j <= hy; j++) for (let i = lx; i <= hx; i++) { const x = i + .5, y = j + .5, u = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / ar, v = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / ar; if (u < -1e-5 || v < -1e-5 || u + v > 1.00001) continue; put(j * W2 + i, Z[a] + (Z[b] - Z[a]) * u + (Z[c] - Z[a]) * v, id, cell, half, u, v); } };
  for (let i = 0, c = 0; i < nu; i++) for (let j = 0; j < nv; j++, c++) { const a = i * (nv + 1) + j, b = a + nv + 1; tri(a, b, a + 1, c, 0); tri(b + 1, a + 1, b, c, 1); } }); };
const NP = pw * ph, zb = new Float32Array(NP).fill(-1e9), sid = new Uint8Array(NP).fill(255), cel = new Uint32Array(NP), fu = new Float32Array(NP), fv = new Float32Array(NP);
tris(project, (k, z, id, c, half, u, v) => { if (z > zb[k]) { zb[k] = z; sid[k] = id; cel[k] = c; fu[k] = half ? 1 - u : u; fv[k] = half ? 1 - v : v; } }, pw, ph);
// what is seen: the point, its direction with the relief added, its tone
const list = []; for (let k = 0; k < NP; k++) if (sid[k] !== 255) list.push(k);
const m = list.length, X = new Float32Array(m * 3), Nn = new Float32Array(m * 3), Ng = new Float32Array(m * 3), To = new Float32Array(m), Ir = new Float32Array(m);
for (let q = 0; q < m; q++) { const k = list[q], s = parts[sid[k]], nv = s.nv, i = cel[k] / nv | 0, j = cel[k] % nv, a = i * (nv + 1) + j, b = a + nv + 1, u = fu[k], v = fv[k], c = [(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v], id = [a, b, a + 1, b + 1];
  const get = (A, d) => { const r = []; for (let e = 0; e < d; e++) r.push(c[0] * A[id[0] * d + e] + c[1] * A[id[1] * d + e] + c[2] * A[id[2] * d + e] + c[3] * A[id[3] * d + e]); return r; };
  const p = get(s.P, 3), t = get(s.Q, 2); let n = unit(get(s.M, 3)); if (dot(n, D) < 0) n = [-n[0], -n[1], -n[2]]; Ng.set(n, q * 3); To[q] = s.tone ? s.tone(t[0], t[1]) : .97;
  if (s.h) { const g = (e) => [s.P[e * 3], s.P[e * 3 + 1], s.P[e * 3 + 2]], pu = add(g(b), g(a), -1), pv = add(g(a + 1), g(a), -1), du = s.Q[b * 2] - s.Q[a * 2], dv = s.Q[(a + 1) * 2 + 1] - s.Q[a * 2 + 1], e = .06, h0 = s.h(t[0], t[1]), hu = cl((s.h(t[0] + e, t[1]) - h0) / e, -1.1, 1.1), hv = cl((s.h(t[0], t[1] + e) - h0) / e, -1.1, 1.1), lu = Math.hypot(...pu) || 1, lv = Math.hypot(...pv) || 1; n = unit(add(add(n, pu, -hu * Math.sign(du || 1) / lu), pv, -hv * Math.sign(dv || 1) / lv)); }
  X.set(p, q * 3); Nn.set(n, q * 3); }
// light: a soft lamp from the top left and a whole sky, each direction with its own shadows
const key = unit([-.5, -.5, .8]), lights = []; for (let i = 0; i < 28; i++) { const a = i * 2.39996, r = .26 * Math.sqrt((i + .5) / 28); lights.push([unit(add(add(key, [1, 0, .77], r * Math.cos(a)), [0, 1, 0], r * Math.sin(a))), .66 / 28]); } for (let i = 0; i < 64; i++) { const z = .12 + .86 * (i + .5) / 64, a = i * 2.39996, r = Math.sqrt(1 - z * z); lights.push([[r * Math.cos(a), r * Math.sin(a), z], .88 / 64]); }
const GR = 4, gw = W / GR, gh = HH / GR, Gi = new Float32Array(gw * gh), RES = 1100, map = new Float32Array(RES * RES); let full = 0;
for (const [d, wt] of lights) { const a = unit(cross([0, 1, .01], d)), b = cross(d, a), sc2 = RES / 230; map.fill(-1e9); tris((x, y, z) => [(x * a[0] + y * a[1] + z * a[2]) * sc2 + RES / 2, (x * b[0] + y * b[1] + z * b[2]) * sc2 + RES / 2, x * d[0] + y * d[1] + z * d[2]], (k, z) => { if (z > map[k]) map[k] = z; }, RES, RES);
  const vis = (x, y, z, bias) => { const i = Math.floor((x * a[0] + y * a[1] + z * a[2]) * sc2 + RES / 2), j = Math.floor((x * b[0] + y * b[1] + z * b[2]) * sc2 + RES / 2); if (i < 0 || j < 0 || i >= RES || j >= RES) return 1; return map[j * RES + i] < x * d[0] + y * d[1] + z * d[2] + bias ? 1 : 0; };
  for (let q = 0; q < m; q++) { const o = q * 3, c = Nn[o] * d[0] + Nn[o + 1] * d[1] + Nn[o + 2] * d[2]; if (c <= 0) continue; if (vis(X[o] + Ng[o] * .3, X[o + 1] + Ng[o + 1] * .3, X[o + 2] + Ng[o + 2] * .3, .16)) Ir[q] += wt * c; }
  full += wt * d[2]; for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const x = ((i + .5) * GR * SS - pw / 2) / PX + (sc.cx || 0), y = -(((j + .5) * GR * SS - ph / 2 + sc.cy * pw / 160) / PX) / sE; Gi[j * gw + i] += wt * d[2] * vis(x, y, 0, .05); } }
for (let pass = 0; pass < 2; pass++) for (const st of [1, gw]) { const c = Gi.slice(); for (let k = 0; k < c.length; k++) { let a = 0; for (let e = -2; e <= 2; e++) { const n = k + e * st; a += c[n >= 0 && n < c.length ? n : k]; } Gi[k] = a / 5; } }
const out = new Float32Array(W * HH * 2), hv = unit(add(key, D));
for (let q = 0; q < m; q++) { const k = list[q], o = q * 3, s = parts[sid[k]], z = X[o + 2]; let v = To[q] * (.5 + Ir[q] * .5); if (s.spec) v += s.spec * Math.pow(Math.max(0, Nn[o] * hv[0] + Nn[o + 1] * hv[1] + Nn[o + 2] * hv[2]), s.gloss); void z; const r = ((k / pw | 0) / SS | 0) * W + ((k % pw) / SS | 0); out[r * 2] += v; out[r * 2 + 1]++; }
const G = (i, j) => Gi[cl(j, 0, gh - 1) * gw + cl(i, 0, gw - 1)], buf = Buffer.alloc(W * HH * 4);
for (let j = 0; j < HH; j++) for (let i = 0; i < W; i++) { const k = j * W + i, c = out[k * 2 + 1], cov = c / SS / SS, x = (i + .5) / GR - .5, y = (j + .5) / GR - .5, I = Math.floor(x), J = Math.floor(y), a = x - I, b = y - J, g = mix(mix(G(I, J), G(I + 1, J), a), mix(G(I, J + 1), G(I + 1, J + 1), a), b), sh = .62 * Math.pow(cl((1 - g / full - .05) / .95), 1.2);
  let v = c ? cl(out[k * 2] / c, 0, 1.02) : 0; v = v > .86 ? .86 + (1 - Math.exp(-(v - .86) * 9)) * .138 : v; const L = [v * 255 - (1 - v) * 7, v * 255 - (1 - v) * 2, v * 255 + (1 - v) * 5], al = cov + (1 - cov) * sh; if (al < .004) continue; for (let e = 0; e < 3; e++) buf[k * 4 + e] = cl((L[e] * cov + [28, 32, 38][e] * (1 - cov) * sh) / al, 0, 255); buf[k * 4 + 3] = 255 * al; }
await sharp(buf, { raw: { width: W, height: HH, channels: 4 } }).webp({ quality: 76, alphaQuality: 88, effort: 6 }).toFile(outFile);
