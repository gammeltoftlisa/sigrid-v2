// 92. Seen from the end. The binding's first fold is opened and it is laid right side down along the edge. Sewn in the fold, turned up over the edge and round it, and stitched from the right side: the raw edges are inside.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND } from '../blocks/machine.js'; import { scenes } from '../blocks/scenes.js'; import { binding } from '../blocks/binding.js'; import { run, dent } from '../blocks/row.js';
export default async (kind = 'cotton') => {
  const MM = 74, PI = Math.PI, S = new Studio({ mm: MM, sh: .34, ky: .42, kz: 1, cx: -10, cy: 17, at: [0, 20, 0], reach: 90, soft: 30, light: [-.5, -.35, .9] }), T = .95, Q = 9, c = { ...cloths[kind](1280 / MM), t: T }, B = binding(Q, T), DEEP = 62, n = 150;
  const end = (t) => { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const wrap = t > 4.8, a1 = wrap ? PI * seg(t, 5.7, 7.0) : 0, a2 = wrap ? PI * seg(t, 6.5, 7.9) : 0, up = wrap ? 13 * seg(t, 5.55, 6.5) * (1 - seg(t, 7.2, 8.1)) : 0, base = (wrap ? 2.35 * T * seg(t, 5.6, 6.4) : 0) + up, low = (u) => base * (1 - ss(12, 62, u));
    S.cloth(90, 40, (i, j) => { const u = mix(95, 0, i / 90); return [-u, DEEP * j / 40, low(u) + T / 2]; }, (i, j) => [i, DEEP * j / 40], { ...c, seed: 21 });
    const open = 1 - seg(t, .8, 1.55), down = seg(t, 1.3, 2.3), P = wrap ? B.path(a1, a2) : B.path(PI * open, 0, PI, { hold: true }), dx = wrap ? 0 : 9 * (1 - down), dh = wrap ? base + T : T + 15 * (1 - down);
    S.cloth(n, 40, (i, j) => [-P[i][0] + dx, DEEP * j / 40 + (dx ? 0 : 0), P[i][1] + dh], (i, j) => [P[i][2], DEEP * j / 40], { ...c, seed: 5 });
    const row = (u, h) => { for (let y = .6; y < DEEP - 3; y += 3.1) S.thread([...Array(9)].map((_, i) => { const e = i / 8; return [-u, y + 3.1 * (.06 + .88 * e), h + .42 * Math.sin(PI * e) ** .45]; }), .24); };
    if (wrap && a1 < 1.4) row(Q - .3, base + 2 * T); if (t > 9.6) row(Q - 1.4, base + 3.2 * T + .02);
    S.render(); S.flush(); S.fade(44); return S.out; };
  // at the machine: the edge is to the right, the needle in the open fold
  const Z = .74, M = await machine({ zoom: Z, up: 8, left: 2, plate: false }), tm = .75, q = 8, b = binding(q, tm), om = { ...cloths[kind](1280 * Z / 50), t: tm }, one = run(M, { go: 3.1, stop: 4.85, n: 8, st: 3.6, pre: 14 }), two = run(M, { go: 8.55, stop: 9.75, n: 6, st: 3.6, pre: 14 });
  const flat = b.path(0, 0), done = b.path(PI, PI), Y = 110, SEW = q - 1.4;
  const sew = (r, P, x0, hs) => (t) => { const s = r(t); M.draw({ ...s.draw, lift: 0, fade: 54, cloth: (give) => { M.S.cloth(80, 90, (i, j) => [mix(x0 - 90, x0, i / 80), mix(-Y, Y, j / 90), -hs + tm / 2], (i, j) => [i, mix(-Y, Y, j / 90) - s.feed], { ...om, seed: 21 }); M.S.cloth(140, 90, (i, j) => { const p = P[Math.round(i / 140 * 150)], x = x0 - p[0], y = mix(-Y, Y, j / 90); return [x, y, p[1] + tm - hs - dent(give, x, y) * (p[1] > 0) - (r === one ? .22 * Math.exp(-((x / .5) ** 2)) : 0)]; }, (i, j) => [P[Math.round(i / 140 * 150)][2], mix(-Y, Y, j / 90) - s.feed], { ...om, seed: 5 }); } }); return M.S.out; };
  const all = scenes([[end], [sew(one, flat, q, 2 * tm), 2.5, 2.85], [end, 5.0, 5.35], [sew(two, done, SEW, 3.15 * tm), 8.1, 8.45], [end, 9.85, 10.2]]); return { dur: 12, out: all.out, draw: all.draw };
};
