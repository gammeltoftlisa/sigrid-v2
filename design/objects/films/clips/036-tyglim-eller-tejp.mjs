// 36. A thin string of glue is laid between the line and the edge, and the other layer is laid on it. Then the same thing with double-sided tape.
import { Studio, seg, mix, ss } from '../engine/engine.js'; import { cloths, paper } from '../engine/cloths.js'; import { tool } from '../blocks/tool.js'; import { roll } from '../blocks/turn.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => {
  const MM = 190, S = new Studio({ mm: MM, sh: .16, ky: .66, kz: 1, cx: 0, cy: 4, at: [0, 0, 0], reach: 190, soft: 40 }), c = cloths[kind](1280 / MM), X = 74, Y0 = -34, Y1 = 60, SEAM = Y0 + 22, G = Y0 + 9, tube = await tool(S, 'glue'), nx = 110, ny = 60, A = -64, B = 64;
  const low = () => S.cloth(nx, ny, (i, j) => [mix(-X, X, i / nx), mix(Y0, Y1, j / ny), c.t / 2], (i, j) => [mix(-X, X, i / nx), mix(Y0, Y1, j / ny)], { ...c, seed: 5, line: [SEAM, .5, -1e3, 1] });
  // the other layer comes in from behind, and its near edge is laid down last
  const top = (t, a, on) => { const u = seg(t, a, a + 1.35); if (u <= 0) return; const down = seg(t, a + 1.25, a + 1.6); S.cloth(nx, ny, (i, j) => { const x = mix(-X, X, i / nx), y = mix(Y0, Y1, j / ny), k = 1 - ss(0, 50, y - Y0), away = 1 - ss(0, .78, u); return [x, y + 190 * away * away, c.t * 1.5 + .1 + 26 * Math.sin(Math.PI * Math.min(1, u * 1.02)) * (.35 + .65 * k) + on * (1 - .72 * down) * Math.exp(-(((y - G) / 9) ** 2))]; }, (i, j) => [mix(-X, X, i / nx), mix(Y0, Y1, j / ny) + 130], { ...c, seed: 21, flip: true, line: [SEAM + 130, .5, -1e3, -1] }); };
  const begin = () => { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); }, end = () => { S.render(); S.flush(); S.fade(26); return S.out; };
  const glue = (t) => { begin(); low(); const u = seg(t, 1.3, 2.7), inn = 1 - seg(t, .65, 1.25), bye = seg(t, 2.75, 3.35), px = mix(A, B, u);
    if (u > .002) { const n = 100, m = 8; S.cloth(n, m, (i, j) => { const x = mix(A, px, i / n), v = j / m * 2 - 1, e = Math.min(1, (x - A) / 1.6 + .02, (px - x) / 1.2 + .25), w = (1.5 + .14 * Math.sin(x * .7) + .08 * Math.sin(x * 1.9 + 1)) * Math.sqrt(e); return [x, G + v * w + .25 * Math.sin(x * .16), c.t + .1 + 1.5 * Math.sqrt(e) * Math.sqrt(Math.max(0, 1 - v * v))]; }, (i, j) => [i, j], { ...paper, t: .2 }); }
    top(t, 2.95, 1); if (inn < 1 && bye < 1) tube.put(G - .4, px + 150 * inn + 150 * bye, c.t + 1.4 + 60 * inn + 60 * bye, [14.4, 36.3], .62, 62); return end(); };
  const tape = (t) => { begin(); low(); const u = seg(t, 4.95, 6.0), n = 120, W = 3; const len = B - A, r = mix(9, 5, u), f = mix(A - 2, B + Math.PI * 9 + 4, u);
    // it is laid down from the left: what is still in the air bends up and to the right
    if (t > 4.9) S.cloth(n, 4, (i, j) => { const s = i / n * len, d = A + s - f, q = Math.min(Math.max(0, d) / 26, 1.15), R = 26; if (d <= 0) return [A + s, G + mix(-W, W, j / 4), c.t + .2]; const th = d / R, k = Math.min(th, 1.15), rest = Math.max(0, d - 1.15 * R); return [f + R * Math.sin(k) + rest * Math.cos(1.15), G + mix(-W, W, j / 4), c.t + .2 + R * (1 - Math.cos(k)) + rest * Math.sin(1.15)]; }, (i, j) => [i, j], { ...paper, t: .25 });
    top(t, 6.15, .7); return end(); };
  const all = scenes([[glue], [tape, 4.7, 5.15]]); return { dur: 9, out: all.out, draw: all.draw };
};
