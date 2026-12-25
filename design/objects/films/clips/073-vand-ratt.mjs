// 73. A bag sewn wrong side out, with an opening in the seam. Its far end is drawn out through the opening, the rest follows, and it's laid flat.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js';
export default async (kind = 'cotton') => {
  const MM = 200, S = new Studio({ mm: MM, sh: .3, ky: .58, kz: .95, cx: 0, cy: 6, at: [0, 0, 0], reach: 170, soft: 34 }), c = { ...cloths[kind](1280 / MM), wrong: .84 }, T = c.t, L = 124, W = 54, A = 17, IN = 9, n = 110, m = 90, DUR = 9.6;
  const pw = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
  return { dur: DUR, out: S.out, gray: true, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    // f: how much of the bag is still on its wrong side; the end comes first, then the rest in one even pull
    const go = .1 * seg(t, .9, 1.9) + .40 * seg(t, 1.6, 3.9) + .5 * seg(t, 3.3, 6.5), f = L * (1 - go), out = Math.max(0, L - 2 * f), flat = seg(t, 6.0, 7.7), full = ss(.02, .3, go) * (1 - ss(.86, 1, go));
    S.view.cx = mix(-L / 2 + 4, L / 2 - 2, seg(t, 2.4, 7.2));
    const open = 1 - flat, arch = 11 * ss(.36, .5, go) * (1 - ss(.93, 1, go)) + 1.2;
    // the part still wrong side out, to the left of the opening (x = 0)
    if (f > 1.5) { const small = ss(0, 74, f), wl = mix(A - 8, W, small), end = 1.2 + 10 * ss(0, .12, go);
      const at = (i, j, low) => { const q = i / n, s = f * q, v = -1 + 2 * j / m, tail = f - s, corner = Math.pow(1 - Math.pow(1 - cl(tail / end), 2.6), 1 / 2.6), y = v * (wl - 7 * (1 - small) * q) * mix(1, corner, .16 * ss(0, .1, go)) + (low ? .5 * v : 0), g = Math.exp(-((y / A) ** 4)), lip = low ? 0 : 2.6 * g * ss(6, 0, s);
          const inside = ss(IN - 3, IN + 44, wl - Math.abs(y)) * ss(0, 40 * full + 3, tail) * mix(ss(0, 22, s), 1, g), soft = Math.sin(y * .13 + s * .035 + 1) * ss(0, 40, s) * 1.1 + Math.sin(y * .07 - s * .06) * .9;
          const up = low ? 0 : inside * (17 * full + soft * full) + arch * mix(.35, 1, small) * g * ss(34, 0, s) * (1 - .4 * full); return [-s - lip + (low ? .5 : 0), y, (low ? 0 : T * 1.05) + T / 2 + up]; };
      const uv = (i, j) => [f * i / n, (-1 + 2 * j / m) * W];
      S.cloth(n, m, (i, j) => at(i, j, true), uv, { ...c, t: T, seed: 5, flip: false }); S.cloth(n, m, (i, j) => at(i, j, false), uv, { ...c, t: T, seed: 21, flip: true });
      // the seam, all round but for the opening
      const P = (s, y) => { const p = at(n * cl(s / f), (y / W + 1) / 2 * m, false); return [p[0], p[1], p[2] + T / 2]; }, st = 4.2, stitch = (a, b, sink = 0) => { const pt = []; for (let i = 0; i <= 8; i++) { const u = .07 + .86 * i / 8, q = P(mix(a[0], b[0], u), mix(a[1], b[1], u)); q[2] += -sink - .3 + .62 * Math.pow(Math.sin(Math.PI * u), .5); pt.push(q); } S.thread(pt, .42); };
      const E = L - IN, Y = W - IN; for (const k of [-1, 1]) { for (let s = IN; s + st <= Math.min(E + .1, f - 1); s += (E - IN) / Math.round((E - IN) / st)) stitch([s, k * Y], [s + (E - IN) / Math.round((E - IN) / st), k * Y]); const N = Math.round((Y - A) / st); for (let i = 0; i < N; i++) if (f > IN + 2) stitch([IN, k * mix(Y, A, i / N)], [IN, k * mix(Y, A, (i + 1) / N)]); }
      const N = Math.round(2 * Y / st); if (f > E - 5) for (let i = 0; i < N; i++) stitch([E, mix(-Y, Y, i / N)], [E, mix(-Y, Y, (i + 1) / N)], 1.4 * ss(E + 5, E - 4, f)); }
    // what has come out, right side up, to the right of it
    if (out > .5) { const back = 8 * open * (f > 1.5 ? 1 : 0), len = out + back, neck = mix(A - 3, W, flat), done = ss(L * .5, L, out);
      const at = (i, j, low) => { const q = i / n, x = -back + len * q, e = out - x, th = (-.5 + j / m) * Math.PI, R = mix(30, 7, seg(t, 5.4, 7.4)), pn = 2.4, tip = Math.pow(Math.max(0, 1 - Math.pow(1 - cl(e / R), pn)), 1 / pn), t0 = 1 - Math.pow(1 - cl(x / 7), pn), w = (mix(neck, W, ss(0, 78, x)) - 6 * flat * (1 - Math.pow(Math.max(0, t0), 1 / pn))) * mix(mix(.62, 1, ss(5, 60, out)), 1, done), hw = mix(w * tip, w - R + R * tip, ss(R * .8, R * 2, w)), v = pw(Math.sin(th), .62), y = v * hw;
          const g = Math.exp(-((y / A) ** 4)), lip = low ? 0 : 4 * g * ss(8, 0, x) * flat, rise = mix(9 + 5 * ss(0, 60, x) * (1 - done), 1.5, flat), wave = (Math.sin(y * W / Math.max(w, 1) * .2 + .6) * ss(95, 0, x) * 1.6 + Math.sin(y * .1 + x * .05) * .8) * open * ss(0, 14, e);
          const side = pw(Math.max(0, Math.cos(th)), .5), h = side * Math.pow(tip, .8); return [x + lip, y, low ? T / 2 + .2 : T / 2 + h * (T * 1.05 + (rise + wave) * mix(1, ss(0, 5, x), flat))]; };
      const uv = (i, j) => [L - (out - (-back + len * i / n)), Math.sin((-.5 + j / m) * Math.PI) * W];
      S.cloth(n, m, (i, j) => at(i, j, true), uv, { ...c, t: T, seed: 21, flip: true }); S.cloth(n, m, (i, j) => at(i, j, false), uv, { ...c, t: T, seed: 5, flip: false }); }
    S.render(); S.flush(); } };
};
