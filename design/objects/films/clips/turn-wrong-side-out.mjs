// 157. The way back from clip 73: a bag that is right side out. Its far end is taken hold of through the opening and all the cloth follows, until the seams and their allowances are on the outside.
import { Studio, seg, mix } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { turned } from '../blocks/turned.js';
export default async (kind = 'cotton') => {
  const MM = 190, S = new Studio({ mm: MM, sh: .12, ky: .72, kz: .8, cx: 0, cy: 4, at: [0, 0, 0], reach: 170, soft: 30 }), c = { ...cloths[kind](1280 / MM), wrong: .8, fray: 0 }, B = await turned('bag');
  return { dur: 11, out: S.out, gray: true, draw(t) { const back = Math.max(0, 9.5 - Math.max(0, t - .5)); S.begin(); S.ctx.clearRect(0, 0, 1280, 960); S.view.cx = mix(-60, 60, seg(back, 2.2, 6.2)); B.draw(S, back, { low: c, top: c }); S.render(); S.flush(); } };
};
