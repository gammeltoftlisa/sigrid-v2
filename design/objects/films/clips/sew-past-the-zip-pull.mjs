// 105. The zip is open a little way. The seam along it nears the pull: it stops with the needle down, the foot goes up, the pull is drawn past the needle, the foot goes down and the seam goes on. The other side is already sewn.
import { Studio, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { bubble, after } from '../blocks/bubble.js'; import { zip } from '../blocks/zip.js'; import close from './sew-past-the-zip-pull-close.mjs';
export default async (kind = 'cotton') => {
  // x from the middle of the zip, s along it from the top. open: how far each side lies from the middle above the pull
  const MM = 134, LEN = 108, X = 7.4, E = 5, WIDE = 42, open = (s, sl) => 3.1 * (1 - Math.exp(-(Math.max(0, sl - s - 3) ** 2) / 700)), S = new Studio({ mm: MM, sh: 0, ky: .82, kz: .7, cx: 19, cy: -45, at: [0, -54, 0], reach: 150, soft: 30, light: [-.5, -.45, 1.1] }), c = { ...cloths[kind](1280 / MM), t: .8 }, V = zip(S, { from: -LEN - 3, to: 3, px: 1280 / MM });
  const M = await close(kind, { LEN, X, E, open, SL: [62, 5], WIDE }), A0 = .7, END = after(M, A0);
  return { dur: END + 1.5, out: S.out, draw(t) { const { w, sl } = M.state(Math.max(0, t - A0)), gap = (s) => 2 * open(s, sl), map = (u, v, h) => [u + (u > 0 ? gap(-v) : 0), v, .5 + h * .9]; S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    for (const s of [-1, 1]) { V.halfTape(map, s); V.halfTeeth(map, s); } V.slider((u, v, h) => [u, v, .5 + h * .9], -sl);
    for (const s of [-1, 1]) S.cloth(70, 90, (i, j) => { const d = (i / 70) ** 1.6 * WIDE, a = LEN * j / 90; return [s * (E + d) + (s > 0 ? gap(a) * (1 - d / WIDE) : 0), -a, 1.5 - .7 * (1 - cl(d / 1.1)) ** 2]; }, (i, j) => [s * (i / 70) ** 1.6 * WIDE + s * 200, -LEN * j / 90], { ...c, seed: 21 + s, flip: s < 0 });
    const row = (x, to) => { for (let k = 0; k < M.n; k++) { const a = (k + .06) * M.st, b = Math.min(to, (k + .94) * M.st); if (b < a + .5) break; S.thread([...Array(8)].map((_, i) => { const e = i / 7, s = .5 + mix(a, b, e); return [x(s), -s, 1.95 + .45 * Math.sin(Math.PI * e) ** .45]; }), .34); } }; row(() => -X, w); row((s) => X + gap(s) * (1 - (X - E) / WIDE), 999);
    S.render(); S.flush(); S.fade(44); bubble(S, M, t, A0, [-X, -.5 - w, 2]); return S.out; } };
};
