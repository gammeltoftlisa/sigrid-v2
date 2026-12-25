// 139. Taken in: a line inside the old seam, the new seam along it, and only then is the old one ripped. Let out: the same, with the line outside the old seam.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { needleAt, fedAt, pace } from '../blocks/machine.js'; import { chalk, stroke } from '../blocks/chalk.js'; import { ripper } from '../blocks/ripper.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, Z = .84, M = await machine({ zoom: Z, up: 24, left: 8, plate: false }), S = M.S, o = { ...cloths[kind](1280 * Z / 50), t: .7 }, CH = await chalk(S), R = await ripper(S, { size: .5 }), E = 15, OLD = 0, ST = 6.4, FAR = 42, N = 13, NEAR = FAR - N * ST, H = -.25;
  const row = (x, y, a = 0, b = 1, gone = 0) => S.thread([...Array(11)].map((_, i) => { const u = mix(a, b, i / 10); return [x + gone * 3 * (u - .3), y - ST * mix(.05, .95, u), H + .05 + .34 * Math.sin(PI * u) ** .45 + 1.6 * gone * u]; }), .27 * (1 - .75 * gone));
  const half = (T0, NX) => { const pr = S.print([-14, NEAR - 12, 14, FAR + 12], 30, () => {}, 'both'), L0 = T0 + .35, L1 = T0 + 1.05, G0 = T0 + 1.4, G1 = T0 + 4.25, R0 = T0 + 4.65, R1 = T0 + 5.35, p = pace((t) => ss(-.05, .25, t) * (1 - .55 * ss(G1 - G0 - .4, G1 - G0, t)), G1 - G0, N); let was = -1;
    return (t) => { const u = seg(t, L0, L1), k = Math.min(N, p(cl(t - G0, 0, G1 - G0))), i = M.laid(k), y = FAR - fedAt(k) * ST, cut = seg(t, R0, R1, (v) => v), at = mix(NEAR - 6, FAR + 8, cut), on = t > G0 - .4 && t < G1 + .35, lift = 62 * (1 - seg(t, G0 - .4, G0)) + 62 * seg(t, G1, G1 + .35);
      if (u !== was) { was = u; pr.paint((g) => stroke(g, [[NX, FAR + 6], [NX, NEAR - 6]], u, 3, .8)); }
      const nx = 110, ny = 150, X = (j, d) => mix(E + d, -60, j / nx), Y = (j) => mix(-75, 80, j / ny);
      M.draw({ needle: needleAt(k), high: lift, lift: 0, fade: 50, only: on ? [NX, y, H] : [-900, 0, 0], last: i && on && t < G1 + .12 ? [NX, Math.max(y, FAR - i * ST)] : null, stitches: [], cloth: (give) => { S.cloth(ny, nx, (j, q) => [X(q, .7), Y(j), H - 1.1], (j, q) => [Y(j), X(q, .7)], { ...o, seed: 5 }); S.cloth(nx, ny, (q, j) => { const x = X(nx - q, 0), v = Y(j); return [x, v, H - .35 - (on ? .4 * give * Math.exp(-((x - NX) ** 2 + (v - y) ** 2) / 1.5) : 0)]; }, (q, j) => [X(nx - q, 0), Y(j)], { ...o, seed: 21, flip: true, print: pr });
        for (let q = 0; q < i; q++) row(NX, FAR - q * ST);
        // the old seam: whole until the ripper has been there, then short ends that fall away
        for (let q = -3; q < N + 3; q++) { const y0 = FAR - q * ST, gone = t < R0 ? 0 : cl((at + 34 * seg(t, R1 - .1, R1 + .3) - (y0 - ST / 2)) / 14); if (gone <= 0) row(OLD, y0); else if (gone < 1) { row(OLD, y0, 0, .45, gone); row(OLD, y0, 1, .55, gone); } } } });
      const inn = seg(t, T0 + .05, L0), out = seg(t, L1, L1 + .4); if (inn > 0 && out < 1) CH([NX + 34 * (1 - inn) + 40 * out, mix(FAR + 6, NEAR - 6, u) + 10 * (1 - inn) - 10 * out, 6 * (1 - inn) + 6 * out], -.2, 0, 15);
      if (t > R0 - .3 && t < R1 + .25) { const e = seg(t, R0 - .3, R0), f = seg(t, R1 - .05, R1 + .25); R([OLD + 22 * (1 - e) - .42 * 40 * f, at - 34 * (1 - e) + 40 * f, H + .3], 130); }
      S.fade(50); return S.out; }; };
  const a = half(.05, -6), b = half(5.5, 5.5); return { dur: 12, ...scenes([[(t) => a(t)], [b, 5.55, 5.85]]) };
};
