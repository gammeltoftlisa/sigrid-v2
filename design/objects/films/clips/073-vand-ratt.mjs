// 73. A bag sewn wrong side out, with an opening in the seam. Its far end is taken hold of inside and drawn out through the opening; all the cloth follows, crumpled as it really is. The corners are pushed out one at a time and it's smoothed flat.
import { Studio, seg, mix } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { turned } from '../blocks/turned.js';
export default async (kind = 'cotton') => {
  const MM = 190, S = new Studio({ mm: MM, sh: .12, ky: .72, kz: .8, cx: 0, cy: 4, at: [0, 0, 0], reach: 170, soft: 30 }), c = { ...cloths[kind](1280 / MM), wrong: .8, fray: 0 }, B = await turned('bag');
  return { dur: 10.2, out: S.out, gray: true, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); S.view.cx = mix(-60, 60, seg(t, 2.2, 6.2)); B.draw(S, t, { low: c, top: c }); S.render(); S.flush(); } };
};
