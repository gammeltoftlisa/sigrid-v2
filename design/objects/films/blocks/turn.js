import { ss } from '../engine/engine.js';
// T1: a whole cloth, with everything on it, turned over like a page. n is the way it goes, f where the axis is along n, r how round the roll is.
// Heights are kept from the cloth's own surface, so what lies on top ends up underneath
export const over = ([x, y, h], [a, b], f, r) => { const d = f - (x * a + y * b); if (d <= 0) return [x, y, h]; const L = Math.PI * r, th = Math.min(Math.PI, d / r), rest = Math.max(0, d - L), m = f - (r - h) * Math.sin(th) + rest, k = m - (x * a + y * b); return [x + a * k, y + b * k, r - (r - h) * Math.cos(th)]; };
// cloth turned over a straight axis, as a soft even roll that sinks behind the bend. n = the way it goes, f = where the axis is along n, r = how round the roll is
export const roll = ([x, y, h], [a, b], f, r, sink) => { const d = f - (x * a + y * b); if (d <= 0) return [x, y, h]; const L = Math.PI * r, th = Math.min(Math.PI, d / Math.max(r, 1e-6)), over = Math.max(0, d - L), D = r * Math.sin(th) - over; const m = d - D; return [x + a * m, y + b * m, h + r * (1 - Math.cos(th)) - 2 * r * sink * ss(0, 95, over)]; };
