// 134. The cloth's edge is led into the scroll of the foot. It turns the edge over twice while the needle sews beside the inner fold. Last the narrow hem, with the edge hidden inside.
import { Studio, seg, mix, cl } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { ND } from '../blocks/machine.js'; import { bubble, after } from '../blocks/bubble.js'; import close, { strip, lines, rolled } from './sew-a-rolled-hem-close.mjs';
export default async (kind = 'cotton') => {
  const MM = 82, LEN = 66, S = new Studio({ mm: MM, sh: -.3, ky: .62, kz: 1, cx: 0, cy: 25, at: [0, 30, 0], reach: 110, soft: 26, light: [-.5, -.3, 1.15] }), T = .7, o = { ...cloths[kind](1280 / MM), t: T, seed: 5, flip: true }, M = await close(kind, { LEN, n: 26 }), A0 = .7, END = after(M, A0);
  return { dur: END + 2.2, out: S.out, draw(t) { const m = Math.max(0, t - A0), w = M.sewn(m), yn = LEN - .5 - w, all = seg(t, END - .4, END + .4); S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    strip(S, o, T, { y: lines(0, LEN, 120), g: (y) => mix(rolled(y - yn + ND, M.into(m)), 2, all), base: T / 2, uv: (v) => v, far: -60 });
    for (let k = 0; k < M.n; k++) { const e = Math.min(.95, w / M.st - k); if (e < .2) break; S.thread([...Array(11)].map((_, i) => { const u = i / 10; return [0, LEN - .5 - (k + mix(.05, e, u)) * M.st, T * 2.95 + .3 * Math.sin(Math.PI * u) ** .45]; }), .27); }
    S.render(); S.flush(); S.fade(50); bubble(S, M, t, A0, [0, yn, T * 3]); return S.out; } };
};
