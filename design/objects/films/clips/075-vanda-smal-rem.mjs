// 75. A narrow tube, wrong side out. A safety pin is fastened in its end and pushed in, head first. It is worked through the inside, bit by bit, comes out at the other end and draws the tube through itself, right side out. Then it's smoothed flat.
// Sources: mellysews.com, allfreecrafts.com (the head turned into the opening), sewingtrip.com. The turning is the same as in 73, 89 and 90: worked out by sim/turn.mjs.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { turned } from '../blocks/turned.js'; import { safety } from '../blocks/safety.js';
export default async (kind = 'cotton') => {
  const MM = 164, S = new Studio({ mm: MM, sh: .12, ky: .76, kz: .85, cx: 0, cy: 4, at: [0, 0, 0], reach: 150, soft: 34 }), c = { ...cloths[kind](1280 / MM), wrong: .8, fray: 0 }, B = await turned('strap'), P = safety(S), IN = .5, K = .8;
  return { dur: 10.6, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const s = Math.max(0, t - IN), [gx, z] = B.hand(s), away = 34 * (1 - ss(0, .95, s)); S.view.cx = mix(-62, 52, seg(t, 1.4, 6.6)); B.draw(S, s, { low: c, top: c });
    // held by its needle's wire, which goes down through the end and up again
    const sunk = (X) => ss(-3, -1, X - gx) * ss(7, 4, X - gx);
    P.put((u, v, h) => [gx - 5 - away + u, v + 1.6, z + h], { K, dip: (u) => -1.6 * sunk(gx - 5 - away + u) }); S.render(); S.flush(); S.fade(40); } };
};
