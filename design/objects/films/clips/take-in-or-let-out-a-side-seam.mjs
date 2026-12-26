// 139. Taken in: a line inside the old seam, the new seam along it, and only then is the old one ripped. Let out: the same, with the line outside the old seam.
import { Studio, seg, mix, cl } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { bubble, after } from '../blocks/bubble.js'; import { chalk, stroke } from '../blocks/chalk.js'; import { ripper } from '../blocks/ripper.js'; import { scenes } from '../blocks/scenes.js'; import close from './take-in-or-let-out-a-side-seam-close.mjs';
export default async (kind = 'cotton') => {
  const PI = Math.PI, MM = 134, LEN = 100, FAR = 50, NEAR = -50, E = 15, OLD = 0, T = .9, H = 2 * T, n = 24, S = new Studio({ mm: MM, sh: -.42, ky: .6, kz: 1, cx: -4, cy: 13, at: [0, 0, 0], reach: 160, soft: 30 }), o = { ...cloths[kind](1280 / MM), t: T }, CH = await chalk(S), R = await ripper(S, { size: .8 }), ST = (LEN - 1) / n;
  const row = (x, k, a, b, gone = 0) => S.thread([...Array(11)].map((_, i) => { const u = mix(a, b, i / 10); return [x + gone * 3 * (u - .3), FAR - .5 - (k + u) * ST, H + .1 + .45 * Math.sin(PI * u) ** .45 + 1.6 * gone * u]; }), .4 * (1 - .75 * gone));
  // the chalk line, the seam along it from the far end towards us, and then the ripper from the near end. The bubble keeps the same time
  const half = async (T0, NX) => { const M = await close(kind, { LEN, n, OLD: OLD - NX, E: E - NX }), pr = S.print([-14, NEAR - 4, 14, FAR + 4], 16, () => {}, 'both'), L0 = T0 + .5, L1 = T0 + 1.6, A0 = T0 + 2.0, R0 = after(M, A0) + .3, R1 = R0 + 1.9, STOP = R1 + 1; let was = -1;
    return { STOP, draw(t) { const u = seg(t, L0, L1), w = t > A0 ? M.sewn(t - A0) : 0, at = mix(NEAR - 8, FAR + 10, seg(t, R0, R1, (v) => v)); if (u !== was) { was = u; pr.paint((g) => stroke(g, [[NX, FAR], [NX, NEAR]], u, 3, 1)); }
      S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const nx = 110, ny = 110, X = (j, d) => mix(E + d, -95, j / nx), Y = (j) => mix(NEAR, FAR, j / ny);
      S.cloth(ny, nx, (j, q) => [X(q, .9), Y(j), T / 2], (j, q) => [Y(j), X(q, .9)], { ...o, seed: 5 }); S.cloth(nx, ny, (q, j) => [X(nx - q, 0), Y(j), T * 1.5 + .05], (q, j) => [X(nx - q, 0), Y(j)], { ...o, seed: 21, flip: true, print: pr });
      for (let k = 0; k < n; k++) { const e = Math.min(.95, w / ST - k); if (e < .2) break; row(NX, k, .05, e); }
      // the old seam: whole until the ripper has been there, then short ends that fall away
      for (let k = 0; k < n; k++) { const gone = t < R0 ? 0 : cl((at + 20 * seg(t, R1 - .1, R1 + .4) - (FAR - .5 - (k + .5) * ST)) / 16); if (gone <= 0) row(OLD, k, .05, .95); else if (gone < 1) { row(OLD, k, .05, .45, gone); row(OLD, k, .95, .55, gone); } }
      S.render(); S.flush();
      const inn = seg(t, T0 + .05, L0), out = seg(t, L1, L1 + .45); if (inn > 0 && out < 1) CH([NX + 60 * (1 - inn) + 70 * out, mix(FAR, NEAR, u) - 25 * (1 - inn) - 25 * out, H + 9 * (1 - inn) + 9 * out], .2, 0, 32);
      if (t > R0 - .45 && t < R1 + .85) { const e = seg(t, R0 - .45, R0), f = seg(t, R1 - .05, R1 + .85); R([OLD + .42 * 60 * (1 - e) - .42 * 210 * f, at - 60 * (1 - e) + 210 * f, H + .3], 125); }
      S.fade(50); bubble(S, M, t, A0, [NX, FAR - .5 - w, H]); return S.out; } }; };
  const a = await half(.4, -6), b = await half(a.STOP + .1, 5.5); return { dur: b.STOP + 1.1, ...scenes([[(t) => a.draw(t)], [(t) => b.draw(t), a.STOP + .1, a.STOP + .5]]) };
};
