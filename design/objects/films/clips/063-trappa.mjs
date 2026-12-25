// 63. Three layers in a seam. The top allowance is cut narrow, the next a little wider, the bottom one is left. Seen close from the edge they end like a staircase.
import { Studio, seg, mix } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { trim } from '../blocks/trim.js';
export default async (kind = 'cotton') => {
  const MM = 118, S = new Studio({ mm: MM, sh: .1, ky: .72, kz: 1, cx: 0, cy: 6, at: [0, 0, 0], reach: 120, soft: 30 }), dur = 10, C = await trim(S, cloths[kind](1280 / MM), { dur, T: .95, layers: [{ y0: -15 }, { y0: -15 }, { y0: -15 }], cuts: [{ on: [2], yc: -5, T0: 1.25, strokes: [.6, .55, .55], back: .27, lead: .8 }, { on: [1], yc: -10, T0: 4.75, strokes: [.6, .55, .55], back: .27, lead: .5 }] });
  return { dur, out: S.out, draw(t) { const z = seg(t, 7.75, 8.75); Object.assign(S.view, { mm: mix(MM, 52, z), ky: mix(.72, .5, z), sh: mix(.1, .3, z), cx: mix(0, 26, z), cy: mix(6, -1.5, z) }); S.begin(); S.ctx.clearRect(0, 0, 1280, 960); C.draw(t); S.render({ table: .24 }); S.flush(); S.fade(40); } };
};
