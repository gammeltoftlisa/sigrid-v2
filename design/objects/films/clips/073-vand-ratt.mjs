// 73. A bag sewn wrong side out, with an opening in the seam. Its far end is drawn out through the opening in soft tugs, the cloth gathers where it passes; then the corners are pushed out one at a time and it's smoothed flat.
import { Studio } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { bag } from '../blocks/bag.js';
export default async (kind = 'cotton') => {
  const MM = 200, S = new Studio({ mm: MM, sh: .3, ky: .58, kz: .95, cx: 0, cy: 6, at: [0, 0, 0], reach: 170, soft: 34 }), c = { ...cloths[kind](1280 / MM), wrong: .86 }, turn = bag(S, { low: c, top: c });
  return { dur: 10, out: S.out, gray: true, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); turn(t * 1.04); S.render(); S.flush(); } };
};
