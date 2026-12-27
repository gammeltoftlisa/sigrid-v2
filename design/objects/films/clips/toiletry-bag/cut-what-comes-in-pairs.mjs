// Toiletry bag, step 2 (Tilda's measurements). The outer fabric is folded in half, right sides together. One outer piece is measured and drawn in the corner, against the fabric's own edges, and cut through both layers; the two open like a book, their print the same way up. Then the tab fabric in the same way.
import { cutout } from '../../blocks/cutout.js'; import { scenes } from '../../blocks/scenes.js'; import { TONE } from '../../blocks/tabs.js'; import { BAG, TAB, sprig } from '../../blocks/toiletry-bag.js';
export default async (size = 'M') => { const { w, h } = BAG[size], Q = w / 318;
  const outer = await cutout({ w, h, CW: 390 * Q, CH: 285 * Q, pair: true, print: (g, x, y) => sprig(g, x, y), mm: 900 * Q, mm2: 520 * Q, mm3: 800 * Q, scale: 1.75 * Q });
  const tab = await cutout({ w: TAB[0], h: TAB[1], CW: 108, CH: 108, pair: true, tone: TONE, seed: 33, mm: 270, mm2: 176, mm3: 200, scale: .8, pace: .72 });
  console.log('>', JSON.stringify(outer.marks), JSON.stringify(tab.marks)); const A = outer.dur - .5, all = scenes([[outer.draw], [(t) => tab.draw(Math.max(0, t - A - .1)), A, A + .5]]);
  return { dur: A + .1 + tab.dur + .6, out: all.out, draw: all.draw }; };
