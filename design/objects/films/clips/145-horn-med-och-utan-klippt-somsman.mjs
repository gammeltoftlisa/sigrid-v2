// 145. A clumsy corner. Its upper layer goes, so the allowances packed inside are seen; their corners are taken out, and the corner is sharp.
import { Studio, seg, mix, cl, W, H } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { scenes } from '../blocks/scenes.js';
export default async () => { const S = new Studio({ mm: 74, sh: .1, ky: .86, kz: 1, cx: 0, cy: 14, at: [0, 0, 0], reach: 100, soft: 24 }), o = { t: .7, ...cotton(1280 / 74) }, R2 = Math.SQRT1_2, SA = 10, n = 90, g = (i) => 85 * (i / n) ** 1.6, at = (u, v) => [(u - v) * R2, (u + v) * R2];
  // b: how blunt the point is, from what is packed inside it
  const put = (u, v, h, b) => { const k = 3 * b * Math.exp(-(u + v) / 4); return [...at(u + k, v + k), h]; }, e = (d) => 1 - (1 - cl(d / 2.6)) ** 2.2;
  const start = () => { S.begin(); S.ctx.clearRect(0, 0, W, H); }, end = () => { S.render({ table: .24 }); S.flush(); S.fade(50); return S.out; };
  const closed = (b) => () => { start(); const lump = (u, v) => b * (3.2 * Math.exp(-(((u + v) / 13) ** 2)) + 1.5 * Math.exp(-(((u - 9) / 3.4) ** 2 + ((v - 4) / 4) ** 2)) + 1.5 * Math.exp(-(((u - 4) / 4) ** 2 + ((v - 9) / 3.4) ** 2)) + .5 * Math.exp(-((Math.min(u, v) - 9) ** 2) / 6)); for (const s of [-1, 1]) S.cloth(n, n, (i, j) => { const u = g(i), v = g(j), k = e(Math.min(u, v)); return put(u, v, 1.5 + s * (.15 + 1.05 * k) + (s > 0 ? k * lump(u, v) : 0), b); }, (i, j) => [g(i), g(j)], { ...o, seed: s > 0 ? 40 : 41, flip: s < 0 }); return end(); };
  const open = (t) => { const off = seg(t, 3.1, 4.3), b = 1 - seg(t, 4.0, 4.7); start(); S.cloth(n, n, (i, j) => put(g(i), g(j), .35, b), (i, j) => [g(i), g(j)], { ...o, seed: 41, flip: true });
    // the two allowances, folded in along the sides, one over the other in the corner. What is cut off reaches as far as the slanting line
    for (const [s, h] of [[1, 1.15], [-1, 1.95]]) { const P = (a, c, hh) => s > 0 ? put(a, c, hh, b) : put(c, a, hh, b), uv = (a, c) => s > 0 ? [a, c + 300] : [c + 300, a], f = { ...o, seed: s > 0 ? 5 : 21, flip: s < 0 };
      S.cloth(70, 14, (i, j) => { const c = mix(.35, SA, j / 14), a = c + 1.6 + 84 * (i / 70) ** 1.4; return P(a, c, h - (off > .2 && s < 0 ? .75 * seg(off, .2, .7) : 0)); }, (i, j) => { const c = mix(.35, SA, j / 14); return uv(c + 1.6 + 84 * (i / 70) ** 1.4, c); }, f);
      if (off < 1) S.cloth(14, 14, (i, j) => { const c = mix(.35, SA, j / 14), a = mix(.35, c + 1.6, i / 14), p = P(a, c, h); return [p[0] + s * 9 * off, p[1] - 46 * off, p[2] + 9 * Math.sin(Math.PI * Math.min(1, off * 1.1)) * (s < 0 ? 1 : .6)]; }, (i, j) => { const c = mix(.35, SA, j / 14); return uv(mix(.35, c + 1.6, i / 14), c); }, f); }
    return end(); };
  return { dur: 8, ...scenes([[closed(1)], [open, 1.3, 1.9], [closed(0), 5.1, 5.8]]) }; };
