// The close-up only: shown in the bubble of the clip with the same number, which reads how far it has come from it, so that both keep the same time.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, EDGE, needleAt, softAt, pace } from '../blocks/machine.js'; import { footAt } from '../blocks/bubble.js'; import { stroke } from '../blocks/chalk.js'; import { run, dent } from '../blocks/row.js';
// the new seam goes along the chalk line, OLD mm beside the old one. EDGE of the cloth E mm away
export default async (kind = 'cotton', { LEN, n, OLD, E }) => {
  const Z = .74, M = await machine({ zoom: Z, up: 8, left: 6, plate: false }), S = M.S, T = .7, o = { ...cloths[kind](1280 * Z / 50), t: T }, st = (LEN - 1) / n, GO = 1.2, STOP = GO + n / 4.4, at = run(M, { go: GO, stop: STOP, n, st, pre: 0, fed: softAt }), pr = S.print([-3, -LEN - 2, 3, 3], 24, (g) => stroke(g, [[0, .5], [0, .5 - LEN]], 1, 3, .8), 'both');
  const draw = (t) => { const s = at(t), far = ND + s.feed + .5, y0 = Math.max(-100, far - LEN), y1 = Math.min(110, far), nx = 100, ny = 110, X = (j, d) => mix(E + d, -80, j / nx), Y = (j) => mix(y0, y1, j / ny), y = (i) => ND + s.feed - i * st;
    M.draw({ ...s.draw, lift: footAt(t, GO, STOP), fade: 54, cloth: (give) => { S.cloth(ny, nx, (j, q) => [X(q, .7), Y(j), -1.5 * T], (j, q) => [Y(j), X(q, .7)], { ...o, seed: 5 }); S.cloth(nx, ny, (q, j) => { const x = X(nx - q, 0), v = Y(j); return [x, v, -T / 2 - dent(give, x, v)]; }, (q, j) => [X(nx - q, 0), Y(j) - ND - s.feed], { ...o, seed: 21, flip: true, print: pr }); },
      stitches: [...s.draw.stitches, ...[...Array(n)].map((_, i) => [[OLD, y(i)], [OLD, y(i + 1)], .1, .12])].filter(([a]) => Math.abs(a[1]) < 95) }); return S.out; };
  return { dur: STOP + .6, STOP, n, st, out: S.out, draw, sewn: (t) => at(t).feed };
};
