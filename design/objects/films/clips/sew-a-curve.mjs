// 43. Two layers with a round edge, pinned close. The cloth is turned a little all the time while it is fed, so the seam follows the edge at the same distance the whole way: an even bow from end to end.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { LIN, PI, even, near, desk, flatPin, stitches } from '../blocks/flow.js';
export default async (kind = 'cotton') => { const T = 1.6, SA = 14, R = 130, YC = 130, TOP = 186, r = R - SA, F = desk(kind, { mm: 430, cx: 18, cy: 132, at: [0, 60, 0] }), foot = await near('sew-a-curve-close', kind, [0, .83], undefined, { fresh: true });
  const U = TOP - YC, ARC = PI * r, ALL = 2 * U + ARC, SEW = [2.7, 11.2], run = even(SEW, .08);
  // the seam's way and the way out to the edge: down the right side, round, up the left
  const go = (s, q = 0) => { if (s < U) return [r + q, TOP - s]; if (s > U + ARC) return [-r - q, YC + s - U - ARC]; const a = (s - U) / r; return [(r + q) * Math.cos(a), YC - (r + q) * Math.sin(a)]; }, out = (s) => { const p = go(s), e = go(s, 1); return [e[0] - p[0], e[1] - p[1]]; };
  const place = (i, j) => { const a = mix(-PI / 2, PI / 2, i / 150), x = R * Math.sin(a), y0 = YC - R * Math.cos(a); return [x, mix(y0, TOP + 5 * Math.cos(x / 60) - 5 * Math.cos(R / 60), (j / 80) ** 1.2)]; };
  // 3 cm apart round the bow, a little more along the sides
  const n = 11, PINS = [...Array(n)].map((_, i) => U * .55 + (ALL - U * 1.1) * i / (n - 1)), when = PINS.map((s) => { let t = SEW[0]; while (t < SEW[1] && ALL * run(t) < s - 11) t += .02; return t - .32; });
  return { dur: SEW[1] + 3.2, out: F.S.out, draw(t) { const open = seg(t, .7, 1.2) * (1 - seg(t, SEW[1] + .4, SEW[1] + .9)), s = ALL * run(t), u = t < SEW[0] ? .167 * seg(t, 1.2, SEW[0], LIN) : .167 + .833 * run(t);
    return F.frame({ draw: (S, look) => { for (const k of [0, 1]) S.cloth(150, 80, (i, j) => [...place(i, j), T * (.5 + 1.05 * k)], place, { ...look, seed: k ? 21 : 5, flip: false }); if (t > SEW[0]) stitches(S, (v) => [...go(v), 2.08 * T], 1, s, { r: .62 }); },
      over: (S, k) => PINS.forEach((v, i) => { const o = out(v); flatPin(S, [...go(v, SA), 2.05 * T], [-o[0], -o[1]], 1 - seg(t, when[i], when[i] + .42, LIN), { k }); }), open, spot: [...go(cl(s, 4, ALL - 4)), 2 * T], shows: [foot(u, 1)] }); } }; };
