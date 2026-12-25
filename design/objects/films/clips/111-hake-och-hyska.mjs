// 111. Hook and eye, on the wrong side. The hook lies a little inside the edge: stitches round its rings and over it just under the bend. The eye is sewn on opposite. They're hooked and the edges meet.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { notions, smooth } from '../blocks/notion.js'; import { hand, pits, rounds, flat } from '../blocks/hand.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, T = 1.1, r = .52, B = r + .4; // B: how high the middle of the wire lies
  // both are one bent wire, seen with the bend at x = 0 and the rings to the left
  const RX = -9.4, RY = 3.6, RR = 2.5, ringOf = (s) => [...Array(13)].map((_, i) => { const a = PI * .12 + (i / 12) * PI * 1.86; return [RX + RR * Math.cos(a), s * (RY + RR * Math.sin(a) * 1), B + .1 * i / 12]; });
  const top = ringOf(1), HOOK = smooth([...top, [-5.2, 1.5, B], [-2.6, 1.15, B], [-.9, 1.15, B + .1], [-.1, 1.12, B + .75], [-.15, 1.1, B + 1.75], [-1.2, 1.05, B + 2.2], [-3.4, 1.0, B + 1.75], [-4.7, .75, B + 1.35], [-5.15, 0, B + 1.25], [-4.7, -.75, B + 1.35], [-3.4, -1.0, B + 1.75], [-1.2, -1.05, B + 2.2], [-.15, -1.1, B + 1.75], [-.1, -1.12, B + .75], [-.9, -1.15, B + .1], [-2.6, -1.15, B], [-5.2, -1.5, B], ...ringOf(-1).reverse()]);
  const EYE = smooth([...top, [-5.6, 1.9, B], [-3.6, 2.2, B], [-1.4, 2.2, B + .1], [-.3, 1.5, B + .15], [0, 0, B + .15], [-.3, -1.5, B + .15], [-1.4, -2.2, B + .1], [-3.6, -2.2, B], [-5.6, -1.9, B], ...ringOf(-1).reverse()]);
  // stitches round a ring: from just outside the wire to inside it. n: which one
  const round = (s, n) => { const a = [3.1, 2.35, 1.6, 3.85, 4.6][n], c = [RX, s * RY], q = [Math.cos(a), s * Math.sin(a)]; return [[c[0] + q[0] * (RR + 1.05), c[1] + q[1] * (RR + 1.05), T], [c[0] + q[0] * (RR - 1), c[1] + q[1] * (RR - 1), T]]; };
  const over = (a, b) => (u) => { const e = Math.sin(PI * u); return [mix(a[0], b[0], u), mix(a[1], b[1], u), T + (B + r + .3) * e ** .6 - (u < .03 || u > .97 ? .7 : 0)]; }, th = (S, f, R = .23) => S.thread([...Array(29)].map((_, i) => f(i / 28)), R);
  const bend = (s, d) => [[-1.75 - d, s * 2.15, T], [-1.75 - d, s * .1, T]];
  const MM = 40, A = new Studio({ mm: MM, sh: .08, ky: .78, kz: .8, cx: -4.5, cy: 1, at: [0, 0, 0], reach: 80, soft: 22 }), ca = cloths[kind](1280 / MM), NA = notions(A), E = 3.2;
  const P = [round(-1, 3), round(-1, 4), bend(-1, 0), bend(-1, .7)], TM = rounds(4, .7, [.36, .32, .5]), sts = P.map(([a, b], k) => { const n = P[k + 1], out = n ? n[0] : [-14, -9, T]; return { from: a, into: b, out, lay: over(a, b), side: [.3, -1], pull: k > 0 && k < 3 ? [8, -16, 14] : [-14, -14, 14], turn: .5, t: TM[k] }; });
  const edge = (S, c, x, dir, z = 0, seed = 5, far = 60, map = (p) => p, lift) => { // a folded edge at x, the cloth away from it in dir, wrong side up
    S.cloth(120, 90, (i, j) => { const s = far * (i / 120) ** 1.4, X = x + dir * s, y = mix(-46, 46, j / 90), q = 1 - cl(s / 1.1); return map([X, y, T / 2 + z - .55 * q * q + (lift ? lift(X, y) : 0)]); }, (i, j) => [far * (i / 120) ** 1.4 * dir, mix(-46, 46, j / 90)], { ...c, t: T, seed, flip: dir > 0 }); };
  const sew = (t) => { A.begin(); A.ctx.clearRect(0, 0, 1280, 960); const H = hand(A, sts, t, { far: { tip: [20, -24, 14], a: PI - .8 }, F: 26, LEN: 24, w: .85, R: .23, gap: 1.6, arc: 7, bump: .35 }), dn = pits(H.dents(), .7, .25); edge(A, ca, E, -1, 0, 5, 60, undefined, (x, y) => H.lift(x, y, 1.6) + dn(x, y)); NA.wire(HOOK, r);
    for (let n = 0; n < 5; n++) { th(A, over(...round(1, n))); if (n < 3) th(A, over(...round(-1, n))); } for (const d of [0, .7]) th(A, over(...bend(1, d))); H.threads(); A.render(); A.flush(); H.needle(); A.fade(44); return A.out; };
  // both sides: the eye comes over the bill, down in front of it and is drawn back till it is in the bend
  const M2 = 46, C = new Studio({ mm: M2, sh: .08, ky: .74, kz: .82, cx: 0, cy: 1.5, at: [0, 0, 0], reach: 90, soft: 24 }), cc = cloths[kind](1280 / M2), NC = notions(C), HX = -2.4;
  const close = (t) => { C.begin(); C.ctx.clearRect(0, 0, 1280, 960); const go = seg(t, 6.0, 7.2), dn = seg(t, 7.1, 7.6), pull = seg(t, 7.65, 8.45), dx = mix(15, -5.6, go) + 5.6 * pull, up = 5.2 * ss(0, .55, go) * (1 - dn), tip = .13 * ss(0, .6, go) * (1 - dn);
    const L = ([x, y, h]) => [x + HX, y, h], Rt = ([x, y, h]) => { const X = -x; return [X + HX - .62 + dx, y, h + up + X * tip]; };
    edge(C, cc, 0, -1); NC.wire(HOOK.map(L), r); for (const s of [1, -1]) { for (let n = 0; n < 5; n++) th(C, (u) => L(over(...round(s, n))(u))); for (const d of [0, .7]) th(C, (u) => L(over(...bend(s, d))(u))); }
    edge(C, cc, 0, 1, 0, 9, 60, ([x, y, h]) => { const X = x; return [X + .25 + dx, y, h + up + X * tip * ss(0, 4, X + 4)]; });
    NC.wire(EYE.map(Rt), r); for (const s of [1, -1]) { for (let n = 0; n < 5; n++) th(C, (u) => Rt(over(...round(s, n))(u))); th(C, (u) => Rt(over([-4, s * 3.25, T], [-4, s * 1.2, T])(u))); }
    C.render(); C.flush(); C.fade(44); return C.out; };
  return { dur: 10, ...scenes([[sew], [close, 5.4, 5.8]]) };
};
