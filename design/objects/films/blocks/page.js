// A piece of cloth that is turned like a page onto a zip lying still, sewn to it, and turned back. Seen from above; the zip runs up the picture with its teeth at x = 0.
// side −1: along the zip's left edge, 1: its right. The cloth's own s: from the seam (0) out over the cloth, minus into the seam allowance, where it ends level with the tape's edge.
import { mix, ss, cl } from '../engine/engine.js'; import { bend, HALF } from './zip.js';
export const X = 6.6, SA = HALF - X, PIVOT = 5;
// how high what lies over the zip is lifted by its teeth, its slider and the pull
export const over = (x, y) => Math.max(1.5 * ss(4.8, 2.6, Math.abs(x)), 3.2 * ss(7.6, 4.2, Math.abs(x)) * ss(12, 5, Math.abs(y - 32)), 2.8 * ss(5.4, 2, Math.abs(x)) * ss(18, 12, Math.abs(y - 18)));
// base: how high the sheet lies on the tape; T: how thick it is; down: how high it lies on the table beside the zip; under(x): how much higher the table is there, where another cloth already lies
export const page = ({ side = -1, base, T, down = T / 2, under = () => 0 }) => { const fall = (x) => ss(HALF - 6, HALF + 13, side * x), bump = (x, y) => Math.max(over(x, y), under(x));
  return { fall,
    // before it is sewn: a from π (beside the zip, right side up) to 0 (on the zip, wrong side up)
    lay(a) { const F = bend(a, mix(.55 * T, 15, Math.sin(a) ** .8)); return (s, y) => { const [x, h] = F(s + SA + PIVOT, 0), X0 = side * (HALF + PIVOT - x), low = ss(1.7, Math.PI, a) * ss(HALF - 1, HALF + 5, side * X0); return [X0, y, mix(base + Math.max(h, bump(X0, y)), down, low)]; }; },
    // once it is sewn: a from 0 to π, turned back over the seam; the allowance stays where it is
    back(a) { const F = bend(a, mix(.5 * T, 15, Math.sin(a) ** .8)); return (s, y) => { const [x, h] = F(s, 0), X0 = side * (X - x); return [X0, y, mix(base + (s > 0 ? Math.max(h, bump(X0, y)) : 0), down, s > 0 ? ss(1.7, Math.PI, a) * fall(X0) : 0)]; }; } }; };
