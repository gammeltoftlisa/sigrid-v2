// 14. The seam gauge is laid with its side along the cloth's edge, and the chalk marks in its notch. It's moved along and marks again: the marks make one line.
import { Studio, seg, mix, hand } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { chalk, stroke } from '../blocks/chalk.js'; import { picture } from '../blocks/picture.js';
export default async () => {
  const MM = 196, S = new Studio({ mm: MM, sh: .12, ky: .78, kz: .62, cx: 2, cy: 2, at: [0, 0, 0], reach: 170, soft: 40 }), C = await chalk(S), G = await picture(S, 'gauge'), T = 1.6, E = -34, SA = 15, X = [-34, 12, 58], W2 = 7.5, on = [[2.05, 2.55], [3.6, 4.0], [5.05, 5.45]], go = [[2.7, 3.4], [4.15, 4.85]], BYE = 5.65;
  const print = S.print([-60, E, 80, E + 30], 9, () => {}), paint = (s) => print.paint((g) => X.forEach((x, i) => stroke(g, [[x - W2, E + SA], [x + W2, E + SA]], s[i], i + 2))); let was = '';
  return { dur: 8.2, out: S.out, draw(t) { const s = on.map((o) => seg(t, ...o)), key = s.join(); if (key !== was) { paint(s); was = key; } S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    S.cloth(80, 60, (i, j) => [mix(-150, 150, i / 80), mix(E, 130, j / 60), T / 2], (i, j) => [mix(-150, 150, i / 80), mix(E, 130, j / 60)], { ...cotton(1280 / MM), t: T, seed: 5, print }); S.render(); S.flush();
    const a = go.map((o) => seg(t, ...o)), x = X[0] + (X[1] - X[0]) * a[0] + (X[2] - X[1]) * a[1], up = 5 * (Math.sin(Math.PI * a[0]) + Math.sin(Math.PI * a[1])), inn = 1 - seg(t, .75, 1.6), bye = seg(t, BYE + .25, BYE + 1.25), off = inn + bye;
    if (t > .7 && bye < 1) G.flat([x + 40 * off, E + 175 * off, T + up + 10 * Math.min(1, off * 3)], [105.6, 78.4], 1.163, -23.95 + 7 * off);
    const ci = 1 - seg(t, 1.25, 2.0), cb = seg(t, BYE, BYE + .95), k = s.reduce((v, q) => v + q, 0) - a[0] - a[1], hop = up * 1.6; if (t > 1.2 && cb < 1) C([x - W2 + 2 * W2 * k + 175 * (ci + cb), E + SA - 40 * (ci + cb), hop + 24 * Math.min(1, 2 * (ci + cb))], T); S.fade(56); } };
};
