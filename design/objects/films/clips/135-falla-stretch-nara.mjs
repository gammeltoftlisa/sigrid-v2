// The close-up only: shown in the bubble of the clip with the same number, which reads how far it has come from it, so that both keep the same time.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, EDGE, needleAt, softAt, pace } from '../blocks/machine.js'; import { footAt } from '../blocks/bubble.js';
// two needles from the right side: the hem lies underneath, its fold to the right. The rows are G apart
export default async (kind = 'cotton', { LEN, n, G }) => {
  const PI = Math.PI, Z = .8, M = await machine({ zoom: Z, up: 6, plate: false }), t0 = .5, o = { ...cloths[kind](1280 * Z / 50), t: t0 }, st = (LEN - 1) / n, E = 13, GO = 1.2, STOP = GO + n / 4.3, D = STOP - GO, p = pace((t) => ss(-.05, .3, t) * (1 - .5 * ss(D - .6, D, t)), D, n), at = (t) => p(cl(t - GO, 0, D)), R = t0 * .55;
  const sec = []; for (let i = 0; i <= 60; i++) sec.push([mix(-70, E - R, (i / 60) ** .7), 0]); for (let i = 1; i <= 8; i++) { const a = i / 8 * PI; sec.push([E - R + R * Math.sin(a), -t0 / 2 * (1 - Math.cos(a)) * 1.04]); } for (let i = 1; i <= 20; i++) sec.push([mix(E - R, -4.4, i / 20), -t0 * 1.04]);
  const L = [0]; for (let i = 1; i < sec.length; i++) L.push(L[i - 1] + Math.hypot(sec[i][0] - sec[i - 1][0], sec[i][1] - sec[i - 1][1]));
  const draw = (t) => { const k = at(t), feed = softAt(k) * st, done = M.laid(k), y = (i) => ND + feed - i * st, far = ND + feed + .5, Y = (j) => mix(Math.max(-100, far - LEN), Math.min(110, far), j / 110), drop = (x) => -.75 * t0 * ss(-4.2, -6.4, x);
    M.draw({ needle: needleAt(k), twin: G, lift: footAt(t, GO, STOP), fade: 54, cloth: (give) => M.S.cloth(sec.length - 1, 110, (i, j) => { const [x, h] = sec[i], v = Y(j); return [x, v, -t0 / 2 + h + (i <= 60 ? drop(x) - .5 * give * [-1, 1].reduce((q, s) => q + Math.exp(-((x - s * G / 2) ** 2 + (v - ND) ** 2) / 1.5), 0) : 0)]; }, (i, j) => [L[i], Y(j) - feed], { ...o, seed: 21 }),
      stitches: [-1, 1].flatMap((s) => [...Array(done)].map((_, i) => [[s * G / 2, y(i)], [s * G / 2, y(i + 1)]])).filter(([a]) => a[1] < 100), last: [-1, 1].map((s) => [s * G / 2, y(done)]) }); return M.S.out; };
  return { dur: STOP + .6, STOP, n, st, out: M.S.out, draw, sewn: (t) => softAt(at(t)) * st };
};
