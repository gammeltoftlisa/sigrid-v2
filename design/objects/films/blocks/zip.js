// A closed white zip with visible teeth: woven tape, teeth that grip each other from both sides, and the slider with its pull.
// zip(S, o) → .tape(map), .teeth(map), .slider(map, v, dir, side). map(u, v, h) puts a point of the zip on the table: u across (0 in the teeth), v along, h up from the tape, all mm
import { mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js';
export const HALF = 13, TEETH = 2.9, P = 2.5;
export function zip(S, { from, to, px = 20, seed = 41, half = HALF, tone }) {
  const len = to - from, near = (v, c) => Math.abs(v - c);
  // how high a tooth stands at a place: those of the left side at whole steps, those of the right at halves
  const tooth = (u, v) => { const one = (u, v) => { const d = Math.abs(v - Math.round(v / P) * P) / P; return (1 - ss(.17, .31, d)) * ss(-TEETH, -TEETH + .5, u) * (1 - ss(.75, 1.25, u)); }; return Math.max(one(u, v), one(-u, v + P / 2)); };
  const k = Math.min(px * 1.2, 26), lines = S.print([-half, from, half, to], k, (g) => { g.lineWidth = .32; g.strokeStyle = 'rgba(60,66,74,.13)'; for (const s of [-1, 1]) for (const u of [half - 1.6, half - 2.6]) { g.beginPath(); g.moveTo(s * u, from); g.lineTo(s * u, to); g.stroke(); } }, 'both');
  const gap = S.print([-TEETH - .3, from, TEETH + .3, to], k, (g) => { const c = g.canvas, id = g.getImageData(0, 0, c.width, c.height), w = c.width, h = c.height; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = -TEETH - .3 + (i + .5) / w * (2 * TEETH + .6), v = from + (j + .5) / h * len, a = 1 - tooth(u, v), q = (j * w + i) * 4; const d = a * (1 - ss(TEETH - .5, TEETH + .3, Math.abs(u))); id.data[q] = 255 - 105 * d; id.data[q + 1] = 255 - 100 * d; id.data[q + 2] = 255 - 93 * d; id.data[q + 3] = 255; } g.putImageData(id, 0, 0); }, 'both');
  const tape = (map, n = 70) => S.cloth(26, n, (i, j) => map(mix(-half, half, i / 26), mix(from, to, j / n), 0), (i, j) => [mix(-half, half, i / 26), mix(from, to, j / n)], { t: .5, ...cotton(px), seed, wrong: .97 * (1 - (tone ?? 0)), tone, print: lines });
  const rows = Math.round(len / P * 9), cols = 22, U = (i) => mix(-TEETH - .3, TEETH + .3, i / cols), V = (j) => mix(from, to, j / rows);
  const teeth = (map, sides = [1, -1]) => { for (const s of sides) S.cloth(cols, rows, (i, j) => map(U(i), V(j), s * (.3 + 1.25 * tooth(U(i), V(j)))), (i, j) => [U(i), V(j)], { t: .12, paper: true, fray: 0, wrong: 1 - (tone ?? 0), micro: 0, seed, tone, print: gap }); };
  // parted: only the half on one side (s −1 left, 1 right), its teeth standing free over its edge, so that the halves can lie apart
  const halfTape = (map, s, n = 70) => S.cloth(14, n, (i, j) => { const u = s < 0 ? mix(-half, -.5, i / 14) : mix(.5, half, i / 14); return map(u, mix(from, to, j / n), 0); }, (i, j) => [s < 0 ? mix(-half, -.5, i / 14) : mix(.5, half, i / 14), mix(from, to, j / n)], { t: .5, ...cotton(px), seed, wrong: .97 * (1 - (tone ?? 0)), tone, print: lines });
  const halfTeeth = (map, s) => { const n = 16, stand = (v) => { const q = s < 0 ? v : v + P / 2, d = Math.abs(q - Math.round(q / P) * P) / P; return 1 - ss(.17, .31, d); }, at = (i, j) => { const e = mix(-.7, 1.15, stand(V(j))), u = mix(-TEETH - .3, e, s < 0 ? i / n : 1 - i / n); return s < 0 ? u : -u; };
    S.cloth(n, rows, (i, j) => { const u = at(i, j), w = s < 0 ? u : -u; return map(u, V(j), .3 + 1.25 * stand(V(j)) * ss(-TEETH, -TEETH + .5, w) * (1 - ss(.75, 1.25, w))); }, (i, j) => [at(i, j), V(j)], { t: .12, paper: true, fray: 0, wrong: 1 - (tone ?? 0), micro: 0, seed, tone, print: gap }); };
  // a rounded plate: w and l half sizes, up: how high its top stands, r: how round its corners are
  const plate = (map, w, l, up, r, at, o = {}) => { const n = 26; S.cloth(n, n, (i, j) => { const a = i / n * 2 - 1, b = j / n * 2 - 1, e = Math.max(Math.abs(a), Math.abs(b)), x = a * mix(1, Math.sqrt(1 - b * b / 2), r), y = b * mix(1, Math.sqrt(1 - a * a / 2), r); return map(...at(x * w * (o.taper ? 1 + o.taper * y : 1), y * l, up * Math.pow(1 - Math.pow(e, 5), .5) + (o.base || 0))); }, (i, j) => [i / 9, j / 9], { t: .3, paper: true, fray: 0, wrong: 1, micro: 0, seed: seed + 3 }); };
  // dir: which way along the zip the pull lies; side −1: the zip is seen from its wrong side, where the slider has no pull
  const slider = (map, v, dir = -1, side = 1) => { const at = (x, y, h) => [x, v + dir * y, side * h];
    plate(map, 4.7, 6.2, 2.9, .45, at, { taper: -.12 }); if (side < 0) return;
    plate(map, 1.5, 3.7, 1.7, .7, at, { base: 2.6 });
    plate(map, 2.7, 8.6, .95, .5, (x, y, h) => at(x, y + 12.2, h), { base: 2.7, taper: .16 }); };
  return { tape, teeth, halfTape, halfTeeth, slider };
}
// What is sewn along a line at x = 0 and turned over it to the left, a from 0 (lies to the right) to π. bend(a, r)(s, n) → [x, h]: s from the line, n out from the sheet
export const bend = (a, r) => (s, n = 0) => { const L = Math.PI * r, k = Math.max(1e-5, a / L), q = Math.max(0, Math.min(s, L)), A = k * q; let x = Math.sin(A) / k, h = (1 - Math.cos(A)) / k; const d = s < 0 ? s : s - q; x += Math.cos(A) * d; h += Math.sin(A) * d; return [x - Math.sin(A) * n, h + Math.cos(A) * n]; };
