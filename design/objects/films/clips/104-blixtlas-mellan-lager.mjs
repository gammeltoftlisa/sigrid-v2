// 104. The outer cloth lies right side up, the zip right side down on it and the lining right side down on top: the zip lies as in a sandwich. Sewn, turned apart and topstitched.
import { Studio, seg, mix, cl, ss, W, H } from '../engine/engine.js'; import { cotton, cloths } from '../engine/cloths.js'; import machine, { ND, ST, needleAt, fedAt, pace } from '../blocks/machine.js'; import { zip, bend, HALF } from '../blocks/zip.js'; import { scenes } from '../blocks/scenes.js';
export default async () => {
  const zoom = .68, M = await machine({ zoom, up: 2, left: -3, plate: false, foot: 'zip' }), { S } = M, DUR = 10, X = 6.4, px = 1280 / 74, o = { t: .7, ...cotton(px) }, lin = { ...cloths.lining(), t: .6 }, near = -130, far = 150, N = 6, EDGE = X - HALF;
  const A = new Studio({ mm: 118, sh: -.42, ky: .5, kz: 1, cx: 8, cy: 3, at: [0, 0, 0], reach: 130, soft: 26 }), oa = { t: .7, ...cotton(11) }, ZA = zip(A, { from: -52, to: 52, px: 11 }), Y = 44, WIDE = 42;
  const p = pace((t) => ss(0, .25, t) * (1 - .7 * ss(.9, 1.4, t)), 1.4, N), Z = zip(S, { from: near - 40, to: far, px }), hill = (x, y = -99) => Math.max(1.5 * ss(4.6, 2.4, Math.abs(x)), 3.5 * ss(8.5, 4.6, Math.abs(x)) * ss(11, 6, Math.abs(y - 34))), v = (j) => mix(-Y, Y, j / 40), q = (i, e = EDGE, w = WIDE) => mix(e, w, (i / 80) ** 1.2);
  // one after the other onto the outer cloth, edge to edge
  const lay = (t) => { const x = A.ctx, z = 1 - seg(t, .55, 1.4), l = 1 - seg(t, 1.35, 2.3); A.begin(); x.clearRect(0, 0, W, H);
    A.cloth(80, 40, (i, j) => [q(i), v(j), -.5], (i, j) => [q(i), v(j)], { ...oa, seed: 21 });
    const map = (u, y, h) => [X - u + 105 * z, y, .45 - h * .9 + 9 * Math.sin(Math.PI * z)]; ZA.tape(map); ZA.teeth(map); ZA.slider(map, 34, -1, -1);
    A.cloth(80, 40, (i, j) => { const s = q(i); return [s + 120 * l, v(j), 1.2 + hill(s - X, v(j)) + 12 * Math.sin(Math.PI * l) + 2.5 * Math.sin(Math.PI * l) * Math.sin(s / 11 - 5 * l)]; }, (i, j) => [q(i) + 90, v(j)], { ...lin, seed: 33, flip: true });
    A.render(); A.flush(); A.fade(50); return A.out; };
  const sew = (go) => (t) => { const c = p(cl(t - go, 0, 1.4)), feed = fedAt(c) * ST, done = M.laid(c), y = (k) => ND + feed - k * ST, w = (j) => mix(near, far, j / 40), g = (i) => mix(EDGE, 110, (i / 110) ** 1.5);
    M.draw({ needle: needleAt(c), lift: 0, fade: 60, cloth: () => { const map = (u, b, h) => [X - u, b + feed, -.3 - h * .9]; Z.tape(map); S.cloth(60, 40, (i, j) => [mix(EDGE - .5, 110, i / 60), w(j), -1.2], (i, j) => [i * 2, w(j) - feed], { ...o, seed: 21 });
      S.cloth(110, 40, (i, j) => [g(i), w(j), .2 + hill(g(i) - X)], (i, j) => [g(i), w(j) - feed], { ...lin, seed: 33, flip: true }); },
      stitches: [...Array(done + 20)].map((_, i) => [[0, y(i - 20)], [0, y(i - 19)], 0, .6]), last: [0, Math.min(ND + ST, y(done))] }); return S.out; };
  // zip and lining go over the seam to the left, then the lining folds in under the outer cloth
  const turn = (go) => (t) => { const x = A.ctx, a = Math.PI * seg(t, go, go + 1.15), k = ss(.8, 1, a / Math.PI), F = bend(a, mix(3.2, .5, ss(1.2, Math.PI, a))), f = WIDE * (1 - seg(t, go + 1.05, go + 2)); A.begin(); x.clearRect(0, 0, W, H);
    const put = (s, n, y) => { const [b, h] = F(s, n); return [b, y, h + .6 - 1.6 * k]; }, map = (u, y, h) => put(X - u, -h * .9 + .2, y); ZA.tape(map); ZA.teeth(map); ZA.slider(map, 34, -1, -1); ZA.slider(map, 34, -1, 1);
    A.cloth(80, 40, (i, j) => { const e = mix(EDGE, 0, k), s = q(i, e); return [s, v(j), -.5 + .5 * k - .55 * k * Math.pow(1 - cl(s / .9), 2)]; }, (i, j) => [q(i), v(j)], { ...oa, seed: 21 });
    A.cloth(110, 40, (i, j) => { const s = mix(EDGE * (1 - k), WIDE - 1, i / 110); if (s <= f || t < go + 1.05) return put(s, 1 + hill(s - X, v(j)) * (1 - k), v(j)); const r = .8, b = s - f, L = Math.PI * r, th = Math.min(b, L) / r, [e, , h] = put(f, 1, 0); return [e - r * Math.sin(th) + Math.max(0, b - L), v(j), h - r + r * Math.cos(th)]; }, (i, j) => [i / 2 + 90, v(j)], { ...lin, seed: 33, flip: true });
    A.render(); A.flush(); A.fade(50); return A.out; };
  const E = 2.2, X2 = X + E, top = (go) => (t) => { const c = p(cl(t - go, 0, 1.4)), feed = fedAt(c) * ST, done = M.laid(c), y = (n) => ND + feed - n * ST;
    M.draw({ needle: needleAt(c), lift: 0, fade: 60, cloth: () => { const map = (u, b, h) => [X2 + u, b + feed, -1.1 + h]; Z.tape(map); Z.teeth(map, [1]);
      S.cloth(70, 40, (i, j) => { const w = 95 * (i / 70) ** 1.8; return [E - w, mix(near, far, j / 40), -.05 - .55 * Math.pow(1 - cl(w / .9), 2)]; }, (i, j) => [-95 * (i / 70) ** 1.8, mix(near, far, j / 40) - feed], { ...o, seed: 21, flip: true }); },
      stitches: [...Array(done + 22)].map((_, i) => [[0, y(i - 22)], [0, y(i - 21)], 0, .32]), last: [0, Math.min(ND + ST, y(done))] }); return S.out; };
  return { dur: DUR, ...scenes([[lay], [sew(2.85), 2.5, 2.9], [turn(4.75), 4.35, 4.75], [top(7.2), 6.85, 7.25]]) };
};
