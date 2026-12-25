// 72. The wrong side is up. The strip is folded in half, pressed and opened: now the middle shows. Both edges are folded in to it and pressed, it is folded in half again, and the open edge is sewn.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths, cotton } from '../engine/cloths.js'; import { tool } from '../blocks/tool.js'; import { scenes } from '../blocks/scenes.js'; import machine, { ND, ST, T as MT, needleAt, fedAt, pace } from '../blocks/machine.js';
export default async (kind = 'cotton') => {
  const MM = 210, S = new Studio({ mm: MM, sh: .3, ky: .6, kz: 1, cx: 14, cy: 4, at: [0, 0, 0], reach: 190, soft: 40 }), c = cloths[kind](1280 / MM), T = c.t * 1.12, iron = await tool(S, 'iron'), W = 80, Q = W / 4 + .7, Y0 = -72, Y1 = 84, ny = 60, PI = Math.PI;
  // points along the strip's width, close together where it bends; from the middle of its left half out to both edges
  const at = [-W / 2]; for (let s = -W / 2; s < W / 2 - .01; ) { s = Math.min(W / 2, s + ([-Q, 0, Q].some((f) => Math.abs(s - f) < 9) ? .45 : 1.6)); at.push(s); } const mid = at.reduce((b, s, i) => (Math.abs(s + 10) < Math.abs(at[b] + 10) ? i : b), 0);
  // folds: [where, how far turned, how round]
  const walk = (folds) => { const P = new Array(at.length); P[mid] = [at[mid], T / 2]; for (const dir of [1, -1]) { let x = at[mid], h = T / 2, s = at[mid]; for (let i = mid + dir; i >= 0 && i < at.length; i += dir) { const d = Math.abs(at[i] - s), m = Math.max(1, Math.ceil(d / .3)); for (let k = 0; k < m; k++) { const p = s + dir * (k + .5) / m * d; let a = 0; for (const [f, turn, r] of folds) if ((f - at[mid]) * dir > 0) { const L = PI * r; a += turn * cl(((p - f) * dir + L / 2) / L); } x += dir * Math.cos(a) * d / m; h += Math.sin(a) * d / m; } s = at[i]; P[i] = [x, h]; } } return P; };
  const dip = (u, r, gap, fl) => u * PI + ss(.7, 1, u) * Math.asin(cl((2 * r - gap) / Math.max(4, fl - PI * r / 2), 0, .9));
  const PR = [[1.75, .55], [4.7, .5]], press = (t, [a, st]) => 1 - seg(t, a - .5, a) + seg(t, a + st, a + st + .5), flat = (t, [a]) => seg(t, a - .05, a + .3);
  const table = (t) => { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const f1 = flat(t, PR[0]), f2 = flat(t, PR[1]), rows = [];
    for (let j = 0; j <= ny; j++) { const late = j / ny * .07, up = seg(t, .7 + late, 1.35 + late), open = seg(t, 2.6 + late, 3.25 + late), again = seg(t, 5.55 + late, 6.45 + late), eL = seg(t, 3.25 + late, 3.85 + late), eR = seg(t, 3.6 + late, 4.2 + late);
      // once pressed the middle keeps a soft crease when it is opened
      const m = open < 1 && again === 0 ? up * (1 - .955 * open) : Math.max(.045, again), r0 = again > 0 ? mix(mix(3, 6, Math.sin(PI * again)), 1.62 * T, ss(.6, 1, again)) : mix(mix(8, 3, ss(.5, 1, up)), .55 * T, f1) + 1.2 * open * (1 - open), g0 = again > 0 ? 3.1 * T : 1.04 * T;
      const e = (u) => { const r = mix(mix(6, 2.4, ss(.5, 1, u)), .54 * T, f2); return [dip(u, r, 1.04 * T, Q), r]; }, [aL, rL] = e(eL), [aR, rR] = e(eR);
      const P = walk([[-Q, aL, rL], [0, m < .5 && open > .5 ? m * PI : dip(m, r0, g0, W / 2), r0], [Q, aR, rR]]); rows.push(P.map(([x, h]) => [x, mix(Y0, Y1, j / ny), Math.max(T / 2, h)])); }
    S.cloth(at.length - 1, ny, (i, j) => rows[j][i], (i, j) => [at[i], mix(Y0, Y1, j / ny)], { ...c, seed: 5, flip: true });
    PR.forEach((p, k) => { const a = press(t, p); if (t > p[0] - .55 && a < 1) iron.put(-30, (k ? -42 : -46) + 215 * a, 2 * T + 60 * a, [20, 98.5], .92); }); S.render(); S.flush(); S.fade(40); return S.out; };
  // at the machine: the fold is to the left, the two folded edges to the right, and the seam runs close to them
  const M = await machine({ zoom: .8, up: 12, left: 14 }), ms = M.S, N = 9, GO = 7.35, STOP = 9.05, H = 4 * .8, EDGE = 3, WD = 17, ph = pace((s) => ss(0, .3, s) * (1 - .6 * ss(STOP - GO - .5, STOP - GO, s)), STOP - GO, N), o = { t: .8, ...cotton(1280 / 62) };
  const sew = (t) => { const k = ph(cl(t - GO, 0, STOP - GO)), feed = fedAt(k) * ST, y = (q) => ND + feed - q * ST, done = M.laid(k);
    M.draw({ needle: needleAt(k), lift: 0, cloth: (give) => { const lay = (l, x0, x1) => ms.cloth(50, 90, (i, j) => { const u = i / 50, x = mix(x0, x1, u), v = mix(-75, 75, j / 90), rim = .5 * (1 - Math.sqrt(1 - (1 - cl((x1 - x) / 1.2)) ** 2)) * (l % 2 ? -1 : 1); return [x, v, -H + .4 + l * .8 + rim - .4 * give * (l === 3) * Math.exp(-(x * x + (v - ND) ** 2) / 1.5)]; }, (i, j) => [mix(x0, x1, i / 50), mix(-75, 75, j / 90) - feed], { ...o, seed: 5 + 8 * l, flip: l === 1 || l === 2 }); lay(0, EDGE - WD, EDGE); lay(1, EDGE - WD + 1, EDGE); lay(2, EDGE - WD + 1, EDGE); lay(3, EDGE - WD, EDGE); },
      stitches: [...Array(done + 10)].map((_, i) => [[0, y(i - 10)], [0, y(i - 9)]]), last: [0, Math.min(ND + ST, y(done))] }); return ms.out; };
  const all = scenes([[table], [sew, 6.8, 7.3]]); return { dur: 10, out: all.out, draw: all.draw };
};
