// An invisible zip: half of it lying face down, a tape with its coil, which lies rolled over and can be turned up round the crease.
import { mix, ss } from '../engine/engine.js';
export const R = 1.15, D = 1.75, PIT = 1.5, PI = Math.PI;
// the coil: a tube with a groove between every turn, along a line c(v) → [x, y, h]
export const coil = (S, c, v0, v1, off = 0, r = R) => { const n = Math.round((v1 - v0) / PIT * 9), pr = S.print([0, v0, 1, v1], 24, (g) => { g.fillStyle = 'rgba(28,32,38,.62)'; for (let k = Math.floor((v0 - off) / PIT); k * PIT + off < v1; k++) g.fillRect(0, (k + .5) * PIT + off - .11, 1, .22); }, 'both');
    S.cloth(18, n, (i, j) => { const a = -i / 18 * 2 * PI, v = mix(v0, v1, j / n), q = r * (.86 + .14 * Math.cos((v - off) / PIT * 2 * PI)), [x, y, h] = c(v); return [x + q * Math.cos(a), y, h + q * Math.sin(a)]; }, (i, j) => [i / 18, mix(v0, v1, j / n)], { t: .08, paper: true, fray: 0, wrong: 1, micro: 0, print: pr }); };
// half a zip lying face down: the tape from the crease at x0 out to the right, and the coil turned phi round the crease
export const half = (S, c, { x0, w, h, y0, y1, phi, off = 0, give = () => 0 }) => { const at = (v) => { const a = phi(v); return [x0 + D * Math.cos(a), v, h + .25 + R * .35 + D * Math.sin(a) * .8]; };
    S.cloth(40, 90, (i, j) => { const v = mix(y0, y1, j / 90), s = i / 40; if (s < .2) { const u = 1 - s / .2, [cx, , ch] = at(v); const k = ss(0, 1, u); return [mix(x0, cx, u * .9), v, mix(h, ch - R * .2, k * u)]; } const x = mix(x0, x0 + w, (s - .2) / .8); return [x, v, h - give(x, v)]; }, (i, j) => [i / 40 * (w + 2), mix(y0, y1, j / 90) - off], { ...c, t: .4, seed: 41, wrong: .97 });
    coil(S, at, y0, y1, off); };
