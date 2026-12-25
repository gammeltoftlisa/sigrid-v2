// 85. The corner of a bag, inside out, is laid flat so that the side seam meets the bottom seam. It is sewn straight across and cut off. Turned out, the bag has a bottom.
import { Studio, seg, mix, cl, ss, W, H } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, ST, needleAt, fedAt, pace } from '../blocks/machine.js'; import { shears } from '../blocks/shears.js'; import { scenes } from '../blocks/scenes.js';
export default async () => {
  const D = 27, CUT = 20, FAR = 105, AL = 6, S = new Studio({ mm: 118, sh: .1, ky: .8, kz: 1, cx: 0, cy: 32, at: [0, 30, 0], reach: 130, soft: 30 }), px = 1280 / 118, o = { t: .8, ...cotton(px) }, SG = 3.1;
  const sh = await shears(S, { X0: -CUT - 1, X1: CUT + 1, T0: 5.15, strokes: [.95, .85], back: .4, scale: .8, enter: 4.2 }), E = sh.END; console.log('> end', E);
  const groove = (m) => -.5 * Math.exp(-((m / .7) ** 2));
  // d: from the point; m: across, as long as the cloth is; up: how much the corner still stands open
  const corner = (t, up, sewn, front, off, gone) => { const x = S.ctx, c = Math.cos(up), z = Math.sin(up); S.begin(); x.clearRect(0, 0, W, H);
    const P = (m, d, h) => [m * c, d, h + (d - Math.abs(m)) * z], n = 60, part = (d0, d1, q) => { const rows = 50, dd = (i) => mix(d0, d1, i / rows), mm = (i, j) => (j / n * 2 - 1) * dd(i);
      S.cloth(n, rows, (j, i) => q([mm(i, j) * c, dd(i), .4], mm(i, j)), (j, i) => [mm(i, j), dd(i)], { ...o, seed: 5 });
      S.cloth(n, rows, (j, i) => q(P(mm(i, j), dd(i), 1.4 + groove(mm(i, j))), mm(i, j)), (j, i) => [mm(i, j), dd(i)], { ...o, seed: 21, flip: false });
      // the side seam's allowances, pressed open
      for (const s of [-1, 1]) S.cloth(8, rows, (j, i) => { const k = s < 0 ? 1 - j / 8 : j / 8, m = s * k * Math.min(AL, dd(i) * .7); return q(P(m, dd(i), 2.1 - .75 * Math.pow(1 - k, 3)), m); }, (j, i) => [s * (60 + j), dd(i)], { ...o, seed: 30 + s }); };
    const lie = (p) => p, loose = (p, m) => { const open = front > -CUT && m < front ? ss(0, 16, front - m) : 0; return [p[0] - 5 * off, p[1] - .5 * open - 52 * off, p[2] - .8 * open * (p[1] / CUT) * (1 - off)]; };
    part(CUT, FAR, lie); if (!gone) part(.01, CUT, loose);
    if (sewn) for (let k = 0; k < 17; k++) { const a = -26.35 + k * SG, pt = []; for (let i = 0; i <= 10; i++) { const u = i / 10, X = a + SG * (.05 + .9 * u); pt.push([X, D, 1.35 + (Math.abs(X) < AL ? .85 : 0) + .5 * Math.pow(Math.sin(Math.PI * u), .45)]); } S.thread(pt, .3); } };
  const show = () => { S.render({ table: .24 }); S.flush(); S.fade(50); return S.out; };
  const flat = (t) => { corner(t, .8 * (1 - seg(t, .7, 1.95)), false, -99, 0); return show(); };
  const cut = (t) => { const [a, p, front] = sh.at(t), off = seg(t, E + .1, E + .95); corner(t, 0, true, front, off); sh.put(a, p, CUT); return show(); };
  // at the machine the point lies to the right and the seams run in under the foot, where they meet
  const M = await machine({ zoom: .66, up: 3, plate: false }), GO = 2.5, LEN = 1.8, N = 7, p = pace((t) => ss(0, .5, t) * (1 - .6 * ss(LEN - .5, LEN, t)), LEN, N), om = { t: .7, ...cotton(1280 / 76) }, C0 = ND - 10;
  const sew = (t) => { const c = p(cl(t - GO, 0, LEN)), feed = fedAt(c) * ST, done = M.laid(c), y = (k) => ND + feed - k * ST, T = M.S, over = (v) => .9 * ss(AL + 1, AL - .4, Math.abs(v - C0));
    M.draw({ needle: needleAt(c), lift: 0, fade: 60, cloth: () => { const n = 70, d = (i) => mix(130, .01, (i / n)), G = (h) => (i, j) => { const q = d(i), m = (j / 60 * 2 - 1) * Math.min(q, 110); return [D - q, C0 + feed + m, h + (h > -1 ? groove(m) : 0)]; }, uv = (i, j) => [d(i), (j / 60 * 2 - 1) * Math.min(d(i), 110)];
      T.cloth(n, 60, G(-1.5), uv, { ...om, seed: 5 }); T.cloth(n, 60, G(-.6), uv, { ...om, seed: 21 });
      for (const s of [-1, 1]) T.cloth(n, 8, (i, j) => { const k = s < 0 ? 1 - j / 8 : j / 8, m = s * k * Math.min(AL, d(i) * .7); return [D - d(i), C0 + feed + m, .15 - .75 * Math.pow(1 - k, 3)]; }, (i, j) => [d(i), s * (60 + j)], { ...om, seed: 30 + s }); },
      stitches: [...Array(done + 5)].map((_, i) => { const a = y(i - 5), b = y(i - 4); return [[0, a], [0, b], 0, .3 + over((a + b) / 2 - feed)]; }).filter(([a]) => a[1] < C0 + feed + D - 1), last: [0, Math.min(ND + ST, y(done))] }); return T.out; };
  // right side out: the bag lies on its side with its new bottom towards us, and the side seam down the middle of its end
  const B = new Studio({ mm: 142, sh: -.42, ky: .55, kz: .92, cx: 24, cy: 40, at: [30, 30, 20], light: [-.42, -.62, .66], reach: 150, soft: 34 }), ob = { t: 1.2, ...cotton(10) };
  const bag = () => { const x = B.ctx, R = 5, LONG = 150, HI = 62, path = []; B.begin(); x.clearRect(0, 0, W, H);
    // once round, seen from above: along the front, round the corner, over the end, round the next, along the back
    const add = (a, b, n) => { for (let i = 0; i < n; i++) path.push([mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)]); }, bow = (cx, cy, a0) => { for (let i = 0; i < 10; i++) { const a = a0 - i / 10 * Math.PI / 2; path.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } };
    add([LONG, -D], [R, -D], 40); bow(R, -D + R, -Math.PI / 2); add([0, -D + R], [0, D - R], 70); bow(R, D - R, Math.PI); add([R, D], [LONG, D], 40); const n = path.length - 1;
    const soft = (h) => 3 * Math.sin(Math.PI * cl(h / HI)) + 0, one = (i, j, off) => { const [X, Y] = path[i], h = HI * j / 50, r = 3.2 * Math.pow(1 - cl(h / 3.4), 2), nx = X < R ? -(1 - ss(0, R, X)) : 0, ny = Math.abs(Y) > D - R ? Math.sign(Y) * ss(D - R, D, Math.abs(Y)) : 0; let e = soft(h) * .6 - r + off; if (X < .01) e -= .8 * Math.exp(-((Y / .8) ** 2)); return [X + nx * e, h, Y + ny * e + D]; };
    B.cloth(n, 50, (i, j) => one(i, j, 0), (i, j) => [i * 1.2, HI * j / 50], { ...ob, seed: 21 });
    B.cloth(40, 60, (i, j) => { const X = mix(1.8, LONG, i / 40), Y = mix(-D + 1.8, D - 1.8, j / 60); return [X, .4 + .9 * Math.exp(-((Y / .8) ** 2)) - 1.5 * Math.sin(Math.PI * j / 60), Y + D]; }, (i, j) => [i * 3, j], { ...ob, seed: 8 });
    B.render({ table: .26 }); B.flush(); B.fade(50); return B.out; };
  return { dur: 10, ...scenes([[flat], [sew, 2.05, 2.45], [cut, 4.25, 4.65], [bag, E + .95, E + 1.45]]) };
};
