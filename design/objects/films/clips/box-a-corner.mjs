// 85. The corner of a bag, inside out, is laid flat so that the side seam meets the bottom seam. It is sewn straight across and cut off. Turned out, the bag has a bottom.
import { Studio, seg, mix, cl, ss, W, H } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { lens } from '../blocks/lens.js'; import close from './box-a-corner-close.mjs'; import { shears } from '../blocks/shears.js'; import { scenes } from '../blocks/scenes.js'; import { corner as notched } from '../blocks/corner.js'; import { LIN, flatPin, stitches } from '../blocks/flow.js';
// notch: the corner was cut out beforehand (clip 160): it is pulled open till its two short edges meet, pinned and sewn 6 mm from the edge
export default async (kind, { notch = false } = {}) => {
  const D = 27, CUT = notch ? 21 : 20, FAR = 105, AL = 6, S = new Studio({ mm: 118, sh: .1, ky: .8, kz: 1, cx: 0, cy: 32, at: [0, 30, 0], reach: 130, soft: 30 }), px = 1280 / 118, o = { t: .8, ...cotton(px) }, SG = 3.1;
  // the point lies towards us, so the seam runs from right to left. The bubble keeps the same time
  const M = await close(notch ? { cut: 21 } : {}), A0 = notch ? 5.1 : 1.6, CUT0 = A0 + M.STOP + .8;
  const sh = notch ? {} : await shears(S, { X0: -CUT - 1, X1: CUT + 1, T0: CUT0 + .95, strokes: [.95, .85], back: .4, scale: .8, enter: CUT0 }), E = sh.END;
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
    if (sewn) for (let k = 0; k < 17; k++) { const a = 26.35 - k * SG, pt = [], to = Math.min(.95, (sewn - k * SG) / SG); if (to < .15) break; for (let i = 0; i <= 10; i++) { const u = i / 10, X = a - SG * mix(.05, to, u); pt.push([X, D, 1.35 + .85 * ss(AL + 1.2, AL - .6, Math.abs(X)) + .5 * Math.pow(Math.sin(Math.PI * u), .45)]); } S.thread(pt, .3); } };
  const show = () => { S.render({ table: .24 }); S.flush(); S.fade(50); return S.out; };
  const flat = (t) => { const m = t - A0, w = m > 0 ? M.sewn(m) : 0, k = seg(m, .1, .6) * (1 - seg(m, M.STOP + .3, M.STOP + .8)); corner(t, .8 * (1 - seg(t, .7, 1.95)), w, -99, 0); show(); if (k > 0) { M.draw(cl(m, 0, M.dur)); lens(S.ctx, [[M.out]], { spot: S.at(26.35 - w, D, 2), k }); } return S.out; };
  const cut = (t) => { const [a, p, front] = sh.at(t), off = seg(t, E + .1, E + .95); corner(t, 0, 99, front, off); sh.put(a, p, CUT); return show(); };
  const C = notched(S, o, { CUT, AL, T: .9 }), PIN = [[12, 3.1], [-12, 3.6]], away = (x) => A0 + mix(M.GO, M.STOP, (27 - x - 9) / 54);
  const meet = (t) => { const x = S.ctx, m = t - A0, w = m > 0 ? M.sewn(m) : 0, k = seg(m, .1, .6) * (1 - seg(m, M.STOP + .3, M.STOP + .8)); S.begin(); x.clearRect(0, 0, W, H); C.draw(seg(t, .7, 2.9)); if (w > 0) stitches(S, (s) => [26.6 - s, D, 1.75 + .95 * ss(AL + 1.2, AL - .6, Math.abs(26.6 - s))], .1, Math.min(53.2, w), { st: SG, r: .32 }); S.render({ table: .24 }); S.flush();
    for (const [px, a] of PIN) flatPin(S, [px, CUT, 3], [0, 1], seg(t, a, a + .7, LIN) * (1 - seg(t, away(px) - .5, away(px), LIN)), { k: .72, into: 4, up: 9, tip: 16 }); S.fade(50); if (k > 0) { M.draw(cl(m, 0, M.dur)); lens(S.ctx, [[M.out]], { spot: S.at(26.35 - w, D, 2), k }); } return S.out; };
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
  if (notch) { const Z = A0 + M.STOP + 1.7; return { dur: Z + 3, ...scenes([[meet], [bag, Z, Z + .6]]) }; }
  return { dur: E + 3.1, ...scenes([[flat], [cut, CUT0 - .02, CUT0], [bag, E + .95, E + 1.45]]) };
};
