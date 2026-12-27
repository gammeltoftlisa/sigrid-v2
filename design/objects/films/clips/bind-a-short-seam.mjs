// 161. A short seam across a corner, bound with the rest of the folded strip. The strip's ends are turned in first; it is laid along the raw edges, sewn on in the same seam, and folded round them to the other side: no raw edge is left, not even at the ends.
import { Studio, seg, mix, cl, ss, W, H } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { corner } from '../blocks/corner.js'; import { doubled } from '../blocks/binding.js'; import { stitches } from '../blocks/flow.js'; import { lens } from '../blocks/lens.js'; import { hands } from '../blocks/drape.js'; import close from './sew-on-a-folded-binding-close.mjs';
export default async (kind = 'cotton') => {
  const PI = Math.PI, MM = 122, S = new Studio({ mm: MM, sh: .26, ky: .66, kz: 1, cx: 6, cy: 28, at: [0, 30, 0], reach: 130, soft: 30 }), c = cloths[kind](1280 / MM), CUT = 21, AL = 6, T = .7, F = .5 * T, HALF = 28, FLAP = 9, C = corner(S, c, { CUT, AL, T: .9 }), B = doubled(T, { AL, under: 3 * T }), M = await close(kind, { LEN: 58, n: 14, WD: 27, AL });
  const ENDS = [.7, 2.2], LAY = [2.5, 4], A0 = 4.6, E = A0 + M.STOP + 1, OVER = [E, E + 1.5], ROUND = [E + 1.2, E + 3], DOWN = [E + 2.7, E + 3.7], TOP = 2.7;
  // the strip's section: up one layer, round the fold and back
  const sec = [...Array(41)].map((_, i) => [B.WD * i / 40 - (i === 40 ? T / 2 : 0), -T / 2]).concat([...Array(7)].map((_, i) => { const g = (i + 1) / 8 * PI; return [B.WD - T / 2 + Math.sin(g) * T / 2, -Math.cos(g) * T / 2]; }), [...Array(41)].map((_, i) => [B.WD * (40 - i) / 40 - (i === 0 ? T / 2 : 0), T / 2]));
  const xs = [...new Set([...Array(61)].map((_, i) => mix(-HALF - FLAP, HALF + FLAP, i / 60)).concat(...[-HALF, HALF].map((v) => [...Array(13)].map((_, i) => v + (i - 6) * .4))))].sort((a, b) => a - b);
  return { dur: DOWN[1] + 2, out: S.out, draw(t) { const x = S.ctx, m = t - A0, w = m > 0 ? cl(M.sewn(m)) : 0, e = PI * seg(t, ...ENDS), lay = seg(t, ...LAY), a1 = seg(t, ...OVER), a2 = seg(t, ...ROUND), up = seg(t, OVER[0] - .3, OVER[1]) * (1 - .82 * seg(t, ...DOWN)) * 13;
    S.begin(); x.clearRect(0, 0, W, H); const base = (y) => up * (1 - ss(CUT + 12, CUT + 62, y)); C.draw(1, ([px, y, h]) => [px, y, h + base(y)]);
    const lift = 9 * Math.sin(PI * lay), dy = 34 * (1 - lay), paths = xs.map((v) => { const q = cl((v + HALF) / (2 * HALF)), more = 2 * F * ss(HALF - FLAP - 1.5, HALF - FLAP + 1, Math.abs(v)) * (e / PI) * .8; return B.path(PI * hands(q, a1, .03), PI * hands(q, a2, .03), more); });
    // the seam's allowances and the side seam lie under it
    const rest = (px) => TOP - .75 * (1 - a1) + 1.35 * ss(AL + 4, AL - 1, Math.abs(px)) * (1 - a1) + .1 * a1;
    S.cloth(xs.length - 1, sec.length - 1, (i, j) => { const v = xs[i], [s, k] = sec[j], r = F + .5 * T, d = Math.abs(v) - HALF; let X = v, K = k;
      if (d > 0 && e > 0) { const g = Math.min(e, d / r), far = Math.max(0, d - r * e), R = r - k; X = Math.sign(v) * (HALF + R * Math.sin(g) + far * Math.cos(g)); K = r - R * Math.cos(g) + far * Math.sin(g); }
      const [u, h] = paths[i](s, K); return [X, CUT + u + dy, h + rest(X) + base(CUT) + lift * (1 + .1 * Math.sin(X * .09))]; }, (i, j) => [xs[i], sec[j][0] + (j > 43 ? 60 : 0)], { ...c, t: T * .9, seed: 5, tone: .1 });
    if (w > 0 && a1 < .5) stitches(S, (s) => [HALF - .6 - s, CUT + AL, rest(HALF - .6 - s) + 2 * T + 3 * F * ss(HALF - FLAP - 2.6, HALF - FLAP - .2, Math.abs(HALF - .6 - s)) + .25], .2, (2 * HALF - 1.2) * w, { st: 3.6, r: .32 });
    S.render({ table: .24 }); S.flush(); S.fade(46); const k = seg(m, .1, .6) * (1 - seg(m, M.STOP + .3, M.STOP + .8)); if (k > 0) { M.draw(cl(m, 0, M.dur)); lens(x, [[M.out]], { spot: S.at(mix(HALF, -HALF, w), CUT + AL, 4), k }); } return S.out; } };
};
