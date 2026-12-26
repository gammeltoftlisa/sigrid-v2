// The bubble round a piece of sewing on the table. M is the close-up { STOP, dur, out, draw(t) }; it opens at A0, shows M in its own time and closes when M has stopped.
import { seg, cl } from '../engine/engine.js'; import { lens } from './lens.js';
export const after = (M, A0) => A0 + M.STOP + .9;
// call it last, when the big picture is drawn. spot: the place it enlarges, in the picture's millimetres
export const bubble = (S, M, t, A0, spot) => { const m = t - A0, k = seg(m, .1, .6) * (1 - seg(m, M.STOP + .35, M.STOP + .85)); if (k <= 0) return; M.draw(cl(m, 0, M.dur)); lens(S.ctx, [[M.out]], { spot: S.at(...spot), k }); };
// the foot: down before the first stitch, up after the last
export const footAt = (t, GO, STOP) => 5 * (1 - seg(t, GO - .7, GO - .15) + seg(t, STOP + .1, STOP + .5));
