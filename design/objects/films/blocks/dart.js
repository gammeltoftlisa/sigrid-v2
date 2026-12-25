// A dart, shared by 79 and 80. Lengths in mm along the fold (a) and out from it (b).
import { mix, cl, ss, seg } from '../engine/engine.js'; import { tucked, along } from './tuck.js'; import { hands } from './drape.js';
// the piece folded in half like a roof that closes and is laid away from us. wide(x): half the dart's width there; H: half the piece; t → u 0–1. Wrong side out the whole time
export const roof = (S, look, { X0, X1, H, u, print, line, sewn = 0, nx = 90 }) => { const T = look.t, r = .56 * T, cols = []; for (let i = 0; i <= nx; i++) { const q = hands(i / nx, u, .03), P = tucked(2 * H, [{ s: H, d: H + 30, u: q, r: mix(3.2, r, ss(.25, 1, q)) }], { side: 1 }), low = Math.min(...P.map((p) => p[1])), mid = along(P, H)[0], back = ss(.44, 1, q) * Math.PI / 2, ridge = mix(0, -H * .5, ss(.1, .9, u)) + H * Math.sin(back); cols.push(P.map(([y, h, s]) => [y - mid + ridge, h - low + T / 2, s])); }
  const rows = []; for (let s = 0; s < H - 9; s += 1.6) rows.push(s); for (let s = H - 9; s < H + 9; s += .3) rows.push(s); for (let s = H + 9; s < 2 * H; s += 1.6) rows.push(s); rows.push(2 * H);
  const at = (x, s, up = 0) => { const c = cols[Math.round(cl((x - X0) / (X1 - X0)) * nx)], [y, h] = along(c, s); return [x, y, h + up]; };
  S.cloth(nx, rows.length - 1, (i, j) => { const x = mix(X0, X1, i / nx), [y, h] = along(cols[i], rows[j]); return [x, y, h]; }, (i, j) => [mix(X0, X1, i / nx), rows[j]], { ...look, seed: 5, flip: true, print });
  return at; };
// chalk: broken lines, in the print's millimetres
export const dashes = (g, P, w = .75, on = 3.4, off = 2.2) => { g.save(); g.lineWidth = w; g.lineCap = 'round'; g.globalAlpha = .62; g.setLineDash([on, off]); g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore(); };
