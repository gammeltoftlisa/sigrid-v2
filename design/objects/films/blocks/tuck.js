// T2: cloth lifted along a line until its two sides meet, like a roof that closes, and then laid over to one side. Its length never changes.
// The curve across: a table of [y, h, s] with even steps. from: where s = 0 lies, tucks: [{ s, d, u, r }] in order: the fold's middle at s, d deep on each side, u 0–1 flat – closed – laid down, r how round the bends are.
// side 1: laid on towards larger y, -1: back over what comes before it (a pleat)
import { mix, ss, cl } from '../engine/engine.js';
export const tucked = (len, tucks, { step = .25, side = -1, h0 = 0 } = {}) => { const bends = [], up = (u) => ss(0, .56, u) * Math.PI / 2, down = (u) => ss(.44, 1, u) * Math.PI / 2;
  for (const { s, d, u, r } of tucks) { if (u <= 0) continue; const a = up(u), b = down(u), first = side < 0 ? a + b : a - b, last = side < 0 ? a - b : a + b, w = Math.PI * r; bends.push([s - d, first, Math.max(.6, w * Math.abs(first) / Math.PI)], [s, -2 * a, w], [s + d, last, Math.max(.6, w * Math.abs(last) / Math.PI)]); }
  const ang = (s) => bends.reduce((v, [c, t, w]) => v + t * cl((s - c) / w + .5), 0), P = [[0, h0, 0]], n = Math.ceil(len / step); let y = 0, h = h0; for (let i = 0; i < n; i++) { const a = ang((i + .5) * len / n); y += Math.cos(a) * len / n; h += Math.sin(a) * len / n; P.push([y, h, (i + 1) * len / n]); } return P; };
export const along = (P, s) => { const q = cl(s / P[P.length - 1][2]) * (P.length - 1), i = Math.min(P.length - 2, q | 0); return [mix(P[i][0], P[i + 1][0], q - i), mix(P[i][1], P[i + 1][1], q - i)]; };
// samples: close together at the folds, further apart where it's flat
export const closer = (len, at, wide = 9, fine = .35, far = 2.2) => { const o = [0]; let s = 0; while (s < len) { const d = Math.min(...at.map((a) => Math.abs(a - s))); s += mix(fine, far, ss(wide * .3, wide, d)); o.push(Math.min(len, s)); } return o; };
