// 67. Wrong sides together and a narrow seam, already sewn. The allowance is trimmed. The piece is folded the other way round the seam, right sides together, and pressed.
// The second seam is sewn a little further in, and seen from the end the raw edges lie shut in between the two.
import { Studio, seg, mix, cl, ss, W, H } from '../engine/engine.js'; import { cloths, cotton } from '../engine/cloths.js'; import { trim } from '../blocks/trim.js'; import { ironing, calm } from '../blocks/iron.js'; import { drape } from '../blocks/drape.js'; import { row, trace, quarterEnd } from '../blocks/section.js'; import machine, { ND, ST, needleAt, fedAt, pace } from '../blocks/machine.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => {
  const MM = 118, A = new Studio({ mm: MM, sh: .1, ky: .72, kz: 1, cx: 0, cy: 6, at: [0, 0, 0], reach: 120, soft: 30 }), C = await trim(A, cloths[kind](1280 / MM), { T: .95, dur: 5, layers: [{ y0: -10 }, { y0: -10 }], cuts: [{ on: [0, 1], yc: -4, T0: 1.2, strokes: [.6, .55], back: .25 }], flips: [true, false] });
  const cut = (t) => { A.begin(); A.ctx.clearRect(0, 0, W, H); C.draw(t); A.render({ table: .24 }); A.flush(); A.fade(40); return A.out; };
  // folded round the seam: everything, the allowance too, goes through the same roll
  const M2 = 150, B = new Studio({ mm: M2, sh: .22, ky: .6, kz: 1, cx: 0, cy: 14, at: [0, 0, 0], reach: 150, soft: 40 }), T = 1.1, w = 6, D = 46, X0 = -62, X1 = 62, PI = Math.PI, I = await ironing(B), look = { ...cloths[kind](1280 / M2), t: T }, F0 = 3.75, F1 = 5.25, gl = I.glide({ A: 5.75, B: 7.35, x0: 48, x1: -50, y: 9, h0: 3.4 * T, sc: .84 });
  const ys = [...Array(91)].map((_, i) => D * (i / 90) ** 1.7);
  const fold = (t, end) => { const u = seg(t, F0, F1), fl = gl.passed(t), give = gl.give(t); B.begin(); B.ctx.clearRect(0, 0, W, H); Object.assign(B.view, end ? { mm: 36, sh: .42, ky: .34, cx: 13, cy: 5.5 } : { mm: M2, sh: .22, ky: .6, cx: 0, cy: 14 });
    const go = ([x, y, h]) => { const p = fl(x), r = mix(mix(7.5, 3.3, ss(.45, 1, u)), 2 * T, p), f = mix(-D - 6, PI * r / 2, u), q = drape([x, y, h], [0, 1], f, r, { u, v0: X0, v1: X1, lead: 7, T, sink: 0, sway: 1 - p });
      // past the raw edges the two layers come down on each other
      const top = ss(.96, 1, u) * ss(2 * T, 2.6 * T, q[2]), down = ss(w, w + 16, q[1]) * ss(.8, 1, u); return [q[0], q[1], q[2] - Math.max(0, h < 2 * T && y < 0 ? down * Math.max(0, 2 * r - 2 * T) * (top || ss(.8, 1, u)) : 0) + give(q[0], q[1]) * .5]; };
    const E = end ? quarterEnd(B, X1) : B, lk = end ? { ...cloths[kind](1280 / 36), t: .88, micro: .035 } : look, nx = 90, X = (i) => mix(X0, X1, i / nx);
    // the finished section, seen from the end: each piece turns in at the fold and ends in its allowance; past the raw edges they lie on each other
    if (end) { const r = .52 * T, P = trace([D, T / 2], PI, [[D - r, 0], [PI * r, -PI], [w, 0]]), n = P.length - 1, side = (up) => P.map(([y, h]) => { const sink = up ? T * 2.1 * ss(w + .6, w + 5, y) : 0; return [y, (up ? 4.2 * T - h : h) - sink]; });
      const a = side(false), b = side(true); E.cloth(60, n, (i, j) => [mix(X0, X1, i / 60), ...a[n - j]], (i, j) => [mix(X0, X1, i / 60), P[n - j][2]], { ...lk, seed: 5 }); E.cloth(60, n, (i, j) => [mix(X0, X1, i / 60), ...b[j]], (i, j) => [mix(X0, X1, i / 60), 200 + P[j][2]], { ...lk, seed: 21 });
      E.thread([...Array(9)].map((_, i) => [X1 + .25, 1.5 + .12 * Math.sin(PI * i / 4), mix(1.05 * T, 3.15 * T, i / 8)]), .3); // the first seam, holding the two together
      row(E, X0, X1, 3.2, (x, l) => [x, w + 6.4, 2.05 * T + l], .3); B.render({ table: .24 }); B.flush(); B.fade(40); return B.out; }
    for (const s of [-1, 1]) { // the piece, then its standing allowance: one cloth, turned up at the seam
      const n = ys.length, prof = []; for (let i = n - 1; i > 0; i--) prof.push([s * (T / 2 + ys[i]), T / 2]); for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; prof.push([s * (T / 2 + .5 * (1 - Math.sin(a))), T / 2 + .5 * (1 - Math.cos(a))]); } for (let i = 1; i <= 16; i++) prof.push([s * T / 2, T / 2 + .5 + (w - .5) * i / 16]); const P = s > 0 ? prof : prof.slice().reverse(), m = P.length - 1;
      E.cloth(nx, m, (i, j) => go([X(i), P[s > 0 ? m - j : m - j][0], P[m - j][1]]), (i, j) => [X(i), s * (s > 0 ? m - j : j) * .8 + s * 200], { ...lk, seed: s > 0 ? 5 : 21 }); }
    if (u < .5) row(B, X0, X1, 3.2, (x, l) => go([x, -T - l, T / 2 + 1.6]), .34);
    gl.put(t); B.render({ table: .24 }); B.flush(); B.fade(40); return B.out; };
  // the second seam: the fold to the right, the raw edges inside it as a soft ridge
  const M = await machine({ zoom: .84 }), S = M.S, N = 9, T3 = .45, GO = 8.35, STOP = 11, OUT = 7.4, phase = pace((t) => (.5 + .5 * ss(GO + .5, GO + 1.2, t)) * ss(GO - .05, GO + .2, t) * (1 - .7 * ss(STOP - .6, STOP - .05, t)) * (t < STOP), 14, N), o = { t: T3, ...cotton(1280 / 50) };
  const r = .62, sec = [], RID = (x) => .75 * ss(.8, 2.4, x); for (let i = 0; i <= 60; i++) { const x = mix(-60, OUT, (i / 60) ** .6); sec.push([x, RID(x)]); } for (let i = 1; i <= 10; i++) { const a = i / 10 * PI; sec.push([OUT + r * Math.sin(a), RID(OUT) - r * (1 - Math.cos(a))]); } for (let i = 1; i <= 30; i++) sec.push([mix(OUT, -60, i / 30), RID(OUT) - 2 * r]);
  const sew = (t) => { const c = phase(t), feed = fedAt(c) * ST, done = M.laid(c), y = (k) => ND + feed - k * ST;
    M.draw({ needle: needleAt(c), lift: 5.2 * (1 - seg(t, GO - .6, GO - .1)), cloth: (give) => S.cloth(sec.length - 1, 120, (i, j) => { const [x, h] = sec[i], Y = mix(-90, 100, j / 120); return [x, Y, -T3 / 2 + h - (i < 61 ? .5 * give * Math.exp(-(x * x + (Y - ND) ** 2) / 1.5) : 0)]; }, (i, j) => [i < 61 ? sec[i][0] : 80 - sec[i][0], mix(-90, 100, j / 120) - feed], { ...o, seed: 5, flip: true }), stitches: [...Array(done + 9)].map((_, i) => [[0, y(i - 9)], [0, y(i - 8)], 0, .06]), last: [0, Math.min(ND + ST, y(done))] }); return S.out; };
  const K = calm(12.6, [[5.4, 7.6, 1.15]], 1.1), all = scenes([[cut], [(t) => fold(t), 3.15, 3.65], [sew, 7.45, 7.9], [(t) => fold(99, true), 11.05, 11.5]]); return { dur: K.dur, out: all.out, draw: (t) => all.draw(K.at(t)) };
};
