// The close-up only: shown in the bubble of the clip with the same number. sewn(t): how far the seam has come, mm, so that the big view keeps the same time.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, needleAt, softAt as fedAt, pace } from '../blocks/machine.js';
export default async ({ print } = {}) => {
  const zoom = .66, ST = 5, M = await machine({ zoom, up: 6, plate: false }), { S } = M, GAP = 21, N = 22, H = 3.9, o = { t: .5, ...cotton(1280 / 76), print: print?.(S) };
  // each seam: when it starts and stops, and which way over it lies
  const RUN = [{ x: 0, a: 1.2, b: 6 }, { x: GAP, a: 8.3, b: 13.1 }, { x: -GAP, a: 15.4, b: 20.2 }], STOP = 20.2, ph = RUN.map((r) => pace((t) => ss(0, .25, t) * (1 - .6 * ss(r.b - r.a - .6, r.b - r.a, t)), r.b - r.a, N));
  const xs = [], nx = 230, X = 96; for (let i = 0; i <= nx; i++) xs.push(mix(-X, X, i / nx)); const near = -N * ST - 1.5, far = 1.5, ny = 150;
  // what the big view needs: how far each seam has come, mm, and where the needle is on the cloth
  const state = (t) => { let k = 0; while (k < 2 && t > RUN[k + 1].a - .9) k++; const mv = RUN.slice(1).map((r, i) => seg(t, RUN[i].b + .35, r.a - .4)), run = (i) => i < k ? N * ST : i > k ? 0 : fedAt(ph[k](cl(t - RUN[k].a, 0, RUN[k].b - RUN[k].a))) * ST; return { done: [0, 1, 2].map(run), x: RUN.reduce((s, r, i) => i ? mix(s, r.x, mv[i - 1]) : r.x, 0), at: t < RUN[k].a && k ? N * ST * (1 - mv[k - 1]) : t > RUN[k].b ? N * ST * (1 - (k < 2 ? mv[k] : 0)) : run(k) }; };
  return { dur: STOP + .8, STOP, GAP, N, ST, H, state, out: S.out, draw(t) { let k = 0; while (k < 2 && t > RUN[k + 1].a - .9) k++; const c = cl((t - RUN[k].a) / (RUN[k].b - RUN[k].a)) ; const turns = ph[k](c * (RUN[k].b - RUN[k].a)), feed = fedAt(turns) * ST;
    // between seams the foot goes up and the cloth is moved: back to where the seam starts, and sideways
    const mv = RUN.slice(1).map((r, i) => seg(t, RUN[i].b + .35, r.a - .4)), sx = -RUN.reduce((s, r, i) => i ? mix(s, r.x, mv[i - 1]) : r.x, 0);
    // how far down the cloth each seam has come, on the cloth
    const len = N * ST, sy = (t < RUN[k].a && k ? len * (1 - mv[k - 1]) : t > RUN[k].b ? len * (1 - (k < 2 ? mv[k] : 0)) : feed); const done = RUN.map((r, i) => i < k ? M.laid(N) : i === k ? M.laid(turns) : 0);
    const sewn = (i, cy) => { const e = -(done[i]) * ST; return done[i] ? ss(e - 8, e - .5, cy) : 0; };
    const lift = 5.2 * (1 - seg(t, .5, 1.05) + RUN.slice(1).reduce((s, r, i) => s + seg(t, RUN[i].b + .1, RUN[i].b + .45) - seg(t, r.a - .4, r.a - .05), 0) + seg(t, STOP + .1, STOP + .5));
    const puff = (cx, cy) => { let h = H; RUN.forEach((r, i) => { const d = Math.abs(cx - r.x), w = sewn(i, cy); h -= (H - .5) * w * Math.exp(-Math.pow(d / 4.6, 1.3)); }); return Math.max(.4, .9 + (h - .9) * ss(far + .5, far - 5, cy) * ss(near - .5, near + 5, cy)); };
    const down = 1 - lift / 5.2, top = (x, y, cx, cy) => { const h = puff(cx, cy); // the foot holds the cloth down round the needle
      const f = down * (1 - ss(6, 13, Math.abs(x + .5))) * (1 - ss(6, 15, Math.abs(y - ND - 3))); return mix(h, .55, f); };
    const W = (cx, cy) => [cx + sx, cy + ND + sy];
    M.draw({ needle: needleAt(t > RUN[k].b ? 0 : turns), lift, fade: 60, cloth: (give) => { S.cloth(nx, ny, (i, j) => { const cx = xs[i], cy = mix(near, far, j / ny), [x, y] = W(cx, cy); return [x, y, top(x, y, cx, cy) - .5 - .5 * give * Math.exp(-(x * x + (y - ND) ** 2) / 1.5)]; }, (i, j) => [xs[i], mix(near, far, j / ny)], { ...o, seed: 21 }); },
      stitches: RUN.flatMap((r, i) => [...Array(done[i])].map((_, q) => { const a = W(r.x, -q * ST), b = W(r.x, -(q + 1) * ST); return [a, b, .1, .3]; })), last: t < RUN[k].b + .2 && t > (k ? RUN[k].a - .3 : 0) || k === 2 && t > RUN[k].b ? W(RUN[k].x, -done[k] * ST) : null }); } };
};
