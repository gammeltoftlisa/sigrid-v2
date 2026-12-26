// The close-up only: shown in the bubble of the clip with the same number. sewn(t): how far the seam has come, so that the big view keeps the same time.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, needleAt, fedAt, pace } from '../blocks/machine.js'; import { tucked, along, closer } from '../blocks/tuck.js'; import { dashes } from '../blocks/dart.js';
// what lies beyond a pleat rests on the table again
export const rest = (P, F, d) => { for (const s of F) { const rise = along(P, s + d + 2.5)[1] - along(P, s - d - 2.5)[1]; for (const p of P) p[1] -= rise * ss(s + d - 1, s + d + 8, p[2]); } return P; };
export default async (kind = 'cotton') => {
  const PI = Math.PI, D = 9, STEP = 16, F = [38, 38 + 2 * D + STEP, 38 + 2 * (2 * D + STEP)], LEN = F[2] + D + 34, cuts = F.flatMap((f) => [f - D, f, f + D]);
  // ---- at the machine: the top edge to the right, the pleats go in under the foot one after another
  const Z = .8, M = await machine({ zoom: Z, plate: false }), t0 = .7, o = { ...cloths[kind](1280 * Z / 50), t: t0 }, ST = 4.7, n = 20, GO = 1.2, STOP = 7.6, p = pace((t) => ss(-.05, .3, t) * (1 - .4 * ss(STOP - GO - .5, STOP - GO, t)), STOP - GO, n), pm = M.S.print([0, -70, LEN, 10], 8, (g) => { for (const f of F) { dashes(g, [[f, -70], [f, 10]], .75); g.save(); g.globalAlpha = .55; g.lineWidth = .7; g.beginPath(); g.moveTo(f - 2 * D, -70); g.lineTo(f - 2 * D, 10); g.stroke(); g.restore(); } });
  const Q = rest(tucked(LEN, F.map((s) => ({ s, d: D, u: 1, r: .56 * t0 })), { side: -1, step: .15 }), F, D), topQ = (y) => { let h = 0; for (let i = 1; i < Q.length; i++) if ((Q[i - 1][0] - y) * (Q[i][0] - y) <= 0) h = Math.max(h, Q[i][1]); return h; }, fine = closer(LEN, cuts, 4, .22, 2);
  const sew = (t) => { const k = p(cl(t - GO, 0, STOP - GO)), feed = fedAt(k) * ST, done = M.laid(k), S0 = 1, y = (i) => ND + feed - i * ST;
    // what is sewn first is furthest away
    const pl = (s) => along(Q, s), yy = (a) => ND + feed + S0 - a;
    const H = (Y) => topQ(ND + feed + S0 - Y), foot = Math.max(...[...Array(61)].map((_, i) => (i - 30) * .4).map((q) => H(ND + q) * (1 - ss(3, 12, Math.abs(q)))));
    M.draw({ needle: needleAt(k), lift: foot + 5 * (1 - seg(t, .3, .9) + seg(t, STOP + .1, STOP + .5)), cloth: (give) => M.S.cloth(fine.length - 1, 40, (i, j) => { const [a, h] = pl(fine[i]), x = mix(-68, 9, j / 40), Y = yy(a); return [x, Y, h - t0 / 2 - .4 * give * Math.exp(-(x * x + (Y - ND) ** 2) / 1.5)]; }, (i, j) => [fine[i], mix(-68, 9, j / 40)], { ...o, seed: 5, print: pm }),
      stitches: [...Array(done)].map((_, i) => [[0, y(i)], [0, y(i + 1)], .1, .12 + Math.max(H(y(i)), H(y(i + 1)))]).filter(([a]) => a[1] < 1e3), last: [0, Math.min(ND + ST, y(done))] }); return M.S.out; };
  return { dur: STOP + .6, GO, STOP, out: M.S.out, draw: sew, sewn: (t) => fedAt(p(cl(t - GO, 0, STOP - GO))) * ST + 1 };
};
