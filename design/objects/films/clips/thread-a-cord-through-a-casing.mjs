// 100. A safety pin takes the cord through the casing, in at one hole and out at the other. Then the whole bag: both ends are pulled and its mouth closes in even folds.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { scenes } from '../blocks/scenes.js'; import thread from './thread-elastic-through-a-casing.mjs';
export default async (kind = 'cotton') => {
  const ATT = 2.7, one = await thread(kind, { cord: true }), PI = Math.PI, MM = 216, S = new Studio({ mm: MM, sh: 0, ky: .5, kz: .87, cx: 6, cy: 40, at: [0, 0, 30], reach: 130, soft: 46, light: [-.55, -.6, 1] }), c = cloths[kind](1280 / MM), T = 1.2, R = 42, H = 104, CAS = 88, TOP = H, n = 540, m = 110, HOLE = .17, NF = 15;
  const bag = (t) => { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const q = seg(t, 6.7 + ATT, 9.0 + ATT), neck = mix(R, 9.5, q);
    // the side from the bottom up to the rim: where every point is out from the middle and up
    const rad = (s) => { const k = s < 5 ? R - 5 + 5 * Math.sin(s / 5 * PI / 2) : R, u = ss(18, CAS, s), v = ss(CAS, H + 14, s); return mix(k, neck + 10 * q * v * 1.6, u * q ** .8 * (q > 0) + 0) + 2.2 * Math.sin(PI * cl(s / H)) * (1 - q) + 5 * q * Math.sin(PI * cl(s / 60)); };
    const PR = [[rad(0), .6]]; for (let j = 1; j <= m; j++) { const s = H * j / m, r = rad(s), dr = r - PR[j - 1][0], ds = H / m; PR.push([r, PR[j - 1][1] + Math.sqrt(Math.max(.09 * ds * ds, ds * ds - dr * dr))]); }
    // what is too much round the neck goes into folds
    const amp = (r, s) => { const spare = Math.max(0, 1 - r / R); return Math.min(r * .36, 9.5 * Math.sqrt(spare)) * ss(10, 70, s) * (s > CAS ? mix(1, 1.15, (s - CAS) / (H - CAS)) : 1); }, fold = (a) => Math.cos(NF * (a + PI / 2) + .55 * Math.sin(3 * a + 1)), P = (a, s, d = 0) => { const f = cl(s / H) * m, i = Math.min(m - 1, f | 0), u = f - i, r = mix(PR[i][0], PR[i + 1][0], u), h = mix(PR[i][1], PR[i + 1][1], u), w = r + amp(r, s) * fold(a) + d + .5 * (1 - q) * Math.sin(5 * a + s * .03) * ss(10, 60, s); return [w * Math.cos(a), w * Math.sin(a), h]; };
    const A = (i) => PI / 2 + 2 * PI * i / n, tube = (s) => 2.0 * Math.sqrt(Math.max(0, 1 - Math.abs((s - CAS - 6) / 6.5) ** 2.6));
    S.cloth(n, m, (i, j) => { const s = H * j / m; return P(A(i), s, tube(s) * (1 - .25 * q)); }, (i, j) => [A(i) * R, H * j / m], { ...c, t: T, seed: 5, flip: false });
    S.cloth(60, 10, (i, j) => { const a = A(i * n / 60), r = (R - 5.5) * (1 - j / 10); return [r * Math.cos(a), r * Math.sin(a), .6]; }, (i, j) => [i, j], { ...c, t: T, seed: 7 });
    // the two seams of the casing
    for (const s of [CAS - .8, CAS + 12.8]) { const N = 84; for (let k = 0; k < N; k++) S.thread([...Array(6)].map((_, i) => { const u = i / 5, a = 2 * PI * (k + .08 + .84 * u) / N, p = P(a, s, T / 2 + .05 + .45 * Math.sin(PI * u) ** .5); return p; }), .36); }
    // the holes, and the two ends of the cord: they lie on the table and are pulled out and apart
    for (const d of [-1, 1]) { const a = -PI / 2 + d * mix(HOLE, .42, q), p0 = P(a, CAS + 6, tube(CAS + 6) - .8), p1 = P(a, CAS + 6, tube(CAS + 6) + 1.2), far = mix(34, 62, q), side = mix(16, 46, q), taut = Math.sin(PI * cl(seg(t, 6.7 + ATT, 9.0 + ATT))) ** .6, e = [d * side, p1[1] - far, 2];
      const pts = []; for (let i = 0; i <= 46; i++) { const u = i / 46, x = mix(p1[0], e[0], u), y = mix(p1[1], e[1], u ** .8), fall = mix(p1[2], 2, ss(0, mix(.5, .72, q), u)), str = mix(p1[2], 26, u); pts.push([x + d * 5 * Math.sin(PI * u) * (1 - taut), Math.min(y, -Math.sqrt(Math.max(0, (R + 9) ** 2 - x * x)) * ss(0, .22, u) - 2) - 3 * Math.sin(PI * cl(u * 2)) * (1 - taut), mix(fall, Math.max(2, str), taut * .8)]); }
      for (let k = 0; k < 14; k++) for (let i = 1; i < 46; i++) pts[i] = pts[i].map((v, c) => v / 2 + (pts[i - 1][c] + pts[i + 1][c]) / 4); // a cord has no kinks
      S.cloth(20, 5, (i, j) => { const b = i / 20 * 2 * PI, r = 2.9 * j / 5, da = r * Math.cos(b) / Math.max(12, Math.hypot(p1[0], p1[1])), o = P(a + da, CAS + 6 + r * Math.sin(b), tube(CAS + 6) + T / 2 + .25); return o; }, (i, j) => [i, j], { ...c, t: .3, seed: 3, wrong: .3, flip: true });
      S.thread([p0, ...pts], 1.7, { grey: 1.9, twist: .16 }); S.thread([pts[43], pts[44], pts[45]], 2.35, { grey: 1.9, twist: .3 }); }
    S.render(); S.flush(); S.fade(40); return S.out; };
  const all = scenes([[(t) => { one.draw(t); return one.out; }], [bag, 5.65 + ATT, 6.05 + ATT]]); return { dur: 10.6 + ATT, out: all.out, draw: all.draw };
};
