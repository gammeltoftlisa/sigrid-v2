// 78. Two cloths just alike. On the left the iron is pushed to and fro, and the cloth is drawn askew with it. On the right it is set down and lifted: the cloth stays straight.
import { Studio, seg, mix, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { tool } from '../blocks/tool.js'; import { crumple } from '../blocks/crumple.js';
export default async (kind = 'cotton') => {
  const MM = 318, S = new Studio({ mm: MM, sh: 0, ky: .78, kz: 1, cx: 0, cy: 6, at: [0, 0, 0], reach: 280, soft: 44 }), c = cloths[kind](1280 / MM), iron = await tool(S, 'iron'), X = 62, Y = 88, C = 76, nx = 90, ny = 90, SC = .8, YI = -8;
  // fine woven stripes, so that it shows where the threads go
  const stripes = S.print([-X, -Y, X, Y], 8, (g) => { g.globalAlpha = .2; for (let x = -X + 11.5; x < X; x += 11.2) g.fillRect(x - 1.3, -Y, 2.6, 2 * Y); });
  // left: down, to the right, back, to the right again, up
  const L = { in: [.75, 1.45], go: [[1.6, 2.5, -20, 22], [2.6, 3.3, 22, -8], [3.4, 4.1, -8, 24]], out: [4.2, 4.9] }, ix = (t) => { let x = -20; for (const [a, b, p, q] of L.go) if (t > a) x = mix(p, q, seg(t, a, b)); return x; };
  const drag = (t) => 13 * seg(t, 1.62, 2.55) - 3 * seg(t, 2.65, 3.3) + 7 * seg(t, 3.45, 4.12);
  const R = { a: [4.9, 5.55], b: [6.1, 6.6], out: [7.15, 7.85] };
  return { dur: 9.4, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    const d = drag(t), wet = seg(t, 1.45, 1.7), run = seg(t, 1.6, 4.1);
    S.cloth(nx, ny, (i, j) => { const x = mix(-X, X, i / nx), y = mix(-Y, Y, j / ny), k = Math.exp(-(((y - YI) / 38) ** 2)), px = x + d * k * (.72 + .28 * ss(-X, 10, x)), py = y + d * .1 * Math.sin((x + 10) / 46) * k;
      // the cloth is smooth where the iron has been, and is pushed up in front of it in soft folds
      const near = Math.exp(-(((y - YI) / 34) ** 2)), smooth = Math.max(wet * near * (1 - ss(-6, 16, Math.abs(x + 20) - 34)), run * near), fold = .24 * d * near * (.5 + .5 * Math.cos((px - 40 - d * .3) / 11 * 2.6 + (y - YI) / 30)) * ss(26, 40, px) * ss(X + d + 1, X - 6, px);
      return [px - C, py, c.t / 2 + .55 * crumple(x, y) * (1 - smooth) + fold]; }, (i, j) => [mix(-X, X, i / nx), mix(-Y, Y, j / ny)], { ...c, seed: 5, print: stripes });
    const f = (x, y) => { const e = Math.exp(-(((y - YI) / 60) ** 4)); return Math.max(seg(t, R.a[1] - .06, R.a[1] + .3) * (1 - ss(26, 46, Math.abs(x + 18))), seg(t, R.b[1] - .06, R.b[1] + .3) * ss(-30, 2, x)) * e; };
    S.cloth(nx, ny, (i, j) => { const x = mix(-X, X, i / nx), y = mix(-Y, Y, j / ny); return [x + C, y, c.t / 2 + .55 * crumple(x, y) * (1 - f(x, y))]; }, (i, j) => [mix(-X, X, i / nx), mix(-Y, Y, j / ny)], { ...c, seed: 5, print: stripes });
    const put = (x, h) => iron.put(YI - 22, x, h + c.t, [80, 98.5], SC);
    if (t > L.in[0] - .1 && t < L.out[1]) { const a = 1 - seg(t, ...L.in), b = seg(t, ...L.out); put(-C + ix(t) - 200 * a - 200 * b, 70 * a + 60 * b); }
    if (t > R.a[0] - .1 && t < R.out[1]) { const a = 1 - seg(t, ...R.a), b = seg(t, ...R.out), u = seg(t, ...R.b); put(C - 18 + 34 * u + 200 * a + 200 * b, 70 * a + 60 * b + 20 * Math.sin(Math.PI * u)); }
    S.render(); S.flush(); S.fade(20); } };
};
