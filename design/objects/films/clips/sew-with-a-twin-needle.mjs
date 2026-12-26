// 49. One layer, right side up. Two needles sew two straight rows at once, from end to end. Then the corner is lifted: underneath, one thread runs from side to side between them.
import { seg, mix, cl } from '../engine/engine.js'; import { LIN, even, near, desk, stitches } from '../blocks/flow.js'; import { drape } from '../blocks/drape.js';
export default async (kind = 'cotton') => { const T = 1.6, X = 155, D = 150, Y = 38, G = 5, P = 6, F = desk(kind, { mm: 430, cx: 18, cy: 62, at: [0, 40, 0] }), foot = await near('sew-with-a-twin-needle-close', kind, [0, .47], undefined, { fresh: true }), SEW = [2.7, 9.4], run = even(SEW, .08), at = (t) => mix(X + 1, -X - 1, run(t)), L0 = SEW[1] + 1, L1 = L0 + 2.5;
  const q = Math.hypot(.8, .6), dir = [-.8 / q, .6 / q], corner = dir[0] * X;
  const lift = (t) => { const u = seg(t, L0, L1), f = mix(corner - 4, corner + 128, u), o = { u: .5 + .5 * u, v0: -120, v1: 160, lead: 12, T, sink: 0, sway: .4, one: true }, r = mix(19, 11, u); return t < L0 ? (p) => p : (p) => drape(p, dir, f, r, o); };
  // where one place on the underside has come: beside the seam's right end
  const Q = [X - 46, Y, -.3];
  const lay = (t) => (S, look, fine) => { const go = lift(t), place = (i, j) => [mix(-X, X, i / 170), D * j / 100]; S.cloth(170, 100, (i, j) => { const [x, y] = place(i, j); return go([x, y, T / 2]); }, place, { ...look, seed: 21, wrong: .92 }); if (t <= SEW[0]) return; const r = fine ? .4 : .6;
    for (const s of [-1, 1]) stitches(S, (v) => go([-v, Y + s * G, T + .1]), -X + 2, Math.min(-at(t), X - 2), { r, st: P });
    if (t > L0) for (let x = X - 2, k = 0; x - P > -X; x -= P, k++) { const a = k % 2 ? -G : G; S.thread([0, 1, 2, 3, 4, 5, 6].map((e) => go([x - P * e / 6, Y + mix(a, -a, e / 6), -.35])), r, { grey: !fine }); } };
  return { dur: L1 + 5.2, out: F.S.out, draw(t) { const under = t > L0, open = under ? seg(t, L1 - .2, L1 + .4) * (1 - seg(t, L1 + 2.9, L1 + 3.4)) : seg(t, .7, 1.2) * (1 - seg(t, SEW[1] + .3, SEW[1] + .8)), u = t < SEW[0] ? .28 * seg(t, 1.2, SEW[0], LIN) : .28 + .72 * run(t), p = lift(t)(Q);
    return F.frame({ draw: lay(t), open, spot: under ? p : [cl(at(t), -X + 6, X - 6), Y, T], shows: [under ? ['same', 1, p] : foot(u, 1)] }); } }; };
