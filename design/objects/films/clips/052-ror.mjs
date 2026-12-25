// 52. Two pieces, right sides together. One side is sewn, the work is turned round, the other side is sewn. The two flat pieces have become a tube, which opens.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, needleAt, fedAt, pace } from '../blocks/machine.js'; import { scenes } from '../blocks/scenes.js';
export default async () => {
  const Z = .44, M = await machine({ zoom: Z, up: 10, left: -12, plate: false }), { S } = M, AL = 8, W = 58, LEN = 80, L = 5, N = 16, T = .8, o = { ...cotton(1280 * Z / 50), t: T };
  const run = (go, stop) => { const p = pace((t) => (.45 + .55 * ss(.2, .7, t)) * ss(-.05, .2, t) * (1 - .6 * ss(stop - go - .5, stop - go, t)), stop - go, N); return (t) => p(cl(t - go, 0, stop - go)); }, one = run(.95, 3.05), two = run(4.7, 6.7), CX = AL - W / 2;
  // the piece lies round its own middle; at (x, y) and turned a
  const Y0 = ND - LEN / 2 + 1.5, Y1 = Y0 + N * L;
  const sew = (t) => { const c1 = one(t), c2 = two(t), first = t < 3.9, c = first ? c1 : c2, k = seg(t, 3.3, 4.4), y = t < 3.3 ? Y0 + fedAt(c1) * L : t < 4.4 ? mix(Y1, Y0, k) : Y0 + fedAt(c2) * L, a = Math.PI * seg(t, 3.35, 4.35), cx = CX - 34 * Math.sin(Math.PI * k), C = Math.cos(a), Q = Math.sin(a);
    const put = (u, v, h) => [cx + u * C - v * Q, y + u * Q + v * C, h + 1.2 * Math.sin(Math.PI * k) * (1 - Math.cos((u + v) / 17)) * .5], lift = 5.2 * (1 - seg(t, .3, .75) + seg(t, 3.05, 3.35) - seg(t, 4.35, 4.65) + seg(t, 6.7, 7));
    const layer = (h, d, seed, flip, give) => S.cloth(90, 100, (i, j) => { const p = put(mix(-W / 2, W / 2, i / 90) + d, mix(-LEN / 2, LEN / 2, j / 100) + d, h); p[2] -= .5 * give * Math.exp(-(p[0] ** 2 + (p[1] - ND) ** 2) / 1.5); return p; }, (i, j) => [mix(-W / 2, W / 2, i / 90), mix(-LEN / 2, LEN / 2, j / 100)], { ...o, seed, flip });
    // a stitch in the piece's own measures: side 1 lies at u = W/2 - AL, side 2 opposite it, sewn from the other end
    const st = (s, i) => [0, 1].map((e) => { const p = put(s * (W / 2 - AL), s * (LEN / 2 - 1.5 - (i + e) * L), 0); return [p[0], p[1]]; });
    const d1 = M.laid(c1), d2 = M.laid(c2), n = first ? d1 : d2;
    M.draw({ needle: needleAt(c), lift, fade: 56, cloth: (give) => { layer(-1.5 * T - .03, .5, 5, false, 0); layer(-T / 2, 0, 21, true, give); }, stitches: [...[...Array(d1)].map((_, i) => st(1, i)), ...[...Array(d2)].map((_, i) => st(-1, i))].map(([p, q]) => [p, q, .1, .12]), last: t > 3.2 && t < 4.7 ? null : [0, ND + (fedAt(c) - n) * L] }); return S.out; };
  // on the table, the opening towards us. The cross-section keeps its length all the time: flat, then round
  const MM = 118, B = new Studio({ mm: MM, sh: -.3, ky: .5, kz: .95, cx: -6, cy: 27, at: [0, 25, 12], light: [-.42, -.55, .75], reach: 120, soft: 34 }), ob = { ...cotton(1280 / MM), t: 1 }, H = W / 2 - AL, G = 110, SG = 3.3;
  const half = (open, up) => { // one of the two pieces across: from the edge of one allowance to the other
    const b = mix(.55, 2 * H / Math.PI, open), len = (a) => { let s = 0, p = [0, b]; for (let i = 1; i <= 60; i++) { const f = i / 60 * Math.PI / 2, q = [a * Math.sin(f), b * Math.cos(f)]; s += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } return s; }; let lo = 1, hi = H + 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; len(m) > H ? hi = m : lo = m; } const a = lo, tab = [[0, 0]]; { let s = 0, p = [0, b]; for (let i = 1; i <= 200; i++) { const f = i / 200 * Math.PI / 2, q = [a * Math.sin(f), b * Math.cos(f)]; s += Math.hypot(q[0] - p[0], q[1] - p[1]); tab.push([s, f]); p = q; } }
    let P = [...Array(G + 1)].map((_, i) => { const s = mix(-W / 2, W / 2, i / G), m = Math.abs(s), g = Math.sign(s); if (m > H) return [g * (a + m - H), up * .55 - open * .02 * (m - H) ** 2]; const k = Math.max(1, tab.findIndex(([q]) => q >= m)), [s0, f0] = tab[k - 1], [s1, f1] = tab[k] ?? tab[200], f = mix(f0, f1, cl((m - s0) / (s1 - s0 || 1))); return [g * a * Math.sin(f), up * (.55 + b * Math.cos(f) * (1 - .55 / (b + .55)))]; });
    for (let n = 0; n < 5; n++) P = P.map((p, i) => i && i < G ? [p[0], (P[i - 1][1] + 2 * p[1] + P[i + 1][1]) / 4] : p); return { P, b, a }; };
  const tube = (t) => { const open = seg(t, 7.55, 8.95); B.begin(); B.ctx.clearRect(0, 0, 1280, 960); const [lo, hi] = [half(open, -1), half(open, 1)], low = -Math.min(...lo.P.map((p) => p[1])) + .5, D = 58;
    for (const [q, seed] of [[lo, 5], [hi, 21]]) B.cloth(G, 60, (i, j) => [q.P[i][0], D * j / 60, q.P[i][1] + low], (i, j) => [mix(-W / 2, W / 2, i / G), D * j / 60], { ...ob, seed, flip: seed === 21 });
    const at = (g) => { const i = Math.round((g * H + W / 2) / W * G); return hi.P[i]; }; for (const g of [-1, 1]) { const [x, h] = at(g * 1.02); for (let k = 0; k * SG < D - 1; k++) B.thread([...Array(12)].map((_, i) => { const u = i / 11; return [x, .4 + (k + mix(.06, .94, u)) * SG, h + low + .55 - .5 * (1 - Math.sin(Math.PI * u) ** .45)]; }), .32); }
    B.render({ table: .24 }); B.flush(); B.fade(40); return B.out; };
  const all = scenes([[sew], [tube, 6.95, 7.4]]); return { dur: 10, out: all.out, draw: all.draw };
};
