// The close-up only: shown in the bubble of the clip with the same number, and lent to others through near().
// 70. (seam: the side seam is already sewn and crosses the hem.) The wrong side is up. The edge is folded over once and pressed, then once more and pressed: the raw edge is inside. The iron glides
// along the fold each time, pressed against it. The hem's left end shows the layers.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { ironing, quarter, calm } from '../blocks/iron.js'; import { samples, curve } from '../blocks/fold.js'; import { hands, loose } from '../blocks/drape.js'; import { sideseam, seamPrint, bulk } from '../blocks/sideseam.js';
export default async (kind = 'cotton', { seam = false } = {}) => {
  const MM = 214, S = new Studio({ mm: MM, sh: -.3, ky: .58, kz: 1, cx: 0, cy: 0, at: [0, 0, 0], reach: 190, soft: 40 }), c = cloths[kind](1280 / MM), T = c.t * 1.15, I = await ironing(S);
  const A = 17, B = 30, X1 = 72, Y0 = -78, Y1 = 78, LEN = X1 + 78, SM = samples(LEN, [A, A + B]), ny = 80, PI = Math.PI;
  const F1 = [.7, 1.75], F2 = [4.35, 5.4], DUR = 10.6, ta = seam ? .45 * T : 0, print = seam ? seamPrint(S, [Y0, Y1], LEN) : undefined;
  const Q = quarter(S, 0), e1 = X1 - LEN + 1.4 * A, e2 = X1 - LEN + A + B + 6, go = [I.glide({ A: 2.35, B: 3.85, x0: 52, x1: -66, y: e1 + 10, h0: 2 * T + .6, back: false }), I.glide({ A: 5.95, B: 7.55, x0: 52, x1: -66, y: e2 + 6, h0: 3 * T + .6 })], flat = (t, s, y) => go[s].passed(t)(-y);
  const K = calm(10.6, [[1.9, 4.1, 1.3], [5.5, 8, 1.8]], 1.06); return { dur: K.dur, out: S.out, draw(q0) { const t = K.at(q0);  const zoom = seg(t, 8.35, 9.35); S.view.mm = mix(MM, 112, zoom); S.view.cx = mix(0, -26, zoom); S.view.cy = mix(16, -10, zoom); S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    const ease = seg(t, 8.35, 9.35), rows = [], g1 = go[0].give(t), g2 = go[1].give(t); for (let j = 0; j <= ny; j++) { const y = mix(Y0, Y1, j / ny), late = (y - Y0) / (Y1 - Y0) * .18, f1 = flat(t, 0, y), f2 = flat(t, 1, y), k = ta * bulk(y);
      const v = j / ny, u1 = hands(v, seg(t, F1[0] + late, F1[1] + late)), u2 = hands(v, seg(t, F2[0] + late, F2[1] + late)), r1 = mix(mix(7, 2.6, ss(.5, 1, u1)) * loose(v, u1), (.52 + .16 * ease) * T + k, f1), r2 = mix(mix(9, 4, ss(.5, 1, u2)) * loose(v, u2), (1.02 + .42 * ease) * T + 1.5 * k, f2);
      const dip = (r, gap, fl) => Math.asin(cl((2 * r - gap) / Math.max(4, fl - PI * r), 0, .9));
      const folds = [{ s: A, r: r1, a: u1 * PI + ss(.7, 1, u1) * dip(r1, 1.04 * T + 2 * k, A) }, { s: A + B, r: r2, a: u2 * PI + ss(.7, 1, u2) * dip(r2, 2.04 * T + 3 * k, B) }];
      const C = curve(SM, folds, X1, T / 2); rows.push(C.map(([x, h]) => [x, y, h + g1(-y, x) + g2(-y, x)])); }
    Q.cloth(SM.length - 1, ny, (i, j) => rows[j][i], (i, j) => [SM[i], mix(Y0, Y1, j / ny)], { ...c, t: c.t, seed: 5, flip: true, print });
    if (seam) sideseam(Q, rows, SM, { Y0, Y1, look: c, T: c.t, ta });
    for (const g of go) g.put(t); S.render(); S.flush(); S.fade(50); } };
};
