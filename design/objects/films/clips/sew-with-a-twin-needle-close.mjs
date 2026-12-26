// The close-up only: shown in the bubble of the clip with the same number, and lent to others through near().
// 49. Two needles sew two straight rows at once. Then the corner is lifted: underneath, one thread runs from side to side between them.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, ST, T, needleAt, fedAt, pace } from '../blocks/machine.js'; import { drape } from '../blocks/drape.js'; import { scenes } from '../blocks/scenes.js';
// fresh: from the very end of the piece, nothing sewn yet
export default async (kind, { fresh = false } = {}) => {
  const M = await machine(), { S } = M, G = 4.2, N = fresh ? 18 : 9, GO = 1.2, STOP = 4.3, near = fresh ? -150 : -90, o = { t: T, ...cotton(1280 / 50) };
  const phase = pace((t) => (.4 + .6 * ss(GO + .6, GO + 1.4, t)) * ss(GO - .05, GO + .25, t) * (1 - .7 * ss(STOP - .7, STOP - .05, t)) * (t < STOP), 5, N);
  const sew = (t) => { const c = phase(Math.min(t, 5)), feed = fedAt(c) * ST, done = M.laid(c), far = fresh ? ND + 3 + feed : 120, y = (k) => ND + feed - k * ST;
    M.draw({ needle: needleAt(c), twin: G, lift: 5.2 * (1 - seg(t, .35, .9)), cloth: (give) => S.cloth(150, 110, (i, j) => { const x = mix(-45, 45, i / 150), p = mix(near, far, j / 110); return [x, p, -T / 2 - .5 * give * [-1, 1].reduce((q, s) => q + Math.exp(-((x - s * G / 2) ** 2 + (p - ND) ** 2) / 1.5), 0)]; }, (i, j) => [mix(-45, 45, i / 150), mix(near, far, j / 110) - feed], { ...o, seed: 21 }),
      stitches: [-1, 1].flatMap((s) => [...Array(done + 11)].map((_, i) => i).filter((i) => !fresh || i >= 11).map((i) => [[s * G / 2, y(i - 11)], [s * G / 2, y(i - 10)]])), last: [-1, 1].map((s) => [s * G / 2, y(done)]) }); return S.out; };
  // on the table
  const MM = 100, A = new Studio({ mm: MM, sh: .22, ky: .72, kz: 1, cx: 1, cy: 2, at: [0, 0, 0], reach: 90, soft: 34, light: [-.5, -.3, 1.15] }), X = 36, Y = 23, ta = .8, g = 2.7, n = 130, m = 96, look = { ...cotton(1280 / MM), t: ta }, r2 = Math.hypot(.8, .6), dir = [-.8 / r2, .6 / r2], corner = -(X * .8 + Y * .6), P = 3.4, Q = 21;
  const table = (t) => { const u = seg(t, 5.4, 7.7), f = mix(corner - 1, corner + 45, u); A.begin(); A.ctx.clearRect(0, 0, 1280, 960);
    const go = (p) => drape(p, dir, f, mix(4.6, 2.6, u), { u: .5 + .5 * u, v0: -30, v1: 40, lead: 3, T: ta, sink: .7, sway: .4, one: true });
    A.cloth(n, m, (i, j) => go([mix(-X, X, i / n), mix(-Y, Y, j / m), ta / 2]), (i, j) => [mix(-X, X, i / n), mix(-Y, Y, j / m)], { ...look, seed: 21, wrong: .92 });
    for (const s of [-1, 1]) for (let k = 0; k < Q; k++) { const a = -X + .4 + k * P; A.thread([...Array(12)].map((_, i) => { const q = i / 11; return go([a + P * mix(.07, .93, q), s * g, ta + .1 - .5 * (1 - Math.sin(Math.PI * q) ** .45)]); }), .33); }
    for (let k = 0; k < Q; k++) { const a = -X + .4 + k * P, s = k % 2 ? 1 : -1; A.thread([...Array(14)].map((_, i) => { const q = i / 13; return go([a + P * q, s * mix(-g, g, q), -.24 + .25 * (1 - Math.sin(Math.PI * q) ** .4)]); }), .33, { grey: true }); }
    A.render(); A.flush(); A.fade(20); return A.out; };
  const all = scenes([[sew], [table, 4.55, 5.05]]); return { dur: 9, out: all.out, draw: all.draw };
};
