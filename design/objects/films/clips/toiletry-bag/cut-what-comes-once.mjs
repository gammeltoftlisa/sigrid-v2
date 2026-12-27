// Toiletry bag, step 3 (Tilda's measurements). The lining, then the wadding, the same size, a little larger than the joined outer piece; last one long strip of binding fabric. Each lies in a corner of its fabric, so two sides are drawn and cut.
import { cutout } from '../../blocks/cutout.js'; import { scenes } from '../../blocks/scenes.js'; import { BIND } from '../../blocks/tabs.js'; import { BAG } from '../../blocks/toiletry-bag.js';
export default async (size = 'M') => { const { lw, lh, bind } = BAG[size], Q = lw / 330;
  // the long side lies along the table, so that the whole piece is seen
  const big = { w: lh, h: lw, CW: 505 * Q, CH: 395 * Q, mm: 690 * Q, mm2: 660 * Q, mm3: 620 * Q, scale: 2.1 * Q };
  const parts = [await cutout({ ...big, kind: 'lining', seed: 9, pace: .66, strokes: .62, start: 1.3 }), await cutout({ ...big, kind: 'wadding', seed: 5, pace: .46, strokes: .72, start: .2 }), await cutout({ w: bind, h: 57, CW: bind + 62 * Q, CH: 170 * Q, seed: 33, tone: BIND, flip: false, mm: 800 * Q, mm2: 780 * Q, mm3: 740 * Q, scale: 2 * Q, pace: .48, strokes: .7, start: .2 })];
  const list = []; let t0 = 0; for (const p of parts) { const at = t0; list.push(at ? [(t) => p.draw(Math.max(0, t - at - .1)), at, at + .5] : [p.draw]); t0 += p.dur - .85; console.log('>', p.dur.toFixed(1), JSON.stringify(p.marks)); }
  const all = scenes(list); return { dur: t0 + 1.2, out: all.out, draw: all.draw }; };
