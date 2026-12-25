// 66. Two layers sewn round a corner. The corner is cut off aslant near the seam, never through it. Turned out, the corner is sharp.
import { Studio, seg, mix, cl, ss, W, H } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { shears } from '../blocks/shears.js'; import { scenes } from '../blocks/scenes.js';
export default async () => {
  const S = new Studio({ mm: 86, sh: .1, ky: .86, kz: 1, cx: 0, cy: 14, at: [0, 0, 0], reach: 100, soft: 26 }), px = 1280 / 86, o = { t: .7, ...cotton(px) }, SA = 10, R2 = Math.SQRT1_2, T1 = 1.35;
  // the piece in its own mm: the corner of the cloth is at 0, 0 and its sides run along x and y; the seam lies SA in. On the table it stands on its point
  const CUT = 17.4, D1 = CUT * R2; // the slanting cut: x + y = CUT, which leaves 2 mm to the seam's corner
  const at = (u, v) => [(u - v) * R2, (u + v) * R2], X0 = -D1 - 1, X1 = D1 + 1, sh = await shears(S, { X0, X1, T0: T1, strokes: [1.1, 1], back: .5, scale: .62, enter: .3 }), E = sh.END;
  console.log('> end', E);
  const n = 90, big = 95, g = (i) => big * Math.pow(i / n, 1.5), stitch = 3.1, seam = []; for (let k = 26; k > 0; k--) seam.push([SA, SA + k * stitch]); seam.push([SA, SA]); for (let k = 1; k <= 26; k++) seam.push([SA + k * stitch, SA]);
  const inside = (t) => { const x = S.ctx, [a, p, front] = sh.at(t), off = seg(t, E + .15, E + 1.1); S.begin(); x.clearRect(0, 0, W, H);
    for (const [h, seed, flip] of [[.35, 5, false], [1.1, 21, true]]) { // what is left, up to the cut, and the corner that comes off
      S.cloth(n, n, (i, j) => { const w = g(i), m = (j / n * 2 - 1) * (D1 + w), y = D1 + w; return [m, y, h + (h > 1 ? .0 : 0)]; }, (i, j) => { const w = g(i), m = (j / n * 2 - 1) * (D1 + w); return [(D1 + w + m) * R2, (D1 + w - m) * R2]; }, { ...o, seed, flip });
      S.cloth(24, 24, (i, j) => { const y = D1 * i / 24, m = (j / 24 * 2 - 1) * y, open = front > X0 + .1 && m < front ? ss(0, 14, front - m) : 0; return [m - 6 * off, y - .5 * open - 42 * off, h - .9 * open * (i / 24) * (1 - off)]; }, (i, j) => { const y = D1 * i / 24, m = (j / 24 * 2 - 1) * y; return [(y + m) * R2, (y - m) * R2]; }, { ...o, seed, flip }); }
    for (let k = 1; k < seam.length; k++) { const [a0, b0] = [seam[k - 1], seam[k]], pt = []; for (let i = 0; i <= 10; i++) { const u = i / 10, w = .05 + .9 * u; const [X, Y] = at(mix(a0[0], b0[0], w), mix(a0[1], b0[1], w)); pt.push([X, Y, 1.05 + .5 * Math.pow(Math.sin(Math.PI * u), .45)]); } S.thread(pt, .27); }
    sh.put(a, p, D1); S.render({ table: .24 }); S.flush(); S.fade(50); return S.out; };
  // turned right side out: two layers with a rolled edge that meet in a sharp point
  const turned = () => { const x = S.ctx; S.begin(); x.clearRect(0, 0, W, H); const e = (d) => 1 - Math.pow(1 - cl(d / 2.6), 2.2);
    for (const s of [-1, 1]) S.cloth(n, n, (i, j) => { const u = g(i), v = g(j), [X, Y] = at(u + SA, v + SA); return [X, Y, 1.5 + s * (.15 + 1.05 * e(Math.min(u, v)))]; }, (i, j) => [g(i), g(j)], { ...o, seed: s > 0 ? 40 : 41, flip: s < 0 });
    S.render({ table: .24 }); S.flush(); S.fade(50); return S.out; };
  return { dur: E + 3.8, ...scenes([[inside], [turned, E + 1.3, E + 1.9]]) };
};
