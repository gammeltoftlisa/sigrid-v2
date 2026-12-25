// 103. An invisible zip. The coil lies rolled over on the tape: it is rolled up, runs in the groove of the foot and the seam goes right beside it. When the zip is closed, only a seam is seen.
import { Studio, seg, mix, cl, ss, INK } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND } from '../blocks/machine.js'; import { zip } from '../blocks/zip.js'; import { run, dent } from '../blocks/row.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, R = 1.15, D = 1.75, PIT = 1.5;
  // the coil: a tube with a groove between every turn, along a line c(v) → [x, y, h]
  const coil = (S, c, v0, v1, off = 0, r = R) => { const n = Math.round((v1 - v0) / PIT * 9), pr = S.print([0, v0, 1, v1], 24, (g) => { g.fillStyle = 'rgba(28,32,38,.62)'; for (let k = Math.floor((v0 - off) / PIT); k * PIT + off < v1; k++) g.fillRect(0, (k + .5) * PIT + off - .11, 1, .22); }, 'both');
    S.cloth(18, n, (i, j) => { const a = -i / 18 * 2 * PI, v = mix(v0, v1, j / n), q = r * (.86 + .14 * Math.cos((v - off) / PIT * 2 * PI)), [x, y, h] = c(v); return [x + q * Math.cos(a), y, h + q * Math.sin(a)]; }, (i, j) => [i / 18, mix(v0, v1, j / n)], { t: .08, paper: true, fray: 0, wrong: 1, micro: 0, print: pr }); };
  // half a zip lying face down: the tape from the crease at x0 out to the right, and the coil turned phi round the crease
  const half = (S, c, { x0, w, h, y0, y1, phi, off = 0, give = () => 0 }) => { const at = (v) => { const a = phi(v); return [x0 + D * Math.cos(a), v, h + .25 + R * .35 + D * Math.sin(a) * .8]; };
    S.cloth(40, 90, (i, j) => { const v = mix(y0, y1, j / 90), s = i / 40; if (s < .2) { const u = 1 - s / .2, [cx, , ch] = at(v); const k = ss(0, 1, u); return [mix(x0, cx, u * .9), v, mix(h, ch - R * .2, k * u)]; } const x = mix(x0, x0 + w, (s - .2) / .8); return [x, v, h - give(x, v)]; }, (i, j) => [i / 40 * (w + 2), mix(y0, y1, j / 90) - off], { ...c, t: .4, seed: 41, wrong: .97 });
    coil(S, at, y0, y1, off); };
  const ROLLED = .3, UP = 2.35;
  // close up: the coil is rolled up from the tape, all along
  const MM = 31, A = new Studio({ mm: MM, sh: -.3, ky: .62, kz: .85, cx: -1, cy: 1.5, at: [0, 0, 0], reach: 66, soft: 20 }), ca = cloths[kind](1280 / MM), W = 12;
  const roll = (t) => { A.begin(); A.ctx.clearRect(0, 0, 1280, 960); const f = mix(-24, 48, seg(t, .75, 2.85)); A.cloth(90, 90, (i, j) => [mix(-46, W + 1, i / 90), mix(-10, 44, j / 90), .5], (i, j) => [mix(-46, W + 1, i / 90), mix(-10, 44, j / 90)], { ...ca, t: 1, seed: 5 });
    half(A, ca, { x0: 0, w: W, h: 1.25, y0: -10, y1: 44, phi: (v) => mix(ROLLED, UP, ss(f + 11, f - 11, v)) }); A.render(); A.flush(); A.fade(44); return A.out; };
  // the machine: the coil runs up into the groove, and the needle goes down right beside it
  const Z = 1.0, M = await machine({ zoom: Z, up: 8, left: 0, plate: false, foot: 'concealed' }), px = 1280 * Z / 50, om = { ...cloths[kind](px), t: .7 }, r2 = run(M, { go: 3.5, stop: 7.9, n: 19, st: 3, pre: 5 });
  const sew = (t) => { const s = r2(t); M.draw({ ...s.draw, lift: 0, fade: 54, cloth: (give) => { M.S.cloth(100, 110, (i, j) => [mix(-70, W, i / 100), mix(-75, 75, j / 110), -1.35], (i, j) => [mix(-70, W, i / 100), mix(-75, 75, j / 110) - s.feed], { ...om, seed: 5 }); half(M.S, om, { x0: -.75, w: W + .2, h: -.62, y0: -70, y1: 70, off: s.feed, phi: (v) => mix(1.2, UP, ss(-30, -12, v)), give: (x, y) => dent(give, x, y) }); } }); return M.S.out; };
  // from the right side: the slider goes up, the edges meet, and only a seam is left
  const M2 = 104, C = new Studio({ mm: M2, sh: .04, ky: .86, kz: .6, cx: 0, cy: 0, at: [0, 0, 0], reach: 140, soft: 30 }), cc = cloths[kind](1280 / M2), SL = zip(C, { from: -40, to: 60, px: 1280 / M2 });
  const shut = (t) => { C.begin(); C.ctx.clearRect(0, 0, 1280, 960); const ys = mix(-27, 33, seg(t, 8.9, 10.9)), open = (y) => 8.5 * (1 - Math.exp(-(Math.max(0, y - ys - 1) ** 1.35) / 46)), Y0 = -44, Y1 = 46, E = 40;
    for (const s of [-1, 1]) { const half2 = (v) => open(v) + .12; coil(C, (v) => [s * (half2(v) + .55 + .5 * cl(open(v))), v, 1.3], Y0, Y1, s > 0 ? PIT / 2 : 0, .95); C.cloth(90, 110, (i, j) => { const d = 62 * (i / 90) ** 1.6, y = mix(Y0, Y1, j / 110), q = 1 - cl(d / 1.5); return [s * (half2(y) + d), y, 2.6 + .55 * Math.exp(-(((d - 2.2) / 2.2) ** 2)) - 1.1 * (1 - Math.sqrt(1 - q * q))]; }, (i, j) => [s * 62 * (i / 90) ** 1.6, mix(Y0, Y1, j / 110)], { ...cc, t: .8, seed: s < 0 ? 5 : 9, flip: s < 0 }); }
    SL.slider((u, v, h) => [u * .5, ys + (v - ys) * .62, 2.7 + h * .5], ys, -1); C.render(); C.flush(); C.fade(50); return C.out; };
  return { dur: 12, ...scenes([[roll], [sew, 3.0, 3.35], [shut, 8.0, 8.35]]) };
};
