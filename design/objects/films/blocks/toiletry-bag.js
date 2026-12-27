// The toiletry bag, built once from Tilda's measurements (../TOILETRY-BAG.md) and used in every one of its films. Millimetres.
// w, h: one outer piece; lw, lh: lining and wadding; notch: [deep, tall]; bands: from the top; zip: its teeth; bind: the binding strip's length
import { mix, cl } from '../engine/engine.js';
export const BAG = {
  S: { w: 241, h: 165, lw: 255, lh: 330, notch: [38, 64], bands: [51, 90, 51], zip: 216, bind: 510 },
  M: { w: 318, h: 216, lw: 330, lh: 432, notch: [51, 90], bands: [64, 114, 64], zip: 292, bind: 635 },
  L: { w: 470, h: 318, lw: 482, lh: 635, notch: [76, 140], bands: [90, 165, 90], zip: 444, bind: 890 },
};
export const SEAM = 6, TAB = [64, 76];
// Seen straight on in every film, so a rectangle is a rectangle and each piece can be known by its shape
export const VIEW = { sh: 0, ky: .8 };
// The outer fabric's print: a small sprig, pale, that stands on its stem. It tells the right side from the wrong one, and which way is up:
// that is why one piece is turned round before they are joined. Laid over a piece of w × h from its lower left corner
export const sprig = (g, w, h, from = 0) => { const DX = 34, DY = 30;
  for (let r = -1; r * DY < h + DY; r++) for (let c = Math.floor(from / DX) - 1; c * DX < w + DX; c++) { g.save(); g.translate(c * DX + (r & 1 ? DX / 2 : 0) + 10, r * DY + 6); g.rotate((r + c) & 1 ? .1 : -.1);
    g.strokeStyle = '#B9BDC2'; g.lineWidth = .9; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(.9, 6, 0, 12); g.stroke();
    g.fillStyle = '#C8CCD0'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(.4, 3.4); g.quadraticCurveTo(s * 5.6, 4, s * 6.4, 9.4); g.quadraticCurveTo(s * 1.4, 8.6, .4, 3.4); g.fill(); }
    g.fillStyle = '#D3D6D9'; for (const a of [-.95, 0, .95]) { g.save(); g.translate(0, 11.4); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-3.6, 3, -2.6, 7.6, 0, 8.4); g.bezierCurveTo(2.6, 7.6, 3.6, 3, 0, 0); g.fill(); g.restore(); }
    g.restore(); } };
export const sprigs = (S, w, h, k = 3) => S.print([0, 0, w, h], k, (g) => sprig(g, w, h));
// Pins for an edge of this length: about 5 cm apart, 12 mm from the ends. → their places, and the order they go in: the ends, the middle, then the gaps
export const pinsFor = (len) => { const n = 2 * Math.round((len - 24) / 104) + 1, x = [...Array(n)].map((_, i) => -len / 2 + 12 + i * (len - 24) / (n - 1)), m = (n - 1) / 2; return { x, order: [0, n - 1, m, ...x.map((_, i) => i).filter((i) => i && i < n - 1 && i !== m)] }; };
// The joined piece and the shape it is cut to. s runs up it from 0 to H with the seam at H / 2; x from −X to X. half(s) is how far out it reaches there; levels: where the notches start and end
export const shape = (size) => { const { w, h, notch: [deep, tall], bands } = BAG[size], H = 2 * (h - SEAM), X = w / 2, o = (H - bands[1] - 2 * tall) / 2, levels = [o, o + tall, H - o - tall, H - o], inside = (s) => (s > levels[0] && s < levels[1]) || (s > levels[2] && s < levels[3]);
  // rows from a to b, two of them just beside each other where the outline steps in or out
  return { w, h, H, X, deep, tall, levels, inside,
    // n + 1 places across, two of them on the notches' inner edges; where the piece is narrow the outer ones are gathered at its edge, so that the cloth's columns run straight all the way
    col: (i, n, s) => { const k = Math.round(n * deep / (2 * X)), x1 = X - deep, x = i <= k ? mix(-X, -x1, i / k) : i >= n - k ? mix(x1, X, (i - n + k) / k) : mix(-x1, x1, (i - k) / (n - 2 * k)); return inside(s) && Math.abs(x) > x1 ? Math.sign(x) * (x1 + (Math.abs(x) - x1) * 1e-3) : x; },
    half: (s) => inside(s) ? X - deep : X, rows: (a, b, step = 3) => { const at = [a, ...levels.filter((v) => v > a && v < b), b], q = []; for (let i = 0; i < at.length - 1; i++) { const n = Math.ceil((at[i + 1] - at[i]) / step); for (let j = 0; j <= n; j++) q.push(mix(at[i] + .01, at[i + 1] - .01, j / n)); } return q; } }; };
// Both halves of the outer piece, their print standing away from the seam. place(x, s) puts a point in the room; whole: not yet cut to its shape
export const halves = (S, G, place, { print, whole, nx = 90, step = 3, from = 0, ...o }) => { for (const [a, b, up, seed] of [[from, G.H / 2, -1, 21], [G.H / 2, G.H - from, 1, 5]]) { const R = G.rows(a, b, step), X = (i, j) => whole ? mix(-G.X, G.X, i / nx) : G.col(i, nx, R[j]); S.cloth(nx, R.length - 1, (i, j) => place(X(i, j), R[j]), (i, j) => [G.X + up * X(i, j), SEAM + up * (R[j] - G.H / 2)], { ...o, seed, print }); } };
// The quilted sandwich, seen from above: lining (wrong side up), wadding, and the outer piece on top. Straight seams 3 cm apart, sewn from the middle outwards.
export const LINES = (G) => [0, 1, -1, 2, -2, 3, -3, 4, -4].map((i) => i * 30 * G.w / 318);
export const sandwich = (S, G, B, { px, cloths, T = 1.4, W = 6, print, k = 1 }) => { const L = LINES(G), lin = { ...cloths.lining(px), t: .9, seed: 9 }, wad = { ...cloths.wadding(px), t: W * .8, seed: 5 }, cot = { ...cloths.cotton(px), t: T }, LX = B.lw / 2, LY = B.lh / 2, MID = G.H / 2;
  // how high the wadding stands at a place; sewn: how far down each seam has come (its s), or nothing at all
  const pad = (x, s, sewn) => { let h = W; if (sewn) L.forEach((l, i) => { const f = sewn[i]; if (f === undefined || s < f - 9) return; h -= (W - 1.1) * (f <= -20 ? 1 : cl((s - f + 9) / 8)) * Math.exp(-((Math.abs(x - l) / 5.4) ** 1.35)); }); return h; };
  const rim = (e) => Math.sqrt(1 - (1 - cl(e / 5)) ** 2 * .9), own = { lin: (x, y) => [x + LX, y + LY], wad: (x, y) => [x + LX, y + LY] };
  const top = (x, s, sewn, trimmed) => { const e = Math.min(G.half(s) - Math.abs(x), s, G.H - s); return 1 + T / 2 + pad(x, s, sewn) * (1 - .65 * (trimmed ?? 0) * (1 - rim(e))) - .7 * Math.exp(-(((s - MID) / 1.3) ** 2)); };
  return { T, W, L, LX, LY, pad, top, cot, lin, wad,
    lining: (put = (p) => p) => S.cloth(80, 90, (i, j) => put([mix(-LX, LX, i / 80), mix(-LY, LY, j / 90), .5]), (i, j) => [i / 80 * 2 * LX, j / 90 * 2 * LY], { ...lin, flip: true }),
    wadding: (put = (p) => p, sewn) => S.cloth(150, 110, (i, j) => { const x = mix(-LX, LX, i / 150), y = mix(-LY, LY, j / 110); return put([x, y, 1 + pad(x, y + MID, sewn) - W * .42]); }, (i, j) => [i / 150 * 2 * LX, j / 110 * 2 * LY], wad),
    outer: (put = (p) => p, sewn, trimmed) => halves(S, G, (x, s) => put([x, s - MID, top(x, s, sewn, trimmed)]), { ...cot, print, nx: 220 * k | 0, step: 4 }),
    // the seams, stitch by stitch, down to where each has come; on: only those on the outer piece (1), or only those beside it (−1)
    seams: (sewn, stitches, o, put = (p) => p, on, flat = on > 0 ? 1 : 0) => L.forEach((l, i) => { if (sewn[i] === undefined) return; const from = MID + LY - 2, to = Math.max(sewn[i], MID - LY + 2), bits = []; if (from <= to) return;
      const cuts = [from, G.H, ...[...G.levels].reverse(), 0, MID - LY].filter((v, k, a) => !k || v < a[k - 1]); for (let k = 0; k < cuts.length - 1; k++) { const a = cuts[k], b = cuts[k + 1], m = (a + b) / 2, over = m > 0 && m < G.H && Math.abs(l) < G.half(m); if (!on || (on > 0) === over) bits.push([a, Math.max(b, to), over]); }
      for (const [a, b, over] of bits) if (a > b) stitches(S, (q) => { const s = a - q; return put([l, s - MID, top(l, s, sewn, flat) + T / 2 - (over ? 0 : T) + .15], s); }, 0, a - b, o); }) }; };
// Pins through the three layers, about 10 cm apart: [x, s], in the order they go in, from the middle and out
export const PINS = (G) => { const n = 2 * Math.floor(G.X / 130) + 1, r = 2 * Math.round(G.H / 180) + 1, x0 = G.X - G.deep - 18 * G.w / 318, q = []; for (let i = 0; i < n; i++) for (let j = 0; j < r; j++) q.push([mix(-x0, x0, i / (n - 1)), mix(30, G.H - 30, j / (r - 1)) + (j === (r - 1) / 2 ? -16 : 0)]); return q.sort((a, b) => Math.hypot(a[0], a[1] - G.H / 2) - Math.hypot(b[0], b[1] - G.H / 2)); };
