// 138. A seam has come undone in one place. Two pins close it. The new seam begins on the old one before the gap and ends on the old one after it.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { EDGE } from '../blocks/machine.js'; import { bubble, after } from '../blocks/bubble.js'; import close from './mend-an-open-seam-close.mjs'; import { pin, ridge } from '../blocks/pin.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, MM = 94, A = new Studio({ mm: MM, sh: -.42, ky: .5, kz: 1, cx: 12, cy: 9, at: [0, 0, 0], reach: 135, soft: 26 }), c = cloths[kind](1280 / MM), T = .7, E = 14, SX = E - EDGE, GAP = 13.6, ST = 3.4, Y1 = 27.2, N = 16, INTO = -4.5, UP = -14, REST = -19, PY = [6.8, -6.8];
  const OLD = [...Array(14)].flatMap((_, k) => [GAP + k * ST, -GAP - (k + 1) * ST]);
  // the ends of the thread that broke, lying flat
  const loose = (s, up = 0) => [...Array(20)].map((_, i) => { const u = i / 19; return [1.6 * Math.sin(u * 4.2) * u * (.12 + .88 * up), s * (GAP - 5 * u), .12 + (.25 + .85 * up) * Math.sin(PI * u * .8)]; });
  // the new seam runs from the far end towards us; a pin is drawn out just before the foot reaches it. The bubble keeps the same time
  const OFF = .62, M = await close(kind, { PY, Y1, OLD, OFF, INTO, UP, REST, n: N, st: ST, ends: [loose(1), loose(-1)] }), A0 = 3.05, END = after(M, A0);
  const table = (t) => { const x = A.ctx, w = t > A0 ? M.sewn(t - A0) : 0, off = PY.map((y) => t > A0 ? M.gone(y, w) : 0); A.begin(); x.clearRect(0, 0, 1280, 960); const P = PY.map((y, i) => ({ y, into: E + INTO, up: E + UP, at: E + REST + 78 * (1 - seg(t, .75 + i * .95, 1.85 + i * .95)) + 90 * off[i], on: off[i] < .99 })).filter((p) => p.on), open = 1 - .62 * seg(t, 1.3, 1.85) - .38 * seg(t, 2.25, 2.8);
    const up = (px, y) => 5.5 * open * Math.exp(-((y / 11.5) ** 4)) * ss(SX - 13, E, px), nx = 110, ny = 210, X = (i, d) => mix(E + d, -130, (i / nx) ** 1.5), Y = (j) => mix(-95, 95, j / ny);
    A.cloth(ny, nx, (j, i) => [X(i, .8), Y(j), T / 2], (j, i) => [Y(j), X(i, .8)], { ...c, t: T, seed: 5 });
    A.cloth(ny, nx, (j, i) => { const px = X(i, 0), y = Y(j); return [px - .16 * up(px, y), y, T * 1.55 + up(px, y) + P.reduce((s, p) => s + 1.5 * ridge(px, y, p), 0)]; }, (j, i) => [Y(j), X(i, 0)], { ...c, t: T, seed: 21, flip: true });
    const row = (x0, y0, part = .95) => A.thread([...Array(11)].map((_, i) => { const u = i / 10, y = y0 + ST * mix(1 - part, .95, u); return [x0, y, T * 2.05 + up(x0, y) + .34 * Math.sin(PI * u) ** .45]; }), .28); for (const y of OLD) row(SX, y);
    for (const s of [1, -1]) A.thread(loose(s, open).map(([a, y, z]) => [SX + a, y, T * 2.05 + up(SX, y) + z]), .28);
    for (let k = 0; k < N; k++) { const part = Math.min(.95, w / ST - k); if (part < .2) break; row(SX - OFF, Y1 - (k + 1) * ST, part); }
    A.render(); A.flush(); for (const p of P) pin(x, (a, b, h) => A.at(a, b, h), 1280 / MM, { ...p, h: 1.8 }); A.fade(48); bubble(A, M, t, A0, [SX - OFF, Y1 - w, T * 2]); return A.out; };
  return { dur: END + 1.7, out: A.out, draw: table };
};
