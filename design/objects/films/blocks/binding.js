// T2: a binding strip in cross-section, laid with its raw edge along the cloth's edge, wrong side up, and folded round it. u: how far in from the cloth's edge, h: height over the cloth's upper face.
// c1 is the crease the first seam runs in, c2 the one that goes round the edge, c3 the folded edge on the other side. All of them bend the same way.
import { mix, cl } from '../engine/engine.js'; import { trace, at } from './section.js';
export const binding = (Q, T, { reach = 2.2 } = {}) => { const PI = Math.PI, r1 = .56 * T, r2 = 2.15 * T, r3 = .56 * T, c1 = Q, c2 = 2 * Q + .7 * T + r2 * (PI / 2 - 1), u2 = 2 * Q - c2 + PI * r2 / 2, c3 = c2 + (Q + reach - r3 - u2) + PI * (r2 + r3) / 2, W = c3 + Q * .8;
  // a1, a2, a3: how far each crease is turned (Math.PI = right over). hold: the strip stays where it is and the allowance moves. n + 1 points [u, h, s]
  const path = (a1, a2, a3 = PI, { n = 150, hold = false, h0 = .5 * T } = {}) => { const P = trace([0, h0], 0, [[c1 - PI * r1 / 2, 0], [PI * r1, a1], [c2 - c1 - PI * (r1 + r2) / 2, 0], [PI * r2, a2], [c3 - c2 - PI * (r2 + r3) / 2, 0], [PI * r3, a3], [W - c3 - PI * r3 / 2, 0]], .12);
    let q = [...Array(n + 1)].map((_, i) => at(P, W * i / n)); if (hold) { const [u, h] = at(P, c1 + PI * r1 / 2), C = Math.cos(-a1), N = Math.sin(-a1); q = q.map(([a, b, s]) => [(a - u) * C - (b - h) * N + c1 + PI * r1 / 2, (a - u) * N + (b - h) * C + h0, s]); } return q; };
  return { c1, c2, c3, W, T, path }; };
