// The close-up only: shown in the bubble of the clip with the same number. sewn(t): how far the seam has come, so that the big view keeps the same time.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, needleAt, fedAt, pace } from '../blocks/machine.js'; import { dashes } from '../blocks/dart.js';
export default async (kind = 'cotton') => {
  const L = 62, B = 14, PI = Math.PI;
  // ---- at the machine: the fold to the right, nearer and nearer the needle
  const Z = .8, M = await machine({ zoom: Z, plate: false }), Q = Math.atan2(B, L), C = Math.cos(Q), N = Math.sin(Q), ST = 5, n = 15, T = .8, o = { ...cloths[kind](1280 * Z / 50), t: T }, GO = 1.2, STOP = 6.4, p = pace((t) => (.5 + .5 * ss(.2, .8, t)) * ss(-.05, .2, t) * (1 - .55 * ss(STOP - GO - 1.1, STOP - GO - .1, t)), STOP - GO, n), pm = M.S.print([0, -70, 150, 70], 8, (g) => dashes(g, [[0, B], [L, 0]]), true);
  const sew = (t) => { const k = p(cl(t - GO, 0, STOP - GO)), feed = fedAt(k) * ST - 2, done = M.laid(k), put = (a, b, h) => [-(a * N + (b - B) * C), ND + feed - (a * C - (b - B) * N), h], r = T / 2 + .02, w = PI * r / 2, W = 62, half = [...Array(41)].map((_, i) => i < 9 ? w * i / 8 : w + (W - w) * ((i - 8) / 32) ** 1.3), S = [...half.map((v) => -v).reverse(), ...half.slice(1)];
    const lift = 5.2 * (1 - seg(t, GO - .6, GO - .15) + seg(t, STOP + .05, STOP + .35)), y = (i) => ND + feed - i * ST;
    M.draw({ needle: needleAt(k), lift, cloth: (give) => M.S.cloth(110, S.length - 1, (i, j) => { const a = 120 * i / 110, s = S[j], m = Math.abs(s), g = s < 0 ? -1 : 1, th = Math.min(m, w) / r, b = m < w ? r - r * Math.cos(th) : r + m - w, q = put(a, b, -T + g * (m < w ? r * Math.sin(th) : r)); if (g > 0) q[2] -= .5 * give * Math.exp(-(q[0] ** 2 + (q[1] - ND) ** 2) / 1.5); return q; }, (i, j) => [120 * i / 110, S[j]], { ...o, seed: 5, flip: false, print: pm }),
      stitches: [...Array(done)].map((_, i) => [[0, y(i + .4)], [0, y(i + 1.4)], .1, .12]).filter(([, b]) => ND + feed - b[1] < L * 1 / C + 1), last: [0, Math.min(ND + ST, y(done + .4) )] }); return M.S.out; };
  return { dur: STOP + .6, GO, STOP, out: M.S.out, draw: sew, sewn: (t) => fedAt(p(cl(t - GO, 0, STOP - GO))) * ST - 2 };
};
