// The close-up only: shown in the bubble of the clip with the same number, which reads how far it has come from it, so that both keep the same time.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, needleAt, softAt, pace } from '../blocks/machine.js'; import { footAt } from '../blocks/bubble.js'; import { run, dent } from '../blocks/row.js';
// the zip foot with the needle at its right side, close to the cord. both: the piping between the two pieces
export default async (kind = 'cotton', { T, RC, SEAM, LEN, strip, piece, both = false, n = 18 }) => {
  const Z = .95, M = await machine({ zoom: Z, up: 9, left: 0, plate: false, foot: 'zip' }), om = { ...cloths[kind](1280 * Z / 50) }, st = (LEN - 1) / n, GO = 1.2, STOP = GO + n / 4.3, at = run(M, { go: GO, stop: STOP, n, st, pre: 0, fed: softAt }), G = strip(1), U = piece(0, true), D = piece(0, false), base = -(both ? 3.5 : 1.5) * T;
  const draw = (t) => { const s = at(t), far = ND + s.feed + .5, y0 = Math.max(-75, far - LEN), y1 = Math.min(75, far), Y = (j) => mix(y0, y1, j / 60);
    M.draw({ ...s.draw, lift: footAt(t, GO, STOP), fade: 54, cloth: (give) => { const put = (P, seed, flip, z, press) => M.S.cloth(P.length - 1, 60, (i, j) => { const x = P[i][0] - SEAM, y = Y(j); return [x, y, P[i][1] + z - (press && P[i][1] > (both ? -1 : .5) ? dent(give, x, y) : 0)]; }, (i, j) => [P[i][2], Y(j) - s.feed], { ...om, t: T, seed, flip });
      if (both) put(D, 21, false, base); const z = base + (both ? T : 0); put(G, 5, true, z, !both); M.S.thread([...Array(60)].map((_, i) => [-SEAM, mix(y0, y1, i / 59), z + T / 2 + RC]), RC * .97, { grey: 1.9, twist: .12 }); if (both) put(U, 33, true, z + 2 * T, true); } }); return M.S.out; };
  return { dur: STOP + .6, GO, STOP, n, st, out: M.S.out, draw, sewn: (t) => at(t).feed };
};
