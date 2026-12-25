// 35. The clip opens, is pushed in over both layers with its flat side against the table, and shuts. Two more.
import { Studio, seg, mix, ss, cl } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { clip, VIEW, WIDE, THICK } from '../blocks/clip.js';
export default async () => {
  const MM = 122, S = new Studio({ mm: MM, ...VIEW, cx: -8, cy: 4, at: [0, 0, 0], reach: 120, soft: 40 }), C = await clip(S), T = 1.1, o = { t: T, ...cotton(1280 / MM) };
  const IN = -14, Ys = [38, 2, -34], T0 = [.8, 3, 4.6], SP = [1, 1.35, 1.35]; // each a little quicker than the first
  const state = (t, k) => { const s = (t - T0[k]) * SP[k]; return { y: Ys[k], front: mix(100 + 26 * k, IN, seg(s, 0, 1.6)), open: 14 * (seg(s, .2, .9) - seg(s, 1.7, 2.05)) + 1.6 * seg(s, .2, .9), on: s > -.05 }; };
  const X = [-190, 0], Y = [-90, 90], nx = 120, ny = 200;
  return { dur: 7.9, out: S.out, draw(t) { const x = S.ctx, K = T0.map((_, k) => state(t, k)); S.begin(); x.clearRect(0, 0, 1280, 960); for (const k of [0, 1, 2]) if (K[k].on) C.base(K[k]);
    // the cloth rises over the flat side where it has come in, and is pinched a little where the jaw holds it
    const up = (a, b) => { let h = 0; for (const c of K) { const d = Math.abs(b - c.y), inn = c.front - 5; if (a < inn - 14) continue; const w = 1 - ss(WIDE / 2 - .5, WIDE / 2 + 9, d), l = ss(inn - 12, inn + 4, a) * ss(2, -4, c.front); h = Math.max(h, THICK * w * l * (1 - ss(-1, 6, c.front))); } return h; };
    for (const [h, d, seed, flip] of [[T / 2, 1.5, 5, false], [T * 1.5 + .05, 0, 21, true]]) S.cloth(nx, ny, (i, j) => { const a = mix(X[0], X[1] + d, 1 - (1 - i / nx) ** 1.5), b = mix(Y[0], Y[1], j / ny); return [a, b, h + up(a, b)]; }, (i, j) => [mix(X[0], X[1] + d, 1 - (1 - i / nx) ** 1.5), mix(Y[0], Y[1], j / ny)], { ...o, seed, flip });
    S.render({ table: .22 }); S.flush(); for (const k of [0, 1, 2]) if (K[k].on) C.jaw(K[k]); S.fade(46); } };
};
