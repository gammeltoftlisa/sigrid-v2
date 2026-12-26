// 38. Two pieces with small notches in the edge. The upper one is moved till its notches lie exactly on the lower one's, and a pin goes in at each pair.
import { Studio, seg, mix, W, H } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { pin, ridge } from '../blocks/pin.js';
export default async () => {
  const MM = 124, k = 1280 / MM, S = new Studio({ mm: MM, sh: -.42, ky: .5, kz: 1, cx: -6, cy: 0, at: [0, 0, 0], reach: 140, soft: 30 }), E = 18, YN = [27, -27], ny = 460, nx = 70, o = { t: .8, ...cotton(k) };
  const edge = (y) => E - 7 * Math.max(0, ...YN.map((n) => 1 - Math.abs(y - n) / 3.4));
  return { dur: 7.4, out: S.out, draw(t) { const u = seg(t, .8, 2.7), dx = -21 * (1 - u), dy = 13 * (1 - u), up = 3 * Math.sin(Math.PI * u), P = YN.map((y, i) => ({ y, into: E - 6.5, up: E - 16, at: E - 21 + 92 * (1 - seg(t, 3.1 + i * 1.25, 4.35 + i * 1.25)) }));
    S.begin(); S.ctx.clearRect(0, 0, W, H); const layer = (h, seed, top) => S.cloth(ny, nx, (j, i) => { const y = mix(-105, 105, j / ny), x = mix(edge(y), -150, (i / nx) ** 1.5); return [x + (top ? dx : 0), y + (top ? dy : 0), h + (top ? up + P.reduce((s, p) => s + 1.4 * ridge(x, y, p), 0) : 0)]; }, (j, i) => { const y = mix(-105, 105, j / ny); return [y, mix(edge(y), -150, (i / nx) ** 1.5)]; }, { ...o, seed, flip: top });
    layer(.4, 5, false); layer(1.3, 21, true); S.render(); S.flush(); for (const p of P) pin(S.ctx, (X, Y, h) => S.at(X, Y, h), k, { ...p, h: 1.9 }); S.fade(56); } };
};
