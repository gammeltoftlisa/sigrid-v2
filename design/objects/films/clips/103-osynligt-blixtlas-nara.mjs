// The close-up only: shown in the bubble of the clip with the same number, which reads how far it has come from it, so that both keep the same time.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, needleAt, softAt, pace } from '../blocks/machine.js'; import { footAt } from '../blocks/bubble.js'; import { half } from '../blocks/coil.js'; import { run, dent } from '../blocks/row.js';
// the coil runs up into the groove of the foot, and the needle goes down right beside it
export default async (kind = 'cotton', { LEN, W, UP, REST, n = 29 }) => {
  const Z = 1.0, M = await machine({ zoom: Z, up: 8, left: 0, plate: false, foot: 'concealed' }), om = { ...cloths[kind](1280 * Z / 50), t: .7 }, st = (LEN - 1) / n, GO = 1.2, STOP = GO + n / 4.4, at = run(M, { go: GO, stop: STOP, n, st, pre: 0, fed: softAt });
  const draw = (t) => { const s = at(t), far = ND + s.feed + .5, y0 = Math.max(-75, far - LEN), y1 = Math.min(75, far); M.draw({ ...s.draw, lift: footAt(t, GO, STOP), fade: 54, cloth: (give) => { M.S.cloth(100, 110, (i, j) => [mix(-70, W, i / 100), mix(y0, y1, j / 110), -1.35], (i, j) => [mix(-70, W, i / 100), mix(y0, y1, j / 110) - s.feed], { ...om, seed: 5 }); half(M.S, om, { x0: -.75, w: W - .4, h: -.62, y0, y1, off: s.feed, phi: (v) => mix(REST, UP, ss(-30, -12, v)), give: (x, y) => dent(give, x, y) }); } }); return M.S.out; };
  return { dur: STOP + .6, GO, STOP, n, st, out: M.S.out, draw, sewn: (t) => at(t).feed };
};
