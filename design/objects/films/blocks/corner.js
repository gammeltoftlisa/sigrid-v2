// The corner of a bag, inside out, with a square cut out of it. Pulled open, its two short edges meet in one straight line towards us; the side seam lies down the middle of the upper layer.
// corner(S, o, { CUT, FAR, AL, T }) → .draw(u, lift): u 0 as the bag stands, 1 laid flat; lift([x, y, h]) moves what is laid. Nothing changes its length on the way: the four faces only turn about their creases.
import { mix, ss } from '../engine/engine.js';
export const corner = (S, o, { CUT = 21, FAR = 108, AL = 6, T = 1, wide = 1.32 } = {}) => {
  const groove = (m) => -.45 * Math.exp(-((m / .7) ** 2)), R2 = Math.SQRT2;
  return { groove, draw(u, lift = (p) => p) { const p = mix(wide, 0, u), hb = Math.acos(Math.min(1, Math.SQRT1_2 / Math.cos(p / 2))), side = [0, Math.cos(p), Math.sin(p)], bottom = [0, 1, 0], fold = [Math.sin(hb), Math.cos(hb) * Math.cos(p / 2), Math.cos(hb) * Math.sin(p / 2)];
    // a face's point: d along its middle line, m out from it; k how high over the face
    const at = (mid, m, d, k) => { const a = Math.abs(m), s = Math.sign(m) || 1; return lift([s * fold[0] * a * R2, mid[1] * (d - a) + fold[1] * a * R2, mid[2] * (d - a) + fold[2] * a * R2 + k]); };
    const N = 64, rows = 56, D = (i) => mix(CUT, FAR, (i / rows) ** 1.15), M = (i, j) => (j / N * 2 - 1) * D(i), round = (m, d) => ss(0, 1.6, d - Math.abs(m));
    S.cloth(N, rows, (j, i) => at(bottom, M(i, j), D(i), T * (1 - .5 * round(M(i, j), D(i)))), (j, i) => [M(i, j), D(i)], { ...o, t: T, seed: 5, flip: false });
    S.cloth(N, rows, (j, i) => { const m = M(i, j), d = D(i); return at(side, m, d, T * (1 + .5 * round(m, d)) + groove(m)); }, (j, i) => [m0(M(i, j)), D(i)], { ...o, t: T, seed: 21, flip: false });
    for (const s of [-1, 1]) S.cloth(8, rows, (j, i) => { const k = s < 0 ? 1 - j / 8 : j / 8; return at(side, s * k * AL, D(i), 2.35 * T - .75 * Math.pow(1 - k, 3)); }, (j, i) => [s * (60 + j), D(i)], { ...o, t: T, seed: 30 + s, flip: false }); } };
};
const m0 = (m) => m;
