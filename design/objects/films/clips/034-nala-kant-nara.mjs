// The close-up only: shown in the bubble of the clip with the same number, and lent to others through near().
// 34. Pins go in across the edge, heads outside it, one at a time. At the machine each is drawn out just before the foot reaches it.
import { Studio, seg, mix, cl, ss, W, H } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, ST, EDGE, T, needleAt, fedAt, pace } from '../blocks/machine.js'; import { pin, ridge } from '../blocks/pin.js';
export default async () => {
  const M = await machine({ zoom: .74, up: 20, left: 25 }), { S } = M, DUR = 10, GAP = 17, out = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = out.getContext('2d', { willReadFrequently: true });
  const A = new Studio({ mm: 100, sh: -.42, ky: .5, kz: 1, cx: -4, cy: 0, at: [0, 0, 0], reach: 120, soft: 26 }), INTO = -4.5, UP = -14, REST = -19;
  // first at the table: two layers, three pins
  const table = (t) => { const x = A.ctx, E = 14, P = [0, 1, 2].map((i) => ({ y: 23 - i * 23, into: E + INTO, up: E + UP, at: E + REST + 78 * (1 - seg(t, .7 + i * .82, 1.75 + i * .82)) })); A.begin(); x.clearRect(0, 0, W, H);
    const nx = 110, ny = 210, o = { t: .7, ...cotton(12.8) }, layer = (h, d, seed, flip) => A.cloth(ny, nx, (j, i) => { const px = mix(E + d, -130, (i / nx) ** 1.5), y = mix(-95, 95, j / ny); return [px, y, h + (flip ? P.reduce((s, p) => s + 1.5 * ridge(px, y, p), 0) : 0)]; }, (j, i) => [mix(-95, 95, j / ny), mix(E + d, -130, (i / nx) ** 1.5)], { ...o, seed, flip });
    layer(.35, .8, 5, false); layer(1.1, 0, 21, true); A.render(); A.flush(); const k = 12.8; for (const p of P) pin(x, (X, Y, h) => A.at(X, Y, h), k, { ...p, h: 1.7 }); A.fade(50); return A.out; };
  const G = 4.15, N = 14, phase = pace((t) => ss(0, .25, t) * (1 - .6 * ss(4.2, 4.75, t)), 4.75, N), PRE = 4, o = { t: T, ...cotton(1280 / 50) }, X = -62, nx = 90, ny = 200;
  const sew = (t) => { const c = phase(cl((t - G) / 4.75) * 4.75), feed = fedAt(c) * ST, done = M.laid(c), y = (k) => ND + feed - k * ST, far = 58, near = -75;
    const P = [0, 1, 2].map((i) => { const y0 = -25 - i * GAP + feed, d = ss(-21, -13.5, y0); return { y: y0, into: EDGE + INTO, up: EDGE + UP, at: EDGE + REST + 74 * d * d * (1.6 - .6 * d), on: d < .99 }; }).filter((p) => p.on);
    const layer = (h, d, seed, flip, give) => S.cloth(ny, nx, (j, i) => { const px = mix(EDGE + d, X, i / nx), v = mix(near, far, j / ny); return [px, v, h + (flip ? P.reduce((s, p) => s + ridge(px, v, p), 0) : 0) - .5 * give * Math.exp(-(px * px + (v - ND) ** 2) / 1.5)]; }, (j, i) => [mix(near, far, j / ny) - feed, mix(EDGE + d, X, i / nx)], { ...o, seed, flip });
    M.draw({ needle: needleAt(c), lift: 0, cloth: (give) => { layer(-.9 + T / 2, .45, 5, false, 0); layer(-T / 2, 0, 21, true, give); }, stitches: [...Array(done + PRE)].map((_, i) => [[0, y(i - PRE)], [0, y(i - PRE + 1)]]), last: [0, Math.min(ND + ST, y(done))],
      over: (x, to, k) => { for (const p of P) pin(x, to, k, { ...p, h: .3 }); } }); return S.out; };
  return { dur: DUR, out, draw(t) { const k = seg(t, 3.55, 4.05); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; if (k < 1) { const c = table(t); g.globalAlpha = 1 - k; g.drawImage(c, 0, 0); } if (t > 3.55) { const c = sew(t); g.globalAlpha = k; g.drawImage(c, 0, 0); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } };
};
