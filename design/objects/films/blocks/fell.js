// A flat-felled seam's section at one place, whatever its size. T: the cloth, NAR and WIDE: the two allowances, D: how much of each piece is seen.
import { mix, cl, ss } from '../engine/engine.js'; import { trace, at } from './section.js'; const PI = Math.PI;
export const fell = ({ T, NAR, WIDE, D }) => {
  // the section at one place: q how far the wide one is round the narrow, p how far both are laid down towards us, f how flat they are pressed
  const section = (q, p, f) => { const r = mix(mix(.5 * T, 1.7, Math.sin(PI * p)), 1.02 * T, p), turn = PI / 2 * (1 + p), L = r * turn, near = trace([-D, T / 2], 0, [[D - r, 0], [L, turn], [NAR - 1, 0]]), s0 = D - r + L, a0 = turn, m = at(near, s0), R = mix(2.2, 1.04 * T, Math.max(f, p * .6)), up = NAR - .4, c0 = [m[0] + Math.sin(a0) * T * 1.02, m[1] - Math.cos(a0) * T * 1.02], bend = Math.min(PI * R, WIDE - up);
    const out = trace(c0, a0, [[up, 0], [bend, PI * q * (1 + .06 * (1 - f) * p)], [WIDE - up - bend, 0]]), rb = mix(.5 * T, 3, p), back = trace(c0, a0 + PI, [[.2, 0], [Math.max(.01, rb * PI / 2 * (1 - p)), PI / 2 * (1 - p)], [D, 0]]).map(([y, h, s]) => [y, mix(h, T / 2, ss(0, mix(1.5, mix(9, 6, f), p), s)), s]);
    return { near, far: [...back.slice(1).reverse().map(([y, h, s]) => [y, h, -s]), ...out] }; };
  const dress = (P, n, dense) => { const a = P[0][2], b = P[P.length - 1][2]; return [...Array(n + 1)].map((_, i) => { const u = i / n, s = u < .25 ? mix(a, dense, u / .25) : mix(dense, b, (u - .25) / .75), k = P.findIndex((q) => q[2] >= s - 1e-6), j = Math.max(1, k < 0 ? P.length - 1 : k), w = cl((s - P[j - 1][2]) / (P[j][2] - P[j - 1][2])); return P[j - 1].map((v, c) => mix(v, P[j][c], w)); }); };
  return { section, dress }; };
