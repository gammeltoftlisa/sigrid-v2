// Toiletry bag, step 25 (Tilda's measurements). One long strip of binding fabric, drawn on the wrong side in the corner of the fabric, so two sides are cut. It is left wrong side up, as step 17 takes it.
import { cutout } from '../../blocks/cutout.js'; import { BIND } from '../../blocks/tabs.js'; import { BAG } from '../../blocks/toiletry-bag.js';
export default async (size = 'M') => { const { bind } = BAG[size], Q = bind / 635, cut = await cutout({ w: bind, h: 57, CW: bind + 62 * Q, CH: 170 * Q, seed: 33, tone: BIND, wrong: .74, mm: 800 * Q, mm2: 780 * Q, mm3: 730 * Q, scale: 2 * Q, pace: .7, strokes: .62, start: 1.1 });
  console.log('>', JSON.stringify(cut.marks)); return { dur: cut.dur + .8, out: cut.out, draw: cut.draw }; };
