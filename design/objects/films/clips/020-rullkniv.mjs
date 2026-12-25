// 20. The ruler lies on the piece. The blade rolls close along its edge, away from us, and the strip it has cut off slides aside.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { ruler } from '../blocks/ruler.js'; import { picture } from '../blocks/picture.js';
export default async () => {
  const MM = 220, S = new Studio({ mm: MM, sh: -.42, ky: .62, kz: 1, cx: 0, cy: 2, at: [0, 0, 0], reach: 200, soft: 40 }), R = ruler(S, { len: 170, wide: 30, flip: true }), K = await picture(S, 'rotary'), T = 1.4, Y = 62, A = -78, B = 46, ny = 200, o = { ...cotton(1280 / MM), t: T }, G = [2.3, 5.1];
  return { dur: 7.6, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const u = cl((t - G[0]) / (G[1] - G[0])), roll = mix(-Y - 4, Y + 10, u * .5 + .5 * ss(0, 1, u)), off = seg(t, 5.2, 6.3), inn = 1 - seg(t, .75, 1.55), ki = 1 - seg(t, 1.45, 2.25), ko = seg(t, 5.1, 6.1), lay = 26 * off;
    S.cloth(60, ny, (i, j) => [mix(A, 0, i / 60), mix(-Y, Y, j / ny), T / 2], (i, j) => [mix(A, 0, i / 60), mix(-Y, Y, j / ny)], { ...o, seed: 5 });
    S.cloth(40, ny, (i, j) => { const x = mix(0, B, i / 40), y = mix(-Y, Y, j / ny), b = roll - y; return [x - .04 + (b > 0 ? 1.5 * ss(0, 70, b) + .25 * ss(0, 2, b) : 0) + lay, y - .1 * lay, T / 2]; }, (i, j) => [mix(0, B, i / 40), mix(-Y, Y, j / ny)], { ...o, seed: 5 });
    S.render(); S.flush(); const ro = seg(t, 5.6, 6.6); if (t > .7 && ro < 1) R.put([-.5 - 175 * (inn + ro), -82], 90, T + 8 * Math.min(1, 4 * (inn + ro)));
    if (t > 1.4 && ko < 1) K.stand([.4 + 190 * (ki + ko), roll, T - .6 + 26 * Math.min(1, 2 * (ki + ko))], [35.4, 101], .62, -6); S.fade(46); } };
};
