// 111. Hook and eye, on the wrong side. Every stitch is sewn, from the first. The hook lies a little inside the edge: stitches round its rings and over it just under the bend. The eye is sewn on opposite. They're hooked and the edges meet.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { notions, smooth } from '../blocks/notion.js'; import { stab, pairs } from '../blocks/stab.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, T = 1.1, r = .52, B = r + .4; // B: how high the middle of the wire lies
  // both are one bent wire, seen with the bend at x = 0 and the rings to the left
  const RX = -9.4, RY = 3.6, RR = 2.5, ringOf = (s) => [...Array(13)].map((_, i) => { const a = PI * .12 + (i / 12) * PI * 1.86; return [RX + RR * Math.cos(a), s * (RY + RR * Math.sin(a) * 1), B + .1 * i / 12]; });
  const top = ringOf(1), HOOK = smooth([...top, [-5.2, 1.5, B], [-2.6, 1.15, B], [-.9, 1.15, B + .1], [-.1, 1.12, B + .75], [-.15, 1.1, B + 1.75], [-1.2, 1.05, B + 2.2], [-3.4, 1.0, B + 1.75], [-4.7, .75, B + 1.35], [-5.15, 0, B + 1.25], [-4.7, -.75, B + 1.35], [-3.4, -1.0, B + 1.75], [-1.2, -1.05, B + 2.2], [-.15, -1.1, B + 1.75], [-.1, -1.12, B + .75], [-.9, -1.15, B + .1], [-2.6, -1.15, B], [-5.2, -1.5, B], ...ringOf(-1).reverse()]);
  const EYE = smooth([...top, [-5.6, 1.9, B], [-3.6, 2.2, B], [-1.4, 2.2, B + .1], [-.3, 1.5, B + .15], [0, 0, B + .15], [-.3, -1.5, B + .15], [-1.4, -2.2, B + .1], [-3.6, -2.2, B], [-5.6, -1.9, B], ...ringOf(-1).reverse()]);
  // stitches round a ring: from just outside the wire to inside it. n: which one
  const round = (s, n) => { const a = [3.65, 2.45][n], c = [RX, s * RY], q = [Math.cos(a), s * Math.sin(a)]; return [[c[0] + q[0] * (RR + 1.05), c[1] + q[1] * (RR + 1.05), T], [c[0] + q[0] * (RR - 1), c[1] + q[1] * (RR - 1), T]]; };
  const over = (a, b) => (u) => { const e = Math.sin(PI * u); return [mix(a[0], b[0], u), mix(a[1], b[1], u), T + (B + r + .3) * e ** .6 - (u < .03 || u > .97 ? .7 : 0)]; }, th = (S, f, R = .23) => S.thread([...Array(29)].map((_, i) => f(i / 28)), R);
  const bend = (s, d) => [[-1.75 - d, s * 2.15, T], [-1.75 - d, s * .1, T]];
  const MM = 40, A = new Studio({ mm: MM, sh: .08, ky: .78, kz: .8, cx: -4.5, cy: 1, at: [0, 0, 0], reach: 80, soft: 22 }), ca = cloths[kind](1280 / MM), NA = notions(A), E = 3.2;
  // one ring, the bend, the other ring; the eye has a stitch at each side instead of the bend
  const eyeAt = (s) => [[-4, s * 3.3, T], [-4, s * 1.2, T]], ring = (s) => [0, 1].map((n) => round(s, n)), PH = [...ring(-1), bend(-1, .1), bend(-1, .8), ...ring(1).reverse()], PE = [...ring(-1), eyeAt(-1), eyeAt(1), ...ring(1).reverse()];
  const many = (T0, P, D) => pairs(T0, P.map(([a, b]) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); return { a, b, lay: over(a, b), up: [d[0] / l * .15 + .3, .28, .9], rest: [[13, -5, 21], [.6, -.18, .75]], down: [-.32, -.3, -.9], side: [.4, -1] }; }), D), HS = many(.5, PH, [2.0, 1.4, .85]), T1 = HS.end + .15, ES = many(T1 + .6, PE, [.85]), T2 = ES.end + .15;
  const edge = (S, c, x, dir, z = 0, seed = 5, far = 60, map = (p) => p, lift) => { // a folded edge at x, the cloth away from it in dir, wrong side up
    S.cloth(120, 90, (i, j) => { const s = far * (i / 120) ** 1.4, X = x + dir * s, y = mix(-46, 46, j / 90), q = 1 - cl(s / 1.1); return map([X, y, T / 2 + z - .55 * q * q + (lift ? lift(X, y) : 0)]); }, (i, j) => [far * (i / 120) ** 1.4 * dir, mix(-46, 46, j / 90)], { ...c, t: T, seed, flip: dir > 0 }); };
  const sew = (evs, wire, E) => (t) => { A.begin(); A.ctx.clearRect(0, 0, 1280, 960); const H = stab(A, evs, t, { rest: [[13, -5, 21], [.6, -.18, .75]], F: 26, LEN: 21, w: .85, R: .23, arc: 5 }); edge(A, ca, E, -1); NA.wire(wire, r); H.threads(); A.render(); A.flush(); H.needle(); A.fade(44); return A.out; };
  // both sides: the eye comes over the bill, down in front of it and is drawn back till it is in the bend
  const M2 = 46, C = new Studio({ mm: M2, sh: .08, ky: .74, kz: .82, cx: 0, cy: 1.5, at: [0, 0, 0], reach: 90, soft: 24 }), cc = cloths[kind](1280 / M2), NC = notions(C), HX = -2.4;
  const close = (time) => { const t = time - T2 + 5.7; C.begin(); C.ctx.clearRect(0, 0, 1280, 960); const go = seg(t, 6.0, 7.2), dn = seg(t, 7.1, 7.6), pull = seg(t, 7.65, 8.45), dx = mix(15, -5.6, go) + 5.6 * pull, up = 5.2 * ss(0, .55, go) * (1 - dn), tip = .13 * ss(0, .6, go) * (1 - dn);
    const L = ([x, y, h]) => [x + HX, y, h], Rt = ([x, y, h]) => { const X = -x; return [X + HX - .62 + dx, y, h + up + X * tip]; };
    edge(C, cc, 0, -1); NC.wire(HOOK.map(L), r); for (const p of PH) th(C, (u) => L(over(...p)(u)));
    edge(C, cc, 0, 1, 0, 9, 60, ([x, y, h]) => { const X = x; return [X + .25 + dx, y, h + up + X * tip * ss(0, 4, X + 4)]; });
    NC.wire(EYE.map(Rt), r); for (const p of PE) th(C, (u) => Rt(over(...p)(u)));
    C.render(); C.flush(); C.fade(44); return C.out; };
  return { dur: T2 + 4, ...scenes([[sew(HS, HOOK, E)], [sew(ES, EYE, -3.3), T1, T1 + .4], [close, T2, T2 + .4]]) };
};
