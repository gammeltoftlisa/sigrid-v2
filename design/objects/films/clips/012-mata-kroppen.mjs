// 12. Bust, waist and hip. The tape comes round from behind, level, and meets in front; then down to the next. Last the form is turned once round: the tape is level behind too.
import { Studio, seg, mix } from '../engine/engine.js'; import { form, HIP, WAIST, BUST } from '../blocks/form.js';
export default async () => {
  const S = new Studio({ mm: 535, sh: 0, ky: .2, kz: .98, cx: 0, cy: -3, at: [0, 0, 0], reach: 330, soft: 40, light: [-.62, -.72, .62] }), F = form(S);
  const close = [[1.2, 2.1], [3.35, 4.1], [5.35, 6.15]], open = [[2.6, 3.0], [4.6, 5.0]];
  return { dur: 10, out: S.out, draw(t) { const h = BUST + 520 * (1 - seg(t, .55, 1.25)) - (BUST - WAIST) * seg(t, 2.8, 3.4) - (WAIST - HIP) * seg(t, 4.8, 5.4), on = seg(t, ...close[0]) - .62 * seg(t, ...open[0]) + .62 * seg(t, ...close[1]) - .62 * seg(t, ...open[1]) + .62 * seg(t, ...close[2]), q = 2 * Math.PI * seg(t, 6.55, 8.8);
    S.begin(); S.ctx.clearRect(0, 0, 1280, 960); F.draw(q); if (t > .5) F.tape(h, on, q); S.render({ table: 0 }); S.flush(); S.fade(34); } };
};
