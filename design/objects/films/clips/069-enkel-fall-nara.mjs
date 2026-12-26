// The close-up only: shown in the bubble of the clip with the same number, and lent to others through near().
// 69. (seam: the side seam is already sewn and crosses the hem.) The edge is already sewn with zigzag. It is folded up once, to the line, and the iron glides along the fold, pressed against it.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { ironing, quarter, calm } from '../blocks/iron.js'; import { samples, curve } from '../blocks/fold.js'; import { hands, loose } from '../blocks/drape.js'; import { sideseam, seamPrint, bulk } from '../blocks/sideseam.js';
export default async (kind = 'cotton', { seam = false } = {}) => {
  const MM = 236, S = new Studio({ mm: MM, sh: -.26, ky: .6, kz: 1, cx: 0, cy: 20, at: [0, 0, 0], reach: 190, soft: 40 }), c = cloths[kind](1280 / MM), T = c.t * 1.1, I = await ironing(S);
  const A = 30, X1 = 88, Y0 = -92, Y1 = 92, LEN = X1 + 62, SM = samples(LEN, [A]), ny = 96, PI = Math.PI, F = [.75, 2.35], LINE = 2 * A + .6, ta = seam ? .55 * T : 0, print = seam ? seamPrint(S, [Y0, Y1], LEN, true) : undefined;
  const Q = quarter(S, 0), hem = X1 - LEN + 1.4 * A, go = I.glide({ A: 3.0, B: 5.5, x0: 66, x1: -78, y: hem + 4, sc: 1.12, h0: 2 * T + .6 }), flat = (t, y) => go.passed(t)(-y);
  const K = calm(7.8, [[2.4, 6.2, 1.4]]); return { dur: K.dur, out: S.out, draw(q0) { const t = K.at(q0); S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const rows = [], give = go.give(t);
    for (let j = 0; j <= ny; j++) { const y = mix(Y0, Y1, j / ny), v = j / ny, late = v * .22, u = hands(v, seg(t, F[0] + late, F[1] + late)), f = flat(t, y), more = 2 * ta * bulk(y), r = mix(mix(11, 3.4, ss(.5, 1, u)) * loose(v, u), .54 * T + more / 2, f), C = curve(SM, [{ s: A, r, a: u * PI + ss(.7, 1, u) * Math.asin(cl((2 * r - 1.04 * T - more) / Math.max(4, A - PI * r), 0, .9)) }], X1, T / 2); rows.push(C.map(([x, h]) => [x, y, h + give(-y, x)])); }
    Q.cloth(ny, SM.length - 1, (j, i) => rows[j][i], (j, i) => [mix(Y0, Y1, j / ny), SM[i]], { ...c, seed: 5, print, line: [LINE, .55, -1e3, -1] });
    if (seam) sideseam(Q, rows, SM, { Y0, Y1, look: c, T: c.t, ta });
    // the zigzag round the edge, seen from both sides
    const pt = (y, s) => { const q = (y - Y0) / (Y1 - Y0) * ny, j = cl(q | 0, 0, ny - 1), w = q - j; let i = 1; while (SM[i] < s) i++; const e = (s - SM[i - 1]) / (SM[i] - SM[i - 1]), g = (R) => [0, 1, 2].map((k) => mix(R[i - 1][k], R[i][k], e)), a = g(rows[j]), b = g(rows[j + 1]), p = a.map((v, k) => mix(v, b[k], w)), dx = rows[j][i][0] - rows[j][i - 1][0], dh = rows[j][i][2] - rows[j][i - 1][2], l = Math.hypot(dx, dh) || 1; return [p, [-dh / l, dx / l]]; };
    for (const f of [-1, 1]) for (let y = Y0 + 1, k = 0; y < Y1 - 3; y += 2.6, k++) { const L = []; for (let e = 0; e <= 6; e++) { const v = e / 6, [p, n] = pt(y + 2.6 * v, mix(.15, 4.4, k % 2 ? 1 - v : v)), z = f * (c.t / 2 + .12) + (f > 0 && seam && Math.abs(p[1] - 6) < 11 ? ta + .1 : 0); L.push([p[0] + n[0] * z, p[1], p[2] + n[1] * z]); } Q.thread(L, .3); }
    go.put(t); S.render(); S.flush(); S.fade(50); } };
};
