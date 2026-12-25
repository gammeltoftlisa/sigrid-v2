// 54. Running stitch along a line, one stitch at a time: down, up again as far on, and the thread is drawn through. As long over as under.
// 55 is the same picture with the needle going back on top and forward underneath, so that the row is whole.
import { Studio, mix } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { hand, pits, rounds, flat } from '../blocks/hand.js';
export default async (kind = 'cotton', back = false) => {
  const MM = 104, S = new Studio({ mm: MM, sh: .1, ky: .8, kz: 1, cx: 1, cy: -3, at: [0, 0, 0], reach: 110, soft: 26 }), c = cloths[kind](1280 / MM), T = 1.1, top = 2 * T, P = 6.2, Y = 0, E = -17, X0 = back ? 15 : 24, K = 4, p = (x) => [x, Y, top], TM = rounds(K, .7, [.5, .42, .68]);
  const sts = TM.map((t, k) => back ? { from: p(X0 - k * P), into: p(X0 - (k - 1) * P), out: p(X0 - (k + 1) * P), t } : { from: p(X0 - 2 * k * P), into: p(X0 - (2 * k + 1) * P), out: p(X0 - (2 * k + 2) * P), t }), old = [...Array(8)].map((_, i) => back ? [X0 + (i + 1) * P, X0 + (i + 2) * P] : [X0 + 2 * (i + 1) * P, X0 + (2 * i + 1) * P]);
  return { dur: 8.4, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const H = hand(S, sts, t, { far: { tip: [70, -62, 26], a: Math.PI - .5 }, F: 58 }), dent = pits([...H.dents(), ...old.flat().map((x) => p(x))]);
    for (const l of [0, 1]) S.cloth(230, 90, (i, j) => { const x = mix(-75, 75, i / 230), v = j / 90, y = mix(E - (l ? 0 : .7), 62, v ** 1.5); return [x, y, T * (l + .5) + (l ? H.lift(x, y) * .9 + dent(x, y) : 0)]; }, (i, j) => [mix(-75, 75, i / 230), mix(E, 62, (j / 90) ** 1.5)], { ...c, t: T, seed: l ? 21 : 5, flip: !!l });
    for (const [a, b] of old) { const f = flat(p(a), p(b)); S.thread([...Array(25)].map((_, i) => f(i / 24)), .4); }
    H.threads(); S.render(); S.flush(); H.needle(); S.fade(40); } };
};
