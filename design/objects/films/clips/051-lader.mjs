// 51. Leather, held by clips. Each one opens and is drawn off before the foot is there. Long stitches.
// Then the wrong side: the two threads at the end of the seam are tied to each other, twice, instead of sewing back.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, EDGE, needleAt, fedAt, pace } from '../blocks/machine.js'; import { clip, WIDE, THICK } from '../blocks/clip.js'; import { scenes } from '../blocks/scenes.js';
export default async () => {
  const Z = .6, M = await machine({ zoom: Z, up: 14, left: 9, plate: false }), { S } = M, C = await clip(S), L = 5.2, N = 11, GO = 1.2, STOP = 5, LT = 1.1, near = -150, far = 170, o = { ...cloths.leather(1280 * Z / 50), t: LT };
  const phase = pace((t) => (.45 + .55 * ss(GO + .4, GO + 1.2, t)) * ss(GO - .05, GO + .25, t) * (1 - .7 * ss(STOP - .7, STOP - .05, t)) * (t < STOP), 5.6, N);
  const at = [-31, -68], off = [1.55, 3.25], IN = EDGE - 8;
  const sew = (t) => { const c = phase(Math.min(t, 5.6)), feed = fedAt(c) * L, done = M.laid(c), y = (k) => ND + feed - k * L;
    const K = at.map((b, k) => { const out = seg(t, off[k] + .2, off[k] + 1.15); return { y: b + feed, front: IN + 75 * out, open: 15 * seg(t, off[k], off[k] + .28), h: -2 * LT - THICK }; });
    const up = (a, b) => { let h = 0; for (const q of K) h = Math.max(h, -.35 * (1 - ss(WIDE / 2 - 1, WIDE / 2 + 5, Math.abs(b - q.y))) * ss(IN - 5, IN + 1, a) * ss(IN + 5, IN, q.front) * (1 - q.open / 15)); return h; };
    const xs = (i, d) => mix(-75, EDGE + d, 1 - (1 - i / 90) ** 1.6), layer = (h, d, seed, flip, give) => S.cloth(90, 150, (i, j) => { const a = xs(i, d), b = mix(near, far, j / 150); return [a, b, h + up(a, b) - .4 * give * Math.exp(-(a * a + (b - ND) ** 2) / 1.5)]; }, (i, j) => [xs(i, d), mix(near, far, j / 150) - feed], { ...o, seed, flip });
    M.draw({ needle: needleAt(c), lift: 5.2 * (1 - seg(t, .35, .9)), fade: 56, cloth: (give) => { for (const q of K) C.base(q); layer(-1.5 * LT - .05, .6, 5, false, 0); layer(-LT / 2, 0, 21, true, give); },
      over: (x) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); for (const q of K) C.jaw(q); x.restore(); }, stitches: [...Array(done + 12)].map((_, i) => [[0, y(i - 12)], [0, y(i - 11)]]), last: [0, y(done)] }); return S.out; };
  // the knot. Both threads come out of the last hole; k = 1 the upper (ink), -1 the lower (grey). They turn three half turns round each other, are drawn tight, and once more the other way
  const MM = 50, A = new Studio({ mm: MM, sh: -.3, ky: .72, kz: 1, cx: 1, cy: 0, at: [0, 0, 0], reach: 60, soft: 24 }), oa = { ...cloths.leather(1280 / MM), t: LT }, LONG = 21, R = .3;
  const knot = (t) => { const w1 = seg(t, 5.8, 6.8), p1 = seg(t, 6.8, 7.25), w2 = seg(t, 7.3, 8.1), p2 = seg(t, 8.1, 8.55), rest = seg(t, 8.55, 9);
    const zone = (w, p) => ({ len: mix(mix(.2, 8.5, ss(0, .7, w)), 1.5, p), r: mix(mix(.35, 2, ss(0, .6, w)), R * .75, p), turn: 3 * Math.PI * w }), z1 = zone(w1, p1), z2 = zone(w2, p2), spread = mix(mix(.62, .97, p1 * (1 - w2) + p2), .86, rest), top = 2 * LT + .05;
    return [1, -1].map((k) => { const P = [[k * .1, 0, top - .35]]; let y = -.2, len = 0; const put = (r, f, dir, z) => { const q = [k * r * Math.cos(f), y, top + .34 + Math.min(r, 1) * .9 * (1 + k * Math.sin(f) * dir) + z]; len += Math.hypot(q[0] - P.at(-1)[0], q[1] - P.at(-1)[1], q[2] - P.at(-1)[2]); P.push(q); };
      for (const [z, f0, dir] of [[z1, 0, 1], [z2, 0, 1]]) { const side = z === z2 && w1 > .5 ? -1 : 1; for (let i = 1; i <= 40; i++) { const q = i / 40; y -= z.len / 40; const r = mix(R * .7, z.r, Math.sin(Math.PI * mix(.08, .92, q)) ** .7), f = z.turn * q; P.k = side; const s = z === z2 ? Math.cos(z1.turn) : 1; const c = [k * r * Math.cos(f) * (z === z2 ? s : 1), y, top + .34 + Math.min(r, 1) * .9 * (1 + k * Math.sin(f) * (z === z2 ? -s : 1))]; const a = P.at(-1); len += Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]); P.push(c); } }
      // what is left of the thread: out to its own side, in a soft bow
      const s = Math.cos(z1.turn) * Math.cos(z2.turn) * k, over = Math.sin(z1.turn) * (w1 < 1 ? 1 : 0) * k - Math.sin(z2.turn) * k * Math.cos(z1.turn), left = Math.max(6, LONG - len), n = 40; let [x, yy, h] = P.at(-1);
      for (let i = 1; i <= n; i++) { const q = i / n, a = spread * Math.PI / 2 * mix(1, .62 + .38 * spread, q) * s + .16 * Math.sin(q * 5 + k) * (1 - Math.abs(p1 * (1 - w2) + p2 - rest)); x += Math.sin(a) * left / n; yy -= Math.cos(a) * left / n; P.push([x, yy, mix(h, top + .3 + 1.5 * Math.max(0, over), ss(0, .4, q))]); }
      return P; }); };
  const tie = (t) => { A.begin(); A.ctx.clearRect(0, 0, 1280, 960); const xs = (i, d) => mix(-50, EDGE + d, 1 - (1 - i / 90) ** 1.6);
    for (const [h, d, seed, flip] of [[LT / 2, .6, 5, false], [LT * 1.5 + .05, 0, 21, true]]) A.cloth(90, 90, (i, j) => { const a = xs(i, d), b = mix(-60, 60, j / 90); return [a, b, h - .35 * Math.exp(-(a * a + b * b) / .5) * (seed > 9)]; }, (i, j) => [xs(i, d), mix(-60, 60, j / 90)], { ...oa, seed, flip });
    for (let k = 0; k < 12; k++) A.thread([...Array(15)].map((_, i) => { const u = i / 14; return [0, (k + mix(.05, .95, u)) * L, 2 * LT - .37 + .56 * Math.sin(Math.PI * u) ** .45]; }), .3, { grey: true });
    const [a, b] = knot(t); A.thread(b, .3, { grey: true }); A.thread(a, .3); A.render({ table: .2 }); A.flush(); A.fade(50); return A.out; };
  const all = scenes([[sew], [tie, 5.2, 5.7]]); return { dur: 10, out: all.out, draw: all.draw };
};
