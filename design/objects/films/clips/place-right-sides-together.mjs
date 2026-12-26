// 32. Two pieces, right side up. One is lifted at its edge, turned over and laid on the other: the right sides meet, the wrong side shows.
import { Studio, seg, mix, hand, ss, cl } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js';
// In another material: node render.mjs place-right-sides-together:lining …  Wadding and interfacing have no right side; they are laid on the cotton's
// wrong side, the interfacing with its glue down.
// back: true starts with the wrong side up instead, for clip 33
export default async (kind = 'cotton', back = false) => {
  const on = kind === 'wadding' || kind === 'interfacing', PXMM = 1280 / 450, over = cloths[kind](PXMM), under = on ? cloths.cotton(PXMM) : over;
  const S = new Studio({ mm: 450, sh: .22, ky: .8, kz: .62, cx: 0, cy: 14, at: [0, 0, 0], reach: 330, soft: 48 });
  const WD = 172, HT = 226, G = 14, SL = 34, nx = 96, ny = 110, T = over.t, TU = under.t;
  // the piece narrows upwards on its outer side, so you see that the two mirror each other
  const wide = (v) => WD - SL * v, uvA = (i, j) => { const v = j / ny; return [i / nx * wide(v), v * HT]; };
  const left = (i, j) => { const v = j / ny; return [-G - (1 - i / nx) * wide(v), (v - .5) * HT, TU / 2]; }, right = (i, j) => { const v = j / ny; return [G + i / nx * wide(v), (v - .5) * HT, T / 2]; };
  // cloth turned over a straight axis, as a soft even roll. n = the way it goes, f = where the axis is along n, r = how round the roll is.
  // Behind the axis nothing moves; past it the cloth goes up round the roll and sinks down on the other side
  const roll = ([x, y, h], [a, b], f, r, sink) => { const d = f - (x * a + y * b); if (d <= 0) return [x, y, h]; const L = Math.PI * r, th = Math.min(Math.PI, d / Math.max(r, 1e-6)), over = Math.max(0, d - L), D = r * Math.sin(th) - over; const m = d - D; return [x + a * m, y + b * m, h + r * (1 - Math.cos(th)) - 2 * r * sink * ss(0, 95, over)]; };
  const A = .8, B = 4.1, C = 4.75;
  const turned = (i, j, t) => { const u = seg(t, A, B), p = right(i, j); if (u <= 0) return p;
    // the near corner leads a little; the roll is widest half way and sinks to nothing as the edges meet
    const tilt = .16 * Math.sin(Math.PI * Math.min(1, u * 1.05)) * (1 - u), n = [-Math.cos(tilt), Math.sin(tilt)], from = -(G + WD) , to = -1.1; const r = 30 * Math.pow(Math.sin(Math.PI * Math.pow(u, .8)), .8) * over.stiff * (1 + over.wave * Math.sin(p[1] / HT * 5 + 1));
    const q = roll([p[0], p[1], T / 2], n, mix(from, to, u), Math.max(r, 17 * over.stiff * (1 - ss(.45, .85, u)), .01), .72); return [q[0], q[1] - 2.2 * u, q[2] + TU * ss(.02, .2, u)]; };
  // last, the near corner is rolled back for a moment: the right side is on the inside
  const at = (t) => (i, j) => { const p = turned(i, j, t), k = seg(t, C, C + .95) - seg(t, C + 1.6, C + 2.55); if (k <= 0) return p; const c = turned(0, 0, C), n = [-.76, .65], f0 = c[0] * n[0] + c[1] * n[1]; return roll(p, n, f0 + (kind === 'wadding' ? 104 : 78) * k, 10 * over.stiff + (on ? T * .5 : 0), .5); };
  return { dur: 8.2, out: S.out, draw(t) { S.view.cx = mix(0, -G - WD / 2 + 14, seg(t, 2.2, 4.3)); S.begin(); S.ctx.clearRect(0, 0, 1280, 960); S.cloth(nx, ny, left, (i, j) => { const q = uvA(nx - i, j); return [-q[0], q[1]]; }, { ...under, seed: 5, flip: on || back }); S.cloth(nx, ny, at(t), uvA, { ...over, seed: 11, flip: back }); S.render(); S.flush(); } };
};
