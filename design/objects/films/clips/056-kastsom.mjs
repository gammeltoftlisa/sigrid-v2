// 56. Overcasting: the needle comes in from underneath, up through both layers, and the thread is laid round the edge. The next stitch beside it, just as slanting.
import { Studio, mix, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { hand, pits, rounds } from '../blocks/hand.js';
export default async (kind = 'cotton') => {
  const MM = 104, S = new Studio({ mm: MM, sh: .1, ky: .74, kz: 1, cx: 0, cy: 3, at: [0, 0, 0], reach: 110, soft: 26 }), c = cloths[kind](1280 / MM), T = 1, E = 0, IN = 5.2, P = 4.6, SL = 2.6, UP = 3, top = 2 * T + UP, X0 = 10, K = 4, TM = rounds(K, .7, [.55, .4, .7]);
  const st = (k) => { const x = X0 - k * P, from = [x, E + IN, top], into = [x - P + SL, E, UP - .5], out = [x - P, E + IN, top];
    // over the top to the edge, round it and in underneath; a little slanting
    const lay = (u) => { const a = [x, E + IN, top + .1], q = u < .62 ? u / .62 : 1, r = Math.max(0, (u - .62) / .38), X = mix(a[0], into[0], u), g = r * Math.PI; return u < .62 ? [X, mix(E + IN, E - .1, q), top + .3 + .35 * Math.sin(Math.PI * q) - (u < .02 ? 1 : 0)] : [X, E - .1 - (T + .15) * Math.sin(g) * .55 + 1.6 * ss(.7, 1, r), mix(top + .3, UP - .5, (1 - Math.cos(g)) / 2)]; };
    return { from, into, out, lay, pull: [15, 40, 28], turn: .3 }; }, sts = TM.map((t, k) => ({ ...st(k), t })), old = [...Array(9)].map((_, i) => st(-1 - i));
  return { dur: 8.5, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const H = hand(S, sts, t, { far: { tip: [48, -58, 14], a: Math.PI / 2 + .25 }, F: 60, up: .2, arc: 16 }), dent = pits([...H.dents().filter((q) => q[1] > 1), ...old.map((q) => q.from)]);
    for (const l of [0, 1]) S.cloth(230, 90, (i, j) => { const x = mix(-75, 75, i / 230), y = mix(E, 70, (j / 90) ** 1.6); return [x, y, T * (l + .5) + UP * (1 - ss(14, 46, y)) + (l ? H.lift(x, y) * .5 + dent(x, y) : 0)]; }, (i, j) => [mix(-75, 75, i / 230), mix(E, 70, (j / 90) ** 1.6)], { ...c, t: T, seed: l ? 21 : 5, flip: !!l });
    for (const q of old) S.thread([...Array(33)].map((_, i) => q.lay(i / 32)), .4);
    H.threads(); S.render(); S.flush(); H.needle(); S.fade(40); } };
};
