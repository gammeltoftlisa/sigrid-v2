// 60. The needle stops in many layers. The thimble comes to its eye and pushes straight along the needle, and it goes through.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { pits } from '../blocks/hand.js'; import { fresh } from '../blocks/stab.js'; import { picture } from '../blocks/picture.js';
export default async (kind = 'cotton') => {
  const MM = 104, S = new Studio({ mm: MM, sh: .1, ky: .72, kz: 1, cx: 2, cy: 2, at: [0, 0, 0], reach: 110, soft: 26 }), c = cloths[kind](1280 / MM), T = 1.7, N = 4, top = N * T, Y = 0, E = -16, P = 9, X = 5, LEN = 38, TH = await picture(S, 'thimble'), p = (x) => [x, Y, top];
  const full = 2 * P + 2.5 + LEN + 2, stick = 7 / full, inn = (2.5 + LEN - .6) / full; // it stops with the point just in, and the thimble takes it till the eye is at the cloth
  const run = (t) => t < 3.1 ? stick * seg(t, 1.25, 1.75) : t < 4.75 ? mix(stick, inn, seg(t, 3.15, 4.65)) : mix(inn, 1, seg(t, 5.2, 5.75)), sts = [{ from: p(X - P), into: p(X), out: p(X - 2 * P), run, pull: [-46, 22, 20], t: [.7, 1.25, 5.75, 6.6] }];
  return { dur: 8.65, out: S.out, draw(time) { const t = time - .85; S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const H = fresh(S, sts, t, { far: { tip: [74, -58, 26], a: Math.PI - .5 }, F: 66, LEN, w: 1.45, bump: 1 }), dent = pits(H.dents(), 1.3, .45);
    for (let l = 0; l < N; l++) S.cloth(l === N - 1 ? 220 : 60, l === N - 1 ? 90 : 20, (i, j) => { const x = mix(-72, 76, i / (l === N - 1 ? 220 : 60)), y = mix(E - (N - 1 - l) * .5, 62, (j / (l === N - 1 ? 90 : 20)) ** 1.5); return [x, y, T * (l + .5) + (l === N - 1 ? H.lift(x, y, 3) + dent(x, y) : 0)]; }, (i, j) => [mix(-72, 76, i / (l === N - 1 ? 220 : 60)), mix(E, 62, (j / (l === N - 1 ? 90 : 20)) ** 1.5)], { ...c, t: T, seed: 5 + l * 4, flip: l % 2 === 1 });
    H.threads(); S.render(); S.flush(); H.needle();
    const come = seg(t, 1.95, 3), go = seg(t, 4.8, 5.7), e = H.on && t < 4.75 ? H.eye : [X + .6, Y, top + .4]; if (t > 1.9 && go < 1) TH.stand([e[0] + 70 * (1 - come) + 75 * go, e[1] - 14 * (1 - come) - 14 * go, e[2] + 12 * (1 - come) + 12 * go], [80, 24], .24, 90); S.fade(40); } };
};
