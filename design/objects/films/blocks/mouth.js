// G2: anything sewn into a tube, lying on the table with its opening towards us: a sleeve, a trouser leg, a bag, a cuff, a cushion. It is worked at the top of the edge and rolled on, the way it is done by hand.
// s: where on the cloth, round the edge (0–1). turn: how far it has been rolled, in whole turns. d: millimetres in from the edge. Everything in mm.
import { mix, cl, ss } from '../engine/engine.js'; import { pin } from './pin.js';
const PI = Math.PI, pw = (v, p) => Math.sign(v) * Math.abs(v) ** p;
export const mouth = (S, { a = 88, b = 36, T = 1.6, wide = (d) => 1, high = (d) => 1, crease = 1, wave = () => 0 } = {}) => {
  // the outline, by its own length: 0 at the top, onwards to the right
  // soft cloth: it sags a little over the opening, lies flat underneath and is narrow where it folds at the sides
  const raw = (q) => { const c = Math.cos(q); return [Math.sin(q) * (1 - .015 * Math.sin(3 * q)), c > 0 ? pw(c, 1.18) * (1 + .07 * Math.sin(2 * q + .5) - .05 * Math.cos(4 * q)) : -pw(-c, .8)]; }, tab = [0], N = 720; for (let i = 1; i <= N; i++) { const [x, z] = raw(i / N * 2 * PI), [u, w] = raw((i - 1) / N * 2 * PI); tab.push(tab[i - 1] + Math.hypot(a * (x - u), b * (z - w))); }
  const long = tab[N], ang = (p) => { p = (p - Math.floor(p)) * long; let i = 0, j = N; while (j - i > 1) { const m = (i + j) >> 1; if (tab[m] <= p) i = m; else j = m; } return (i + (p - tab[i]) / (tab[j] - tab[i])) / N * 2 * PI; };
  // off: how far outside (+) or inside (−) the outline it lies; o: another size here (k), flatter (flat), further along the table (y)
  const at = (s, d, off = 0, turn = 0, { k = 1, flat = 1, y = 0, wide: W1 = wide, high: H1 = high, soft = 1, rise = () => 0 } = {}) => { const q = ang(s + turn), D = Math.max(0, d), A = a * k * W1(d), B = b * flat * k * H1(d), [x, z] = raw(q), w = (typeof soft === 'function' ? soft(d) : soft) * crease * ss(10, 120, Math.abs(d)) * Math.min(1, B / 16 + .25), m = 2 * PI * s;
    // folds: some follow the cloth round, some stay where the table and the light make them
    const f = w * (1.9 * Math.sin(6 * m + D * .012 + 1) + 1.2 * Math.sin(11 * m - D * .02 + 2.2) + 2.6 * Math.sin(5 * q + D * .017 + .6) + 1.5 * Math.sin(9 * q - D * .024)) * (.25 + .75 * ss(-.7, .5, z)), nx = x / A, nz = z / B, l = Math.hypot(nx, nz) || 1;
    return [A * x + nx / l * (off + f), y + d - wave(s), rise(d) + B + T * 2.2 + B * z + nz / l * (off + f)]; };
  const M = { long, at, ang, up: (s, turn) => Math.cos(ang(s + turn)),
    // a layer: [d0, d1] of it, its place outside or inside; bend(s, d, off) → [d, off] folds its edge
    layer(look, { d: [d0, d1] = [], off = 0, turn = 0, n = 220, m = 60, bend, dense = 1.6, skew = 0, rows, ...pose }) { if (rows) m = rows.length - 1; const row = rows || [...Array(m + 1)].map((_, j) => mix(d0, d1, (j / m) ** dense)); S.cloth(n, m, (i, j) => { const s = .5 + i / n; let d = row[j], o = off; if (bend) [d, o] = bend(s % 1, d, off); return at(s + skew, d, o, turn, pose); }, (i, j) => [i / n * long, row[j]], look); },
    // a sewn seam along the tube, seen from the wrong side: its allowance pressed open, the stitches between
    open(look, s0, [d0, d1], off, turn, { bend, r = .35, wide: w = 9 } = {}) { const p = (s, d, o) => { if (bend) [d, o] = bend((s + 1) % 1, d, o); return at(s, d, o, turn); }, m = 90, row = (j) => mix(d0, d1, (j / m) ** 1.5); for (const e of [-1, 1]) S.cloth(4, m, (i, j) => p(s0 + e * i / 4 * w / long, row(j), off + .5 + i / 8), (i, j) => [i * 3 + 70, row(j)], { ...look, t: .8, flip: e > 0, seed: 40 }); S.thread([...Array(m + 1)].map((_, j) => p(s0, row(j), off + .9)), r); },
    // a line on the cloth, across or along
    line(pts, r, off, turn, pose) { S.thread(pts.map(([s, d]) => at(s, d, off, turn, pose)), r); },
    // stitches round it at d, from s0 on, as many as are sewn
    seam({ d, s0 = 0, n, done, off, turn, r = .55, h = () => 0, pose }) { for (let i = 0; i < Math.min(done, n + 2); i++) { const s = s0 + i / n; if (Math.cos(ang(s + turn)) < -.55) continue; S.thread([...Array(7)].map((_, e) => { const u = e / 6; return at(s + mix(.1, .9, u) / n, d, off + h(s) + r * .8 * Math.sin(PI * u) ** .5, turn, pose); }), r); } },
    // a pin across the edge, its head towards us. u: 0 not there yet, 1 in its place; into, up, tip: where it goes down, comes up and ends, mm from the edge
    pin(s, u, turn, { off = 0, into = 5, up = 9.5, tip = 21, k = 1, far = 95, edge = 0, pose } = {}) { if (u <= 0) return; if (M.up(s, turn) < -.05) { if (edge === null) return; into = edge - .5; } const x = S.ctx, K = 1280 / S.view.mm * k, z = M.up(s, turn), low = z < -.05, [ax, ay] = S.at(...at(s, into, off, turn, pose)), [bx, by] = S.at(...at(s, into - 10, off, turn, pose)), g = Math.atan2(by - ay, bx - ax), f = Math.hypot(bx - ax, by - ay) / 10 / K; 
      // seen on the slant, so a little shorter
      const e = .55 + .45 * f, go = (1 - ss(0, .72, u)) * far + (1 - ss(.55, 1, u)) * (tip - into + 1); x.save(); x.globalAlpha = ss(0, .22, u); x.translate(ax, ay); x.rotate(g); pin(x, (p, q) => [p * K * e, -q * K], K, { at: -(tip - into) + go, y: 0, into: 0, up: low ? -99 : -(up - into), h: 0 }); x.restore(); } };
  return M; };
// the edge of a tube folded in twice, outwards over the side we see: f1, f2 how far in each fold lies, u1(s), u2(s) how far it has come round the edge
export const twofold = (T, f1, f2, u1, u2) => ({ rows: [...new Set([...Array(11)].map((_, i) => i / 10 * f1).concat([...Array(13)].map((_, i) => f1 + (i - 6) * .3), [...Array(20)].map((_, i) => mix(f1, f2, i / 19)), [...Array(17)].map((_, i) => f2 + (i - 8) * .35)))].sort((p, q) => p - q),
  bend(s, d, off) { const a = u1(s) * PI, b = u2(s) * PI; let D = d, o = off; if (a > 0 && d < f1) { const e = f1 - d; D = f1 - e * Math.cos(a); o = off + e * Math.sin(a) + T * .55 * (1 - Math.cos(a)); } if (b > 0 && D < f2) { const e = f2 - D, piv = off + T * 1.1, q = o - piv; D = f2 - e * Math.cos(b) + q * Math.sin(b); o = piv + e * Math.sin(b) + q * Math.cos(b); } return [D, o]; } });
