// 44. One layer, along its raw edge: the row grows from end to end, every other stitch just outside the edge, so that the thread lies round it. Right to left, as the edge lies to the right of the foot.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { LIN, even, near, desk } from '../blocks/flow.js';
export default async (kind = 'cotton', { close = 'zigzag-a-raw-edge-close' } = {}) => { const T = 1.6, X = 165, D = 190, F = desk(kind, { mm: 430, cx: 26, cy: 40, at: [0, 60, 0] }), foot = await near(close, kind, [0, .67], undefined, { fresh: true }), SEW = [2.7, 9.7], run = even(SEW, .08), at = (t) => mix(X + 1, -X - 1, run(t));
  const side = (y) => 14 * ss(20, D, y) + 5 * Math.sin(y / 60), P = 3.2, IN = 5.2;
  const lay = (t) => (S, look) => { const n = 150, m = 80, ys = (j) => (j / m) ** 1.3 * D, place = (i, j) => { const y = ys(j), x = mix(-1, 1, i / n) * (X - side(y)); return [x, y + 9 * Math.cos(x / 70) * ss(40, D, y)]; };
    S.cloth(n, m, (i, j) => [...place(i, j), T / 2], (i, j) => place(i, j), { ...look, seed: 21, flip: false });
    // in the cloth, over the edge, round it and back
    if (t > SEW[0]) for (let x = X - 1, k = 0; x - P > Math.max(at(t), -X); x -= P, k++) { const a = k % 2 ? -.7 : IN, b = k % 2 ? IN : -.7; S.thread([0, 1, 2, 3, 4].map((e) => { const y = mix(a, b, e / 4); return [x - P * e / 4, y, T * mix(.55, 1.12, ss(-.8, 1, y))]; }), .55); } };
  return { dur: SEW[1] + 3.2, out: F.S.out, draw(t) { const open = seg(t, .7, 1.2) * (1 - seg(t, SEW[1] + .4, SEW[1] + .9)); return F.frame({ draw: lay(t), open, spot: [cl(at(t), -X + 6, X - 6), 2, T], shows: [foot(.21 * seg(t, 1.3, SEW[0], LIN) + .79 * run(t), 1)] }); } }; };
