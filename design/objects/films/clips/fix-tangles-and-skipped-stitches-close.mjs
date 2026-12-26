// The close-up only: shown in the bubble of the clip with the same number, which reads how far it has come from it, so that both keep the same time.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, EDGE, needleAt, softAt, pace } from '../blocks/machine.js'; import { footAt } from '../blocks/bubble.js'; import { run, dent } from '../blocks/row.js';
// a new seam on a clean piece, from its first stitch to its last. IN: from the cloth's end to the first hole
export default async (kind = 'cotton', { LEN, IN, n, st }) => {
  const Z = .8, M = await machine({ zoom: Z, up: 8, left: 6, plate: false }), o = { ...cloths[kind](1280 * Z / 50), t: .45 }, GO = 1.2, STOP = GO + n / 4.3, at = run(M, { go: GO, stop: STOP, n, st, pre: 0, fed: softAt });
  const draw = (t) => { const q = at(t), far = ND + q.feed + IN, lay = (h, d, seed, flip, give) => M.S.cloth(120, 70, (j, i) => { const x = mix(EDGE + d, -65, i / 70), y = mix(Math.max(-85, far - LEN), Math.min(85, far), j / 120); return [x, y, h - dent(give, x, y)]; }, (j, i) => [mix(Math.max(-85, far - LEN), Math.min(85, far), j / 120) - q.feed, mix(EDGE + d, -65, i / 70)], { ...o, seed, flip }); M.draw({ ...q.draw, lift: footAt(t, GO, STOP), fade: 54, cloth: (give) => { lay(-.675, .45, 5, false, 0); lay(-.225, 0, 21, true, give); } }); return M.S.out; };
  return { dur: STOP + .6, STOP, n, st, out: M.S.out, draw, sewn: (t) => at(t).feed };
};
