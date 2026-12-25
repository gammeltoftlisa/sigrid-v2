// 11. Striped cloth in two layers. The upper one is moved along the edge till the stripes meet, and when the seam is opened they run straight across it.
import { Studio, seg, mix, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { drape } from '../blocks/drape.js';
export default async () => {
  const MM = 238, S = new Studio({ mm: MM, sh: .2, ky: .72, kz: 1, cx: -34, cy: 0, at: [0, 0, 0], reach: 230, soft: 46 }), T = 1.3, E = 15, Y = 66, A = -112, B = -88, GAP = 22, nx = 150, ny = 90, o = { ...cotton(1280 / MM), t: T };
  const print = S.print([-130, -Y, 30, Y], 6, (g) => { for (let y = -Y + 9; y < Y; y += GAP) { g.fillStyle = 'rgba(28,32,38,.34)'; g.fillRect(-130, y, 160, 6.4); g.fillStyle = 'rgba(28,32,38,.5)'; g.fillRect(-130, y + 8.6, 160, 1); } }, 'both');
  return { dur: 8.2, out: S.out, draw(t) { const u = seg(t, .8, 2.9), dy = -GAP * .5 * (1 - u), f = seg(t, 3.7, 6.3), r = mix(13, T * 1.9, seg(t, 5, 6.7)); S.view.cx = mix(-46, -8, seg(t, 3.7, 6.3)); S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    S.cloth(nx, ny, (i, j) => { const x = mix(A, E, i / nx); return [x, mix(-Y, Y, j / ny), T / 2 - .5 * Math.exp(-((x / 1.6) ** 2)) * f]; }, (i, j) => [mix(A, E, i / nx), mix(-Y, Y, j / ny)], { ...o, seed: 5, print });
    S.cloth(nx, ny, (i, j) => { const x = mix(B, E, i / nx), y = mix(-Y, Y, j / ny), p = [x, y + dy, T * (1.55 - .65 * f * ss(0, 2, x))]; return f <= 0 || x > 0 ? p : drape(p, [1, 0], mix(B - 1, 0, f), r, { u: f, v0: -Y, v1: Y, lead: 8, T }); }, (i, j) => [mix(B, E, i / nx), mix(-Y, Y, j / ny)], { ...o, seed: 21, flip: true, print });
    S.render(); S.flush(); S.fade(26); } };
};
