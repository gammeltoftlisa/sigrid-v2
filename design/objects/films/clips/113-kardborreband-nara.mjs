// The close-up only: shown in the bubble of the clip with the same number, which reads how far it has come from it, so that both keep the same time.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, needleAt, softAt, pace } from '../blocks/machine.js'; import { footAt } from '../blocks/bubble.js'; import { box } from '../blocks/box.js'; import { velcro } from '../blocks/velcro.js'; import { dent } from '../blocks/row.js';
// the soft half is sewn round; at every corner the work is turned. AREA: the cloth it lies on, [x0, x1, y0, y1] from its middle
export default async (kind = 'cotton', { H, RIM, N, st, AREA: [x0, x1, y0, y1] }) => {
  const Z = .92, M = await machine({ zoom: Z, up: 8, left: -4, plate: false }), om = { ...cloths[kind](1280 * Z / 50), t: .8 }, Q = box(M, { GO: 1.2, N, st }), V = velcro(H, RIM), pr = V.face(M.S, false), mid = -Q.L / 2;
  const draw = (t) => { const { w, draw: d } = Q.at(t); M.draw({ ...d, fade: 54, cloth: (give) => { M.S.cloth(80, 80, (i, j) => { const [x, y] = w([mid + mix(x0, x1, i / 80), mid + mix(y0, y1, j / 80)]); return [x, y, -1.75]; }, (i, j) => [mix(x0, x1, i / 80), mix(y0, y1, j / 80)], { ...om, seed: 21 }); V.patch(M.S, om, (a, b, hh) => { const [x, y] = w([mid + a, mid + b]); return [x, y, -.75 + hh * .8 - dent(give, x, y)]; }, false, pr, 12); } }); return M.S.out; };
  return { dur: Q.STOP + .6, STOP: Q.STOP, out: M.S.out, draw, sewn: Q.sewn };
};
