// 114. A button loop. A few loose threads lie as a bow at the folded edge, measured round the button. Close stitches are sewn round them, one at a time. Then the button goes through.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { notions } from '../blocks/notion.js'; import { hand, pits, rounds } from '../blocks/hand.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, T = 1.1, W = 7.6, OUT = 9.4, HB = 1.5, r = .3, N = 34;
  // the bow: from (0, W) out to x = OUT and back to (0, −W); its middle line, how it runs there, and the way out from it
  const bowAt = (u, k = 1) => { const a = PI * (u - .5), x = OUT * k * Math.cos(a) ** .82, y = -W * Math.sin(a) * (1 + .06 * Math.cos(a)); return [x - .6 * (1 - Math.cos(a)), y, HB]; }, dirAt = (u) => { const a = bowAt(cl(u - .004)), b = bowAt(cl(u + .004)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const strand = (n) => (u) => { const p = bowAt(u, 1 + [.0, .035, -.03, .01][n]), d = dirAt(u), o = [-.24, .24, .1, -.05][n]; return [p[0] - d[1] * o, p[1] + d[0] * o, p[2] + [0, .05, .3, .36][n] - (u < .01 || u > .99 ? 1.1 : 0)]; };
  // a stitch round the threads: over them from the inside out, with its little knot along the outer side
  const wrap = (u, S, map = (p) => p) => { const p = bowAt(u), d = dirAt(u), o = [-d[1], d[0]], c = .78, at = (a, k = 0) => map([p[0] + o[0] * c * Math.cos(a) + d[0] * k, p[1] + o[1] * c * Math.cos(a) + d[1] * k, p[2] + .15 + c * Math.sin(a)]); S.thread([...Array(19)].map((_, i) => at(-.9 + i / 18 * 5.4, (i / 18 - .5) * .15)), r * .92); };
  const S0 = (u) => { const p = bowAt(u), d = dirAt(u); return [p[0] - d[1] * 1.0, p[1] + d[0] * 1.0, HB + .3]; }, side = Math.sign(-dirAt(.5)[1]) || 1, uOf = (k) => .035 + .93 * k / (N - 1);
  const purl = (S, a, b, map = (p) => p) => { if (b > a) S.thread([...Array(Math.max(6, Math.round((b - a) * 260)))].map((_, i, q) => { const u = mix(a, b, i / (q.length - 1)), p = bowAt(u), d = dirAt(u), w = .1 * Math.sin(u * N * 2 * PI); return map([p[0] - d[1] * (1.02 + w), p[1] + d[0] * (1.02 + w), HB + .25 + .12 * Math.cos(u * N * 2 * PI)]); }), r); };
  const MM = 46, A = new Studio({ mm: MM, sh: .06, ky: .78, kz: .7, cx: 5.5, cy: 1.2, at: [0, 0, 0], reach: 76, soft: 20 }), ca = cloths[kind](1280 / MM), NA = notions(A);
  const cloth = (S, c, o = {}, map = (p) => p) => S.cloth(120, 90, (i, j) => { const s = 62 * (i / 120) ** 1.4, y = mix(-48, 48, j / 90), q = 1 - cl(s / 1.2); return map([.2 - s, y, T + (o.lift ? o.lift(-s, y) : 0) - .6 * q * q]); }, (i, j) => [62 * (i / 120) ** 1.4, mix(-48, 48, j / 90)], { ...c, t: T * 2, seed: 5, flip: false });
  // the last of the loose threads, then the first of the close stitches
  const G = 4, TM = [[.75, 1.15, 1.55, 2.3], ...rounds(3, 3.05, [.4, .3, .5])], e0 = strand(3), sts = [{ from: e0(0), into: e0(1), out: S0(uOf(G)).map((v, i) => i === 2 ? HB : v + (i ? 0 : .3)), lay: e0, side: [1, .15], pull: [18, 13, 14], turn: .5, t: TM[0] }];
  for (let k = 0; k < 3; k++) { const u = uOf(G + k), n = uOf(G + k + 1), p = bowAt(u), d = dirAt(u), inn = [p[0] + d[1] * 1.7, p[1] - d[0] * 1.7, HB - .3], q = S0(n); sts.push({ from: S0(u), into: inn, out: [q[0] - d[1] * .8, q[1] + d[0] * .8, HB], side: [1, .5], pull: [16, 12, 14], turn: .4, t: TM[k + 1], lay: (v) => { const a = PI - v * PI; const o = [-d[1], d[0]], c = .82; return [p[0] + o[0] * c * Math.cos(a), p[1] + o[1] * c * Math.cos(a), HB + .15 + c * Math.sin(a)]; } }); }
  const sew = (t) => { A.begin(); A.ctx.clearRect(0, 0, 1280, 960); const H = hand(A, sts, t, { far: { tip: [22, 24, 14], a: PI + .7 }, F: 40, LEN: 26, w: .95, R: r, gap: 1.8, arc: 6, bump: 0 }), away = seg(t, 2.3, 3.0); cloth(A, ca);
    // the button lies inside the bow while it is measured
    if (away < 1) NA.button((x, y, h) => [x + 1.4 + 44 * away, y - 10 * away, 2.3 + h * .55 + 3 * Math.sin(PI * away)], { R: 6.4, H: 2, hole: .62, holes: [[-1.3, -1.3], [1.3, -1.3], [1.3, 1.3], [-1.3, 1.3]] });
    const first = t >= TM[0][3]; for (let n = 0; n < (first ? 4 : 3); n++) { const f = strand(n); A.thread([...Array(61)].map((_, i) => f(i / 60)), r); }
    for (let k = 0; k < G * seg(t, 2.35, 2.36); k++) wrap(uOf(k), A); const dn = sts.slice(1).filter((s) => t >= s.t[3]).length; for (let k = 0; k < dn; k++) wrap(uOf(G + k), A); if (first) purl(A, uOf(0) - .01, uOf(G + dn) - .5 / N * .9);
    H.threads(); A.render(); A.flush(); H.needle(); A.fade(44); return A.out; };
  // the finished loop, and the button on the other piece
  const M2 = 74, C = new Studio({ mm: M2, sh: .06, ky: .62, kz: .8, cx: 0, cy: 3, at: [0, 0, 0], reach: 100, soft: 26 }), cc = cloths[kind](1280 / M2), NC = notions(C), RB = 6.4, BX = 5.2, BZ = 4.4;
  const go = (t) => { C.begin(); C.ctx.clearRect(0, 0, 1280, 960); const u = seg(t, 7.3, 8.35), dn = seg(t, 8.3, 8.95), back = -15 * (1 - u) + 1.6 * (ss(.6, 1, u) - seg(t, 8.9, 9.4)), hi = 11.5 * ss(0, .6, u) * (1 - dn);
    // the other piece lies underneath, with the button on a shank of thread
    C.cloth(120, 70, (i, j) => { const x = mix(-9, 64, i / 120), y = mix(-46, 56, j / 70); return [x, y, T / 2]; }, (i, j) => [mix(-9, 64, i / 120), mix(-46, 56, j / 70)], { ...cc, t: T, seed: 21 });
    const lean = 1.05 * (seg(t, 7.6, 8.3) - seg(t, 8.85, 9.45)), B = (x, y, h) => [BX + x * Math.cos(lean) + h * Math.sin(lean), y, T + BZ + h * Math.cos(lean) - x * Math.sin(lean)]; NC.button(B, { R: RB, H: 2.1, hole: .7, holes: [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]] });
    for (const y of [-1.5, 1.5]) { C.thread([...Array(15)].map((_, i) => { const q = i / 14; const p = B(mix(-1.5, 1.5, q), y, 1.45 + .35 * Math.sin(PI * q)); return p; }), .34); } for (const a of [-.6, -.2, .2, .6]) C.thread([[BX + a, -.7, T], [BX + a, -.7, T + 2.3], B(a, -.6, .1)], .4);
    const map = ([x, y, h]) => { const q = ss(-34, 0, x); return [x + back, y, h + T + .2 + hi * q]; }; cloth(C, cc, {}, map); for (let k = 0; k < N; k++) wrap(uOf(k), C, map); purl(C, .02, .98, map);
    C.render(); C.flush(); C.fade(46); return C.out; };
  return { dur: 10.8, ...scenes([[sew], [go, 6.65, 7.05]]) };
};
