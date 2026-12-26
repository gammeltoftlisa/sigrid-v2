// The close-up only: shown in the bubble of the clip with the same number, which reads how far it has come from it, so that both keep the same time.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, needleAt, softAt, pace } from '../blocks/machine.js'; import { footAt } from '../blocks/bubble.js'; import { elastic } from '../blocks/elastic.js'; import { pin } from '../blocks/pin.js'; import { sideAt, leg } from '../blocks/zigzag.js'; import { dent } from '../blocks/row.js';
// stretched, both lie flat; the zigzag runs along the middle of the elastic. PINS: how far along they sit
export default async (kind = 'cotton', { LEN, B, PINS, SW = 2.1, n = 38 }) => {
  const Z = .74, M = await machine({ zoom: Z, up: 8, left: 2, plate: false }), om = { ...cloths[kind](1280 * Z / 50), t: .75 }, st = (LEN - 1) / n, GO = 1.2, STOP = GO + n / 4.6, D = STOP - GO, sd = (k) => (k % 2 ? SW : -SW), p = pace((t) => ss(-.05, .4, t) * (1 - .5 * ss(D - .5, D, t)), D, n), fed = (t) => softAt(p(cl(t - GO, 0, D))) * st;
  // a pin is drawn out just before the foot reaches it, the first before the seam starts
  const gone = (s, t) => s < 30 ? seg(t, .3, 1.0) : seg(fed(t), s - 38, s - 17);
  const draw = (t) => { const k = p(cl(t - GO, 0, D)), feed = fed(t), done = M.laid(k), y0 = ND + feed + .5, Y = (j) => mix(Math.max(-110, y0 - LEN), Math.min(110, y0), j / 90), swing = sideAt(k, sd), hole = (i) => [sd(i), y0 - .5 - i * st], X1 = B / 2 + 1.2, Q = M.S;
    M.draw({ needle: needleAt(k), swing, lift: footAt(t, GO, STOP), fade: 54, cloth: (give) => { Q.cloth(60, 90, (i, j) => [mix(-85, X1, i / 60), Y(j), -1.6], (i, j) => [mix(-85, X1, i / 60), Y(j) - feed], { ...om, seed: 5, flip: true }); elastic(Q, om, (s, v) => { const x = (v - .5) * B; return [x, s, -.62 - dent(give, x - swing, s)]; }, { from: Math.max(-110, y0 - LEN - 3), to: Math.min(110, y0 + 3), b: B, ribs: 7, rib: .15, t: 1.05, step: .9, flip: true }); },
      stitches: [...Array(done)].map((_, i) => leg(hole(i), hole(i + 1), null, .12)).filter((q) => Math.abs(q.pts[0][1]) < 90), last: hole(done) });
    const x = Q.ctx, K = 1280 / Q.view.mm; for (const s of PINS) { const u = gone(s, t), y = y0 - s; if (u >= 1 || Math.abs(y) > 90) continue; const O = Q.at(.6, y, .3), E = Q.at(1.6, y, .3), dx = E[0] - O[0], dy = E[1] - O[1], l = Math.hypot(dx, dy) / K * .8; x.save(); x.translate(...O); x.rotate(Math.atan2(dy, dx)); pin(x, (a, b) => [a * K * l, -b * K * .8], K * .8, { at: -13 + 95 * u, y: 0, into: 4, up: -4 }); x.restore(); }
    return Q.out; };
  return { dur: STOP + .6, GO, STOP, n, st, sd, out: M.S.out, draw, gone, sewn: fed };
};
