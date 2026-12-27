// The close-up only: shown in the bubble of the clip with the same number. sewn(t): how far the seam has come, so that the big view keeps the same time.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, ST, needleAt, fedAt, pace } from '../blocks/machine.js';
// N: how many stitches; tone: a darker cloth
export default async ({ N = 26, STOP = 7.4, tone } = {}) => {
  // at the machine: the fold is to the left, the two folded edges to the right, and the seam runs close to them
  const M = await machine({ zoom: .8 }), ms = M.S, GO = 1.2, H = 4 * .8, EDGE = 3, WD = 17, ph = pace((s) => ss(0, .3, s) * (1 - .6 * ss(STOP - GO - .5, STOP - GO, s)), STOP - GO, N), o = { t: .8, ...cotton(1280 / 62), ...(tone ? { tone } : {}) };
  const sew = (t) => { const k = ph(cl(t - GO, 0, STOP - GO)), feed = fedAt(k) * ST, y = (q) => ND + feed - q * ST, done = M.laid(k);
    M.draw({ needle: needleAt(k), lift: 4 * (1 - seg(t, .3, .8) + seg(t, STOP + .1, STOP + .5)), cloth: (give) => { const lay = (l, x0, x1) => ms.cloth(50, 90, (i, j) => { const u = i / 50, x = mix(x0, x1, u), v = mix(-75, y(0) + 2, j / 90), rim = .5 * (1 - Math.sqrt(1 - (1 - cl((x1 - x) / 1.2)) ** 2)) * (l % 2 ? -1 : 1); return [x, v, -H + .4 + l * .8 + rim - .4 * give * (l === 3) * Math.exp(-(x * x + (v - ND) ** 2) / 1.5)]; }, (i, j) => [mix(x0, x1, i / 50), mix(-75, y(0) + 2, j / 90) - feed], { ...o, seed: 5 + 8 * l, flip: l === 1 || l === 2 }); lay(0, EDGE - WD, EDGE); lay(1, EDGE - WD + 1, EDGE); lay(2, EDGE - WD + 1, EDGE); lay(3, EDGE - WD, EDGE); },
      stitches: [...Array(done)].map((_, i) => [[0, y(i)], [0, y(i + 1)]]), last: [0, Math.min(ND + ST, y(done))] }); return ms.out; };
  return { dur: STOP + .6, GO, STOP, out: ms.out, draw: sew, sewn: (t) => fedAt(ph(cl(t - GO, 0, STOP - GO))) / N };
};
