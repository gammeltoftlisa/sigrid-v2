// 102. A zip lies right side down along the cloth's edge and is sewn with the zip foot close to the teeth. It is folded over, and the other cloth is sewn to its other side the same way.
import { Studio, seg, mix, cl, ss, W, H } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, ST, needleAt, fedAt, pace } from '../blocks/machine.js'; import { zip, bend, HALF } from '../blocks/zip.js'; import { scenes } from '../blocks/scenes.js';
export default async () => {
  const zoom = .66, M = await machine({ zoom, up: 2, left: -4, plate: false, foot: 'zip' }), { S } = M, DUR = 10, X = 6.4, px = 1280 / 76, o = { t: .7, ...cotton(px) }, near = -130, far = 150, N = 7;
  const A = new Studio({ mm: 126, sh: -.42, ky: .5, kz: 1, cx: 0, cy: 4, at: [0, 0, 0], reach: 130, soft: 26 }), oa = { t: .7, ...cotton(10) }, ZA = zip(A, { from: -52, to: 52, px: 10 }), Y = 46, WIDE = 40;
  const p = pace((t) => ss(0, .25, t) * (1 - .7 * ss(1.1, 1.6, t)), 1.6, N), Z = zip(S, { from: near, to: far, px });
  // at the machine: the cloth right side up, the zip on it right side down; the second time the first cloth hangs on the zip's other side, wrong side up
  const sew = (go, second) => (t) => { const c = p(cl(t - go, 0, 1.6)), feed = fedAt(c) * ST, done = M.laid(c), y = (k) => ND + feed - k * ST, come = second ? 0 : 1 - seg(t, .5, 1.35), lift = 5.2 * (second ? seg(t, go + 1.7, go + 2) : 1 - seg(t, 1.35, 1.75)), v = (j) => mix(near, far, j / 40);
    M.draw({ needle: needleAt(c), lift, fade: 60, cloth: () => { const map = (u, w, h) => [X - u + 78 * come, w + feed, .2 - h + 7 * Math.sin(Math.PI * come)]; Z.tape(map); Z.teeth(map);
      S.cloth(60, 40, (i, j) => [mix(X - HALF, 120, i / 60), v(j), -.8], (i, j) => [i * 2, v(j) - feed], { ...o, seed: 21 });
      if (second) { S.cloth(60, 40, (i, j) => { const w = 90 * (i / 60) ** 1.6; return [2 * X + w, v(j), 1.15 - .8 * Math.pow(1 - cl(w / .9), 2)]; }, (i, j) => [i * 2, v(j) - feed], { ...o, seed: 33, flip: true }); S.cloth(8, 40, (i, j) => [2 * X + .4 + 6.4 * i / 8, v(j), 1.95], (i, j) => [i, v(j) - feed], { ...o, seed: 34 }); } },
      stitches: [...Array(done)].map((_, i) => [[0, y(i)], [0, y(i + 1)], 0, .55]), last: second || t > 1.4 ? [0, Math.min(ND + ST, y(done))] : null }); return S.out; };
  // on the table: what lies on top is turned over the seam to the left, and the seam allowances go in under the cloth
  const table = (go, second) => (t) => { const a = Math.PI * seg(t, go, go + 1.15), w = ss(.8, 1, a / Math.PI), F = bend(a, mix(3.2, .5, ss(1.2, Math.PI, a))), sink = (h) => h - 1.6 * w, x = A.ctx, v = (j) => mix(-Y, Y, j / 40), off = second ? X : 0;
    A.view.cx = second ? 0 : 10; A.begin(); x.clearRect(0, 0, W, H); const put = (s, n, y) => { const [q, h] = F(s, n); return [q + off, y, sink(h + .6)]; }, map = (u, y, h) => put(X - u, -h * .9 + .2, y);
    ZA.tape(map); ZA.teeth(map); ZA.slider(map, 34, -1, -1); ZA.slider(map, 34, -1, 1);
    // the sewn cloth: its edge under the zip is folded in when the zip has gone over
    A.cloth(60, 40, (i, j) => { const e = mix(X - HALF, 0, w), q = e + (WIDE - e) * (i / 60) ** 1.4; return [q + off, v(j), -.5 + .5 * w - .55 * w * Math.pow(1 - cl(q / .9), 2)]; }, (i, j) => [mix(X - HALF, WIDE, (i / 60) ** 1.4), v(j)], { ...oa, seed: 21 });
    if (second) A.cloth(60, 40, (i, j) => { const s = (WIDE - 2) * (i / 60) ** 1.4; return put(2 * X + s, -.75 + .5 * Math.pow(1 - cl(s / .9), 2), v(j)); }, (i, j) => [i + 90, v(j)], { ...oa, seed: 33, flip: true });
    A.render(); A.flush(); A.fade(50); return A.out; };
  return { dur: DUR, ...scenes([[sew(1.8, false)], [table(3.95, false), 3.5, 3.9], [sew(5.3, true), 5.2, 5.6], [table(7.35, true), 6.95, 7.35]]) };
};
