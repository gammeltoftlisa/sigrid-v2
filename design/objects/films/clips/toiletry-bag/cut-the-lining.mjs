// Toiletry bag, step 3 (Tilda's measurements). The lining, a little larger than the joined outer piece. It lies in a corner of its fabric, so two sides are drawn and cut. Its long side lies along the table, so that all of it is seen; it is left standing on its short side, as step 7 takes it.
import { cutout } from '../../blocks/cutout.js'; import { BAG } from '../../blocks/toiletry-bag.js';
export default async (size = 'M') => { const { lw, lh } = BAG[size], Q = lw / 330, cut = await cutout({ kind: 'lining', seed: 9, w: lh, h: lw, CW: 505 * Q, CH: 395 * Q, mm: 690 * Q, mm2: 660 * Q, mm3: 640 * Q, scale: 2.1 * Q, pace: .8, strokes: .62, start: 1.3, stay: true });
  console.log('>', JSON.stringify(cut.marks)); return { dur: cut.dur + .8, out: cut.out, draw: cut.draw }; };
