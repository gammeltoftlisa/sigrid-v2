// 42. Two layers, pinned. The seam runs along the edge and slows towards the corner; there the bubble opens: the needle stays down, the foot goes up, the cloth is turned, the foot goes down. Then the seam goes on along the other edge.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { LIN, near, desk, flatPin, stitches } from '../blocks/flow.js';
export default async (kind = 'cotton') => { const T = 1.6, SA = 14, X0 = -150, X1 = 175, D = 200, F = desk(kind, { mm: 430, cx: 26, cy: 42, at: [0, 60, 0] }), foot = await near('042-svanga-horn-nara', kind, [0, 1]);
  const A = X1 - X0 - SA, B = D - SA, way = (s) => s < A ? [X1 - s, SA, 2.08 * T] : [X0 + SA, SA + s - A, 2.08 * T], G1 = 1.3, C0 = 5.6, C1 = 8.4, TURN = 11, G2 = 13.4, END = 16.4, SLOW = 26;
  // evenly to just before the corner, slowly up to it, still while the cloth is turned, slowly away and evenly to the end
  const soft = (a, b, e0, e1) => { const n = 400, v = [0]; for (let i = 0; i < n; i++) { const t = i / n; v.push(v[i] + mix(e0, 1, ss(0, .22, t)) * mix(1, e1, ss(.7, 1, t))); } return (t) => { const u = cl((t - a) / (b - a)) * n, i = Math.min(n - 1, u | 0); return mix(v[i], v[i + 1], u - i) / v[n]; }; };
  const a1 = soft(G1, C0, .1, .3), a2 = soft(C0, C1, 1, .15), b1 = soft(TURN, G2, .15, 1), b2 = soft(G2, END, .3, .1), len = (t) => t < C0 ? (A - SLOW) * a1(t) : t < C1 ? A - SLOW * (1 - a2(t)) : t < G2 ? A + SLOW * b1(t) : A + SLOW + (B - SLOW) * b2(t);
  // the close-up's own seconds: to the corner, turned, away
  const at = (t) => (t < C1 ? mix(.8, 2.86, a2(t)) : t < TURN ? mix(2.86, 5.7, (t - C1) / (TURN - C1)) : mix(5.7, 7.75, b1(t))) / 10;
  const far = (x) => 7 * Math.cos(x / 70), side = (y) => 12 * ss(30, D, y), place = (i, j) => { const y = (j / 80) ** 1.3 * D, x = mix(X0, X1 - side(y), i / 150); return [x, y + far(x) * ss(60, D, y)]; };
  const pins = [...[140, 88, 36, -16, -68, -118].map((x) => [[x, 0], [0, 1], X1 - x]), ...[52, 104, 156].map((y) => [[X0, y], [1, 0], A + y - SA])], when = pins.map(([, , s]) => { let t = G1; while (t < END && len(t) < s - 12) t += .02; return t - .3; });
  return { dur: END + 3, out: F.S.out, draw(t) { const open = seg(t, C0 - .75, C0 - .2) * (1 - seg(t, G2 - .1, G2 + .4)), s = len(t);
    return F.frame({ draw: (S, look) => { for (const k of [0, 1]) S.cloth(150, 80, (i, j) => [...place(i, j), T * (.5 + 1.05 * k)], place, { ...look, seed: k ? 21 : 5, flip: true }); if (t > G1) { stitches(S, way, 1, Math.min(s, A), { r: .62 }); if (s > A) stitches(S, way, A, Math.min(s, A + B), { r: .62 }); } },
      over: (S, k) => pins.forEach(([p, n], i) => flatPin(S, [...p, 2.05 * T], n, 1 - seg(t, when[i], when[i] + .42, LIN), { k })), open, spot: way(Math.min(s, A + B - .1)), shows: [foot(at(t), 1)] }); } }; };
