// 2. The cloth lies right side up. A corner is folded over and shows the wrong side next to the right one.
import { Studio, seg, mix } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { drape } from '../blocks/drape.js';
export default async (kind = 'cotton') => {
  const MM = 250, S = new Studio({ mm: MM, sh: .2, ky: .72, kz: 1, cx: 0, cy: 4, at: [0, 0, 0], reach: 220, soft: 44 }), c = cloths[kind](1280 / MM), X = 96, Y = 84, nx = 130, ny = 120, n = [.72, -.69], f0 = -(X * n[0] - Y * n[1]);
  return { dur: 6, out: S.out, draw(t) { const k = seg(t, .8, 3.5); S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    const fold = (p) => k <= 0 ? p : drape(p, [-n[0], -n[1]], f0 + 78 * k, mix(15, 4, seg(t, 2.2, 4)), { u: k, v0: -110, v1: 110, one: true, lead: 14, T: c.t });
    S.cloth(nx, ny, (i, j) => fold([mix(-X, X, i / nx), mix(-Y, Y, j / ny), c.t / 2]), (i, j) => [mix(-X, X, i / nx), mix(-Y, Y, j / ny)], { ...c, seed: 5 });
    S.render(); S.flush(); S.fade(26); } };
};
