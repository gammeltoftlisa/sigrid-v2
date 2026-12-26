// Two layers that lie on each other with their seam along y = 0 and the allowances towards us, big: the chosen layers' allowances are cut narrower from left to right. px: how far the shears have come, off: how far the strips have been taken away.
import { mix, ss } from '../engine/engine.js'; import { stitches } from './flow.js';
export const trimmed = ({ X, D, T, y0, yc, on }) => (S, look, { px, off = 0, fine }) => { const far = (x) => 7 * Math.cos(x / 70), side = (y) => 13 * ss(20, D, y);
  for (const k of [0, 1]) { const cut = on.includes(k), row = (j, a) => mix(a, D, (j / 70) ** 1.5), put = (x, y) => [x * (1 - side(y) / X), y + far(x) * ss(40, D, y)], h = T * (.5 + 1.05 * k), o = { ...look, seed: k ? 21 : 5, flip: false };
    S.cloth(220, 70, (i, j) => { const x = mix(-X, X, i / 220); return [...put(x, row(j, cut ? mix(y0, yc, ss(1, -1, x - px)) : y0)), h]; }, (i, j) => { const x = mix(-X, X, i / 220); return put(x, row(j, cut ? mix(y0, yc, ss(1, -1, x - px)) : y0)); }, o);
    // the strip sinks away behind the shears, then is taken away
    if (cut && px > -X + 3 && off < 1) { const to = Math.min(X, px); S.cloth(120, 8, (i, j) => { const x = mix(-X, to, i / 120), b = ss(0, 70, px - x); return [x, mix(y0, yc, j / 8) - 7 * b - 230 * off, h + 2.5 * Math.sin(Math.PI * b) * (1 - off)]; }, (i, j) => [mix(-X, to, i / 120), mix(y0, yc, j / 8)], o); } }
  stitches(S, (s) => [s, 0, 2.08 * T], -X + 2, X - 2, { r: fine ? .36 : .6 }); };
