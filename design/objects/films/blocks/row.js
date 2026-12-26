// S1: a straight run at the machine between go and stop, n stitches st mm long, with pre stitches already sewn. fed: softAt for a quick seam. at(t) → what machine.draw() needs, and feed: how far the cloth has gone.
import { cl, ss } from '../engine/engine.js'; import { ND, needleAt, fedAt, pace } from './machine.js';
export const run = (M, { go, stop, n, st = 4.4, pre = 12, h = 0, lap = .1, up = .12, soft = .5, fed = fedAt }) => { const D = stop - go, p = pace((t) => ss(-.05, .3, t) * (1 - soft * ss(D - .6, D, t)), D, n);
  return (t) => { const k = p(cl(t - go, 0, D)), feed = fed(k) * st, done = M.laid(k), y = (i) => ND + feed - i * st; return { k, feed, done, draw: { needle: needleAt(k), last: [0, Math.min(ND + st, y(done))], stitches: [...Array(done + pre)].map((_, i) => [[0, y(i - pre)], [0, y(i - pre + 1)], lap, up + h]) } }; }; };
// how far the needle presses the cloth down at (x, y)
export const dent = (give, x, y) => .5 * give * Math.exp(-(x * x + (y - ND) ** 2) / 1.5);
