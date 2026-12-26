// 95. Two strips, right sides together, at a right angle. Sewn from corner to corner, cut a little outside the seam, opened: one long strip with a slanting join.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { bubble, after } from '../blocks/bubble.js'; import close from './join-binding-strips-close.mjs'; import { scenes } from '../blocks/scenes.js'; import { hinge } from '../blocks/turn.js'; import { shears } from '../blocks/shears.js';
export default async (kind = 'cotton') => {
  // The seam lies along the picture, y = 0. The strips cross in a square that stands on its corner: A goes up to the left from it and B up to the right; the corner towards us is cut off.
  // Every strip has its own mm: s along it from its end, w across it. When B is turned over the seam it goes on where A stops: both along the same slanting line
  const PI = Math.PI, R2 = Math.SQRT1_2, W = 36, L = W * R2, LONG = 170, T = 1, CUT = -6.5, MM = 122, VIEW = { mm: MM, cx: 0, cy: 14 }, S = new Studio({ ...VIEW, sh: 0, ky: .86, kz: .8, at: [0, 0, 0], reach: 150, soft: 28, light: [-.45, -.6, 1.25] }), c = { ...cloths[kind](1280 / MM), t: T };
  const A = (s, w) => [(w - s) * R2, (s + w) * R2 - L], B = (s, w) => [(s - w) * R2, (s + w) * R2 - L], place = [A, B];
  // what is cut off lies towards us, so the seam runs from right to left. The bubble keeps the same time
  const M = await close(kind, { place, L, W, LONG }), A0 = 1.75, END = after(M, A0), SH = END + .05 - 4.2, T1 = 5.0 + SH, sh = await shears(S, { X0: -L + CUT * -1 - 1.5, X1: L + CUT + 1.5, T0: T1, strokes: [.8, .8], back: .3, scale: .62, enter: 4.2 + SH, far: 120 }), E = sh.END;
  // a strip above or below the cut: columns across it, each from the cut's line to its end
  const n = 90, far = (k, i, j, away, whole) => { const w = W * j / n, s0 = whole ? 0 : Math.max(0, (CUT + L) / R2 - w), s = away ? s0 * i / n : mix(s0, LONG, (i / n) ** 1.6), p = place[k](s, w); return [p[0], p[1], s, w]; };
  const cloth = (k, h, t, { off = 0, map = (p) => p, cut = true } = {}) => { const [, , front] = cut ? sh.at(t) : [0, 0, 99];
    for (const away of cut ? [false, true] : [false]) { if (away && off > .999) continue; const P = (i, j) => { const [x, y] = far(k, i, j, away, !cut), gap = away && front > x ? ss(0, 16, front - x) : 0; return away ? [x - 8 * off, y - .5 * gap - 60 * off, h - .7 * gap * cl((CUT - y) / 6)] : map([x, y, h]); };
      S.cloth(away ? 30 : n, n, (i, j) => P(away ? i * n / 30 : i, k ? n - j : j), (i, j) => { const q = far(k, away ? i * n / 30 : i, k ? n - j : j, away, !cut); return [q[2] + 200 * k, q[3]]; }, { ...c, seed: k ? 21 : 5, flip: k === 0 }); } };
  const seam = (h, w = 999) => { for (let k = 0; k < M.n; k++) { const a = (k + .06) * M.st, b = Math.min(w, (k + .94) * M.st); if (b < a + .4) break; S.thread([...Array(9)].map((_, i) => { const u = i / 8; return [L - mix(a, b, u), 0, h + .42 * Math.sin(PI * u) ** .45]; }), .34); } };
  const clear = (v = VIEW) => { Object.assign(S.view, v); S.begin(); S.ctx.clearRect(0, 0, 1280, 960); }, out = () => { S.render(); S.flush(); S.fade(42); return S.out; };
  // B comes and is laid over A
  const lay = (t) => { clear(); const d = seg(t, .75, 1.9); cloth(0, T / 2, 0, { cut: false }); cloth(1, 1.5 * T + 16 * (1 - seg(t, 1.2, 2.0)), 0, { cut: false, map: ([x, y, h]) => [x + 52 * (1 - d), y + 38 * (1 - d), h] }); const w = t > A0 ? M.sewn(t - A0) : 0; seam(2 * T + .05, w); out(); bubble(S, M, t, A0, [L - w, 0, 2 * T]); return S.out; };
  const trim = (t) => { clear(); const off = seg(t, E + .15, E + .95), [a, px] = sh.at(t); cloth(0, T / 2, t, { off }); cloth(1, 1.5 * T, t, { off }); seam(2 * T + .05); if (t > T1 - .9 && t < E + 1.3) sh.put(a, px, CUT); return out(); };
  // the strip that lies on top is turned over the seam; then the whole is seen along the picture
  const open = (t) => { const a = PI * seg(t, 8.1 + SH, 9.5 + SH), z = seg(t, 9.1 + SH, 10.4 + SH); clear({ mm: mix(MM, 140, z), cx: 0, cy: mix(14, 0, z) }); cloth(0, T / 2, 99, { off: 1 }); const r = 1.05 * T; cloth(1, 1.5 * T, 99, { off: 1, map: ([x, y, h]) => { const p = hinge([x, -y, h - 1.5 * T], [0, 1], 0, r, a); return [p[0], -p[1], p[2] + 1.5 * T]; } }); if (a < 1.2) seam(2 * T + .05); return out(); };
  const all = scenes([[lay], [trim, END - .02, END], [open, 7.5 + SH, 7.51 + SH]]); return { dur: 11.8 + SH, out: all.out, draw: all.draw };
};
