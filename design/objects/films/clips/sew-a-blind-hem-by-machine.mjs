// 133. The hem is pressed. The garment is folded back over it, so that the hem's edge sticks out. The needle sews straight beside the fold, and every fifth stitch takes a thread of it. Opened out, only small pricks are seen.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { bubble, after } from '../blocks/bubble.js'; import close, { BITE } from './sew-a-blind-hem-by-machine-close.mjs'; import { drape } from '../blocks/drape.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI;
  // on the table, right side up: the hem's crease to the left, its edge underneath, and the garment going on to the right
  const MM = 104, S = new Studio({ mm: MM, sh: -.18, ky: .74, kz: 1, cx: 6, cy: 12, at: [0, 0, 0], reach: 125, soft: 32, light: [-.5, -.3, 1.15] }), c = cloths[kind](1280 / MM), T = .8, CR = -21, F = 1, E = 7.5, Y0 = -23, Y1 = 44, r = T * .62, X1 = 66;
  // sewn along the fold, from the far end towards us. The bubble keeps the same time
  const M = await close(kind, { LEN: Y1 - Y0, n: 26 }), ST = M.st, A0 = 2.3, END = after(M, A0);
  const table = (u, sewn) => { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const f = mix(-X1 - 2, -F, u), top = T * 1.5 + .1, nx = 210, ny = 80, Y = (j) => mix(Y0, Y1, j / ny);
    // the hem allowance under it all, joined to the cloth over it by the crease
    S.cloth(60, ny, (i, j) => { const s = i / 60; if (s < .15) { const a = (1 - s / .15) * PI / 2; return [CR + r * (1 - Math.sin(a)), Y(j), top / 2 + .2 - (top / 2 - T / 2) * Math.cos(a)]; } return [mix(CR + r, E, (s - .15) / .85), Y(j) + .3, T / 2]; }, (i, j) => [90 - i / 60 * 30, Y(j)], { ...c, t: T, seed: 21 });
    const go = (p) => u <= 0 ? p : drape(p, [-1, 0], f, mix(4.4, T * .62, ss(.55, 1, u)), { u, v0: -40, v1: 60, lead: 5, T, sink: .9, sway: .6 });
    const rise = (x) => top * ss(CR - .2, CR + 1.4, x) - 0, low = (x) => ss(E - .5, E + 6, x) * (T + .1) * .9 * (1 - ss(.45, .95, u));
    S.cloth(nx, ny, (i, j) => { const x = mix(CR, X1, i / nx), e = 1 - cl((x - CR) / 1.1), z = top - (top / 2) * (1 - Math.sqrt(1 - e * e)); return go([x, Y(j), z - low(x)]); }, (i, j) => [mix(CR, X1, i / nx), Y(j)], { ...c, t: T, seed: 5 });
    // each stitch goes from hole to hole; the ones in the fold follow the garment when it is opened out
    const end = (k, y) => BITE(k) ? go([F + 1.5, y, top - T / 2 - .16]) : [F + 2.6, y, T + .12], bow = .22 + .3 * ss(.93, 1, u);
    for (let k = 0; k < M.n; k++) { const y = Y1 - .5 - k * ST, part = Math.min(.96, sewn / ST - k); if (part < .2) break; const a = end(k, y), b = end(k + 1, y - ST), over = BITE(k) || BITE(k + 1);
      S.thread([...Array(16)].map((_, i) => { const q = i / 15, w = mix(.04, part, q); return [mix(a[0], b[0], w), mix(a[1], b[1], w), mix(a[2], b[2], w) + (over ? bow : .22) * Math.sin(PI * q) ** .6]; }), .3);
      // what is left of it on the right side: a prick
      if (BITE(k)) S.thread([...Array(7)].map((_, i) => { const q = i / 6; return go([F + .15, y - .35 + .7 * q, top + T / 2 - .12 + .22 * Math.sin(PI * q)]); }), .25); }
    S.render(); S.flush(); S.fade(40); return S.out; };
  return { dur: END + 3.6, out: S.out, draw: (t) => { table(seg(t, .5, 2.4) * (1 - seg(t, END + .2, END + 2.2)), t > A0 ? M.sewn(t - A0) : 0); bubble(S, M, t, A0, [F + 2.6, Y1 - .5 - (t > A0 ? M.sewn(t - A0) : 0), T]); return S.out; } };
};
