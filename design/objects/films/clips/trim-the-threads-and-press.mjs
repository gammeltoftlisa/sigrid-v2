// 136. The loose threads at the ends of the seam are cut close to the cloth. Then the iron goes along the seam and back, and the finished piece lies smooth.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { snip } from '../blocks/snip.js'; import { ironing } from '../blocks/iron.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, MM = 150, S = new Studio({ mm: MM, sh: .08, ky: .8, kz: 1, cx: 0, cy: 7, at: [0, 0, 0], reach: 165, soft: 36, light: [-.5, -.3, 1.1] }), c = cloths[kind](1280 / MM), T = 1, X = 51, YF = -30, YE = -14, SY = -16.4, ST = 3.4, SN = await snip(S, { scale: .82 }), I = await ironing(S);
  const g = I.glide({ A: 5.0, B: 8.1, x0: -46, x1: 46, y: -20, sc: .82, base: 11, from: -230, to: -230 }), CUT = [1.45, 3.0];
  return { dur: 10, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const flat = g.passed(t), give = g.give(t);
    // a little uneven along the seam until it is pressed
    const wave = (x, y) => (1 - flat(x)) * 1.05 * (1 + Math.sin(x * .34 + .9 * Math.sin(x * .11 + 1) + y * .02)) * Math.exp(-(((y - SY) / 15) ** 2)) * ss(X, X - 9, Math.abs(x)), hem = (y) => T * (1.04) * ss(YE + .5, YE - .5, y);
    S.cloth(210, 100, (i, j) => { const x = mix(-X, X, i / 210), y = mix(YF, 34, (j / 100) ** 1.15); return [x, y, T / 2 + wave(x, y) * .8]; }, (i, j) => [mix(-X, X, i / 210), mix(YF, 34, (j / 100) ** 1.15)], { ...c, t: T, seed: 5, flip: true });
    S.cloth(210, 40, (i, j) => { const x = mix(-X, X, i / 210), y = mix(YF - .5, YE, j / 40), e = 1 - cl((y - YF + .5) / 1.2); return [x, y, T * 1.52 + wave(x, y) + (1 - flat(x)) * .5 * ss(YE - 5, YE, y) * (1 + Math.sin(x * .5)) + give(x, y) * .4 - T * .8 * (1 - Math.sqrt(1 - e * e))]; }, (i, j) => [mix(-X, X, i / 210), 60 + j * .4], { ...c, t: T, seed: 21 });
    const top = (x) => T * 2.02 + wave(x, SY) + (1 - flat(x)) * .5 * ss(YE - 5, YE, SY) * (1 + Math.sin(x * .5)) + give(x, SY) * .4, n = 29, st = 2 * (X - 1) / n; for (let k = 0; k < n; k++) { const a = -X + 1 + k * st; S.thread([...Array(10)].map((_, i) => { const u = i / 9, x = a + st * mix(.05, .95, u); return [x, SY, top(x) + .08 + .4 * Math.sin(PI * u) ** .45]; }), .42); }
    // two threads at each end; once cut, they are drawn away
    const tail = (s, q, off) => (u) => { const w = 26 * u; return [s * (X - 1 + w + (q ? -2 : 0) * u * u * 2), SY + (q ? -1 : 1) * (.3 + 9 * u ** 1.4 + 2.2 * Math.sin(u * 5 + q)) + off[0], .5 + (top(X) - .1) * (1 - ss(0, .16, u)) + off[1]]; };
    for (const [i, s] of [[0, 1], [1, -1]]) { const cut = t > CUT[i], go = seg(t, CUT[i] + .12, CUT[i] + 1.0), P = 34; for (const q of [0, 1]) { const f = tail(s, q, [0, 0]), k = 1; if (!cut) S.thread([...Array(P + 1)].map((_, e) => f(e / P)), .4); if (cut && go < 1) S.thread([...Array(P - k + 1)].map((_, e) => { const p = f((e + k) / P); return [p[0] + s * 62 * go, p[1] - 22 * go, p[2] + 9 * Math.sin(PI * go * .5)]; }), .4); } }
    g.put(t); S.render(); S.flush();
    for (const [i, s] of [[0, 1], [1, -1]]) { const d = 120 * (1 - seg(t, CUT[i] - 1.05, CUT[i] - .3)) + 120 * seg(t, CUT[i] + .3, CUT[i] + 1.2); if (d < 119) SN.put({ at: [s * (X + .9), SY + .1, 1.4], a: 90 + s * 6, open: 1 - seg(t, CUT[i] - .28, CUT[i]) + seg(t, CUT[i] + .14, CUT[i] + .5), d }); }
    S.fade(36); } };
};
