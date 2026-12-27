// The toiletry bag's two tabs. Folded: a strip along x, wrong side up at first, its far and near long edges turned in to the middle and then folded in half towards the far side, so that the open edges lie along the far edge and the fold towards us.
import { mix, cl, ss } from '../engine/engine.js'; import { TAB } from './toiletry-bag.js'; import { hinge } from './turn.js'; import { stitches } from './flow.js';
const PI = Math.PI;
// how far outside the bag's ends the two loops lie and wait, whole in the picture, until they're put in place
export const WAIT = 80;
export const TABS = [[-46, 0], [46, 0]];
// the tab fabric: plain, a shade darker than the rest, so that the tabs can be told from the bag
export const TONE = .2, BIND = .2;
export const strip = (S, look) => { const T = 1, [W, L] = TAB, X = L / 2, Q = W / 4;
  // across the strip from its middle: far folded in, near folded in, and all of it in half. Each fold is an angle and a roundness
  const at = [0]; for (let s = 0; s < W / 2 - .01; ) { s = Math.min(W / 2, s + ([0, Q].some((f) => Math.abs(s - f) < 5) ? .35 : 1.4)); at.push(s); } const n = at.length - 1;
  const half = (dir, a, r, base, tilt, r0) => { let y = 0, h = base, s = 0, P = [[0, h]]; for (let i = 1; i <= n; i++) { const d = at[i] - s, m = Math.max(1, Math.ceil(d / .25)); for (let k = 0; k < m; k++) { const p = s + (k + .5) / m * d, g = tilt * cl(p / (PI * r0 / 2)) + a * cl((p - Q + PI * r / 2) / (PI * r)); y += Math.cos(g) * d / m; h += Math.sin(g) * d / m; } s = at[i]; P.push([dir * y, h]); } return P; };
  const col = ({ far = 0, near = 0, half: hf = 0, p1 = 0, p2 = 0, give = () => 0 }) => { const r = (u) => mix(mix(7, 1.5, ss(.35, 1, u)), .56 * T, p1), lay = (u) => u * PI + ss(.7, 1, u) * .1 * (1 - p1), F = half(1, lay(far), r(far), T / 2, 0, 1), N0 = half(-1, lay(near), r(near), T / 2, 0, 1); const N = N0, lie = (P) => P.map(([y, h]) => [y, Math.max(T / 2, h) + give(y)]);
    // in half: the near part is carried over the far one, the middle of the strip in the middle of the fold, so that the two open edges lie level
    if (hf > 0) { const R = mix(mix(9, 2.6, ss(.3, 1, hf)), 2.05 * T, p2), a = PI * hf, d0 = -a * R / 2, over = (P) => P.map(([y, h]) => { const d = -y - d0; if (d <= 0) return [y, h + give(y)]; const g = Math.min(a, d / R), rest = Math.max(0, d - R * a), k = h - T / 2, Y = -d0 - R * Math.sin(g) - rest * Math.cos(g) + k * Math.sin(g); return [Y, T / 2 + R * (1 - Math.cos(g)) + rest * Math.sin(g) + k * Math.cos(g) + give(Y)]; }); return [...over(N0).reverse(), ...over(F.map(([y, h]) => [y, Math.max(T / 2, h)])).slice(1)]; }
    return [...lie(N).reverse(), ...lie(F).slice(1)]; };
  return { T, col, draw([cx, cy], how, seed = 5, nx = 44, place = (p) => p) { const C = [...Array(nx + 1)].map((_, i) => { const x = mix(-X, X, i / nx); return [x, col(how(x))]; }), m = C[0][1].length - 1; S.cloth(nx, m, (i, j) => place([cx + C[i][0], cy + C[i][1][j][0], C[i][1][j][1]]), (i, j) => [i / nx * L, W / 2 + (j < n ? -at[n - j] : at[j - n])], { ...look, tone: TONE, t: T, seed, flip: true, wrong: .7 }); } }; };
// the finished strip as it lies after pressing, for whoever draws it in col()'s own terms
export const PRESSED = { far: 1, near: 1, half: 1, p1: 1, p2: 1 };
// a strip folded in half on its length: e −1 the left tab, whose right end is laid over its left, 1 the right one. R: how round the loop is
export const loop = (cx, e, u, R = 3.1) => (p) => hinge(p, [e, 0], e * cx, R, PI * u);
// both loops where they belong: raw ends level with the piece's ends (x = ±X), folds inwards, across the middle of the zip. at(e): lifts and moves a whole loop; sewn(e): 0–1 how far it is sewn across
export const loops = (S, look, X, { nx = 34, st = 3.6, r = .34, thick = .6 } = {}) => { const D = strip(S, look), [W, L] = TAB, Q = W / 4, TOP = 5.1 * D.T + .1; return { D, draw(e, move = (p) => p) { const cx = e * (X - L / 2), turn = loop(cx, e, 1), place = (p) => { const q = turn(p); q[2] *= thick; return move(q); }; D.draw([cx, -Q / 2], () => PRESSED, e < 0 ? 5 : 6, nx, place); for (const h of [TOP, -.05]) stitches(S, (s) => place([cx - L / 2 + s, Q / 2 - 3, h]), .6, L - .6, { st, r }); } }; };
