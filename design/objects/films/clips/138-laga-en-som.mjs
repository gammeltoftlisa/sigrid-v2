// 138. A seam has come undone in one place. Two pins close it. The new seam begins on the old one before the gap and ends on the old one after it.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, EDGE } from '../blocks/machine.js'; import { pin, ridge } from '../blocks/pin.js'; import { run, dent } from '../blocks/row.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, MM = 82, A = new Studio({ mm: MM, sh: -.42, ky: .5, kz: 1, cx: 0, cy: 0, at: [0, 0, 0], reach: 120, soft: 26 }), c = cloths[kind](1280 / MM), T = .7, E = 14, SX = E - EDGE, GAP = 13.6, ST = 3.4, Y1 = 23.8, N = 14, INTO = -4.5, UP = -14, REST = -19, PY = [6.8, -6.8];
  const OLD = [...Array(14)].flatMap((_, k) => [GAP + k * ST, -GAP - (k + 1) * ST]);
  const table = (t, done) => { const x = A.ctx; A.begin(); x.clearRect(0, 0, 1280, 960); const P = PY.map((y, i) => ({ y, into: E + INTO, up: E + UP, at: E + REST + 78 * (1 - seg(t, .75 + i * .95, 1.85 + i * .95)) })), open = done ? 0 : 1 - .62 * seg(t, 1.3, 1.85) - .38 * seg(t, 2.25, 2.8);
    const up = (px, y) => 5.5 * open * Math.exp(-((y / 11.5) ** 4)) * ss(SX - 13, E, px), nx = 110, ny = 210, X = (i, d) => mix(E + d, -130, (i / nx) ** 1.5), Y = (j) => mix(-95, 95, j / ny);
    A.cloth(ny, nx, (j, i) => [X(i, .8), Y(j), T / 2], (j, i) => [Y(j), X(i, .8)], { ...c, t: T, seed: 5 });
    A.cloth(ny, nx, (j, i) => { const px = X(i, 0), y = Y(j); return [px - .16 * up(px, y), y, T * 1.55 + up(px, y) + (done ? 0 : P.reduce((s, p) => s + 1.5 * ridge(px, y, p), 0))]; }, (j, i) => [Y(j), X(i, 0)], { ...c, t: T, seed: 21, flip: true });
    const row = (x0, y0) => A.thread([...Array(11)].map((_, i) => { const u = i / 10, y = y0 + ST * mix(.05, .95, u); return [x0, y, T * 2.05 + up(x0, y) + .34 * Math.sin(PI * u) ** .45]; }), .28); for (const y of OLD) row(SX, y);
    // the ends of the thread that broke
    if (!done) for (const s of [1, -1]) A.thread([...Array(20)].map((_, i) => { const u = i / 19; return [SX + 1.6 * Math.sin(u * 4.2) * u, s * (GAP - 6 * u), T * 2.05 + up(SX, s * (GAP - 6 * u)) + .15 + 1.1 * Math.sin(PI * u * .8)]; }), .28);
    if (done) for (let k = 0; k < N; k++) row(SX - .62, Y1 - (k + 1) * ST);
    A.render(); A.flush(); if (!done) for (const p of P) pin(x, (a, b, h) => A.at(a, b, h), 1280 / MM, { ...p, h: 1.8 }); A.fade(48); return A.out; };
  const Z = .74, M = await machine({ zoom: Z, up: 20, left: 25 }), { S } = M, o = { ...cloths[kind](1280 * Z / 50), t: .45 }, GO = 3.75, STOP = 7.15, sew = run(M, { go: GO, stop: STOP, n: N, st: ST, pre: 0 });
  const seam = (t) => { const r = sew(t), ty = (y) => y - Y1 + ND + r.feed, P = PY.map((y0) => { const y = ty(y0), d = ss(-21, -13.5, y); return { y, into: EDGE + INTO, up: EDGE + UP, at: EDGE + REST + 74 * d * d * (1.6 - .6 * d), on: d < .99 }; }).filter((p) => p.on), nx = 90, ny = 200, near = -75, far = 62;
    const lay = (h, d, seed, flip, give) => S.cloth(ny, nx, (j, i) => { const px = mix(EDGE + d, -62, i / nx), v = mix(near, far, j / ny); return [px, v, h + (flip ? P.reduce((s, p) => s + ridge(px, v, p), 0) : 0) - dent(give, px, v)]; }, (j, i) => [mix(near, far, j / ny) - r.feed, mix(EDGE + d, -62, i / nx)], { ...o, seed, flip });
    M.draw({ ...r.draw, lift: 5 * (1 - seg(t, 3.2, 3.65)), cloth: (give) => { lay(-.675, .45, 5, false, 0); lay(-.225, 0, 21, true, give); }, stitches: [...r.draw.stitches, ...OLD.map((y) => [[.62, ty(y + ST)], [.62, ty(y)], .1, .12])].filter(([a]) => a[1] < 62 && a[1] > -75), over: (x, to, k) => { for (const p of P) pin(x, to, k, { ...p, h: .3 }); } }); return M.S.out; };
  return { dur: 9.4, ...scenes([[(t) => table(t, false)], [seam, 2.95, 3.3], [(t) => table(t, true), 7.35, 7.75]]) };
};
