// 122. The waistband lies right sides together with the waist and is sewn on. It is turned up, folded over the edge, and stitched from the right side: the raw edge is hidden inside.
import { seg, mix, ss } from '../engine/engine.js'; import { atelier, seam, edging } from '../blocks/atelier.js'; import { hinge } from '../blocks/turn.js';
export default async (kind = 'cotton') => { const PI = Math.PI, A = await atelier(kind, { mm: 118, sh: -.1, ky: .82, cx: 0, cy: 0 }), { S, T } = A, s = 9, w = 19, X0 = -95, X1 = 46, E = edging(T, s, w, hinge), V = E.V;
  // the waist's edge at y = 14; the band's own way: v = 0 at that edge, towards us
  const Y = 14, main = seam([[[X1 - 1, Y - s], [X0, Y - s]]], 5.2), top = seam([[[X0, Y - s + 3.4], [X1 - 1, Y - s + 3.4]]], 5.2);
  return { dur: 11.9, out: S.out, draw(t) { const come = 1 - seg(t, .4, 1.3), a = PI * seg(t, 4.3, 5.4), b = PI * seg(t, 5.95, 7.3), base = 3.2 * T * seg(t, 5.7, 6.4), pan = 4 * seg(t, 4.3, 5.4);
    const band = (x, v, h) => { const [y, z] = E.at(v, h, a, b); return [x, Y + y - 90 * come - pan, z + base + 12 * Math.sin(PI * come)]; };
    return A.draw(t, { cloth: () => { A.S.cloth(80, 50, (i, j) => [mix(X0, X1, i / 80), mix(-80, Y, j / 50) - pan, T / 2 + base], (i, j) => [mix(X0, X1, i / 80), mix(-80, Y, j / 50)], { ...A.c, seed: 5 });
        A.S.cloth(80, V.length - 1, (i, j) => band(mix(X0, X1, i / 80), V[j], 1.55 * T), (i, j) => [mix(X0, X1, i / 80), V[j]], { ...A.c, seed: 21, flip: false }); },
      seams: [{ P: main, a: 1.6, b: 4.0, h: 2.1 * T, hide: a > .3 }, { P: top, a: 7.9, b: 10.7, h: 3.1 * T, place: ([x, y, h]) => [x, y - pan, h + base] }] }); } }; };
