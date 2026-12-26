// 98. Both ends of the elastic have come out of the opening. They are laid one over the other, without a twist, and sewn round in a box. The elastic slips into the casing and the opening is sewn shut.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { bubble, after } from '../blocks/bubble.js'; import { boxLine, place } from '../blocks/box.js'; import close, { shutting } from './join-the-elastic-ends-close.mjs'; import { elastic } from '../blocks/elastic.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, MM = 138, S = new Studio({ mm: MM, sh: .1, ky: .78, kz: 1, cx: 0, cy: 24, at: [0, -10, 0], reach: 140, soft: 34, light: [-.5, -.3, 1.1] }), c = cloths[kind](1280 / MM), T = .8, HI = 19, B = 13, OP = 27, n = 380;
  // the box, then the seam that shuts the opening. The bubble keeps the same time
  const N = 3, st0 = 3.4, one = await close(kind, { B, N, st: st0 }), two = await shutting(kind, { LEN: 2 * OP, n: 16 }), A1 = 1.8, E1 = after(one, A1), A2 = E1 + 1.35, E2 = after(two, A2);
  const table = (t) => { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const inn = seg(t, E1 + .1, E1 + 1.2), meet = seg(t, .75, 1.7), box = t > A1 ? one.sewn(t - A1) : 0, w = t > A2 ? two.sewn(t - A2) : 0, held = seg(t, A2, A2 + .9), f = -OP + w;
    // the cloth is gathered over the elastic; where the ends come out it lies smoother, until they have slipped in
    const amp = (x) => 1.25 * mix(ss(12, 46, Math.abs(x)), 1, inn) , wave = (x, y) => amp(x) * mix(1, .45, ss(0, -70, y)) * (1 + Math.sin(x * .62 + 1.3 * Math.sin(x * .13) + .5 * Math.sin(y * .05 + x * .07)));
    // the opening is held shut a little ahead of the needle
    const gape = (x) => (1 - held * ss(16, 4, x - f)) * ss(OP + 3, OP - 9, Math.abs(x)) * mix(3.4, 1.5, inn), X = (i) => mix(-82, 82, i / n);
    S.cloth(n, 80, (i, j) => { const y = mix(HI, -95, (j / 80) ** 1.3), x = X(i); return [x, y, T / 2 + wave(x, y)]; }, (i, j) => [X(i) * 1.35, mix(HI, -95, (j / 80) ** 1.3)], { ...c, t: T, seed: 21, flip: false });
    const tun = (y) => Math.sqrt(Math.max(0, 1 - Math.abs((y - HI / 2) / (HI / 2)) ** 3));
    S.cloth(n, 60, (i, j) => { const x = X(i), y = mix(-1.6, HI + .6, j / 60), r = Math.sqrt(1 - (1 - cl((HI + .7 - y) / 1.6)) ** 2); return [x, y, T / 2 + wave(x, y) + r * (T * 1.05 + tun(y) * 1.7 + gape(x) * ss(HI, 0, y) + .25)]; }, (i, j) => [X(i) * 1.35, mix(-1.6, HI + .6, j / 60)], { ...c, t: T, seed: 5, flip: false });
    // the ends: out of the casing at the sides, towards us in the middle
    const out = 21 * (1 - inn), yc = (x) => HI / 2 - out * ss(41, 13, Math.abs(x)) - .3, gap = 17 * (1 - meet), up = (x) => T * 1.05 + .75 + wave(x, 0) * ss(16, 40, Math.abs(x)) * .9 + 1.4 * (1 - inn) * ss(44, 28, Math.abs(x)) * ss(10, 26, Math.abs(x));
    for (const s of [-1, 1]) { const end = s < 0 ? 8 - gap : -8 + gap, h = s > 0 ? 1.25 * ss(17, 10, Math.abs(0)) : 0, lift = s > 0 ? 6 * Math.sin(PI * cl(meet)) : 0, a = s < 0 ? -70 : end, b = s < 0 ? end : 70;
      elastic(S, c, (x, v) => { const near = ss(26, 10, Math.abs(x)); return [x, yc(x) + (v - .5) * B, up(x) + (s > 0 ? 1.2 * ss(24, 9, x) : 0) + lift * near + .5 * (1 - inn) * near]; }, { from: a, to: b, b: B, seed: s < 0 ? 9 : 12 }); }
    const line = (pts, r = .32) => S.thread(pts, r), curve = (u) => .42 * Math.sin(PI * u) ** .45;
    const Q = N * st0 / 2, onBox = ([a, b], z = 0) => { const x = Q + 2 * Q * b, y = yc(0) - Q - 2 * Q * a; return y > -.4 && inn > .05 ? null : [x, y, up(x) + 1.2 + .5 * (1 - inn) + .72 + z]; }; boxLine(S, onBox, N, box);
    // the seam that makes the casing, open in the middle until it is sewn shut
    const high = (x) => T * 1.95 + wave(x, 0) + tun(.6) * 1.7 * .5 + .3, st = two.st, seam = (a, len = st) => { if (len > st * .2) S.thread([...Array(8)].map((_, e) => { const u = e / 7, x = a + mix(.06 * st, Math.min(len, .94 * st), u); return [x, .5, high(x) + .5 * Math.sin(PI * u) ** .5]; }), .36); };
    for (let k = 0; k < 16; k++) { seam(-OP - (k + 1) * st); seam(OP + k * st); seam(-OP + k * st, w - k * st); }
    S.render(); S.flush(); S.fade(46); bubble(S, one, t, A1, onBox(place(box, N)) || [0, 0, 0]); bubble(S, two, t, A2, [f, .5, high(f)]); return S.out; };
  return { dur: E2 + 1.5, out: S.out, draw: table };
};
