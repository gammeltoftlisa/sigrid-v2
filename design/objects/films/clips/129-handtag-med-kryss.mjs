// 129. The end of a strap is folded in under itself and laid on the cloth. A square is sewn through all of it and then a cross, in one go without lifting the needle away.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, needleAt, pace } from '../blocks/machine.js';
export default async () => {
  const zoom = .56, M = await machine({ zoom, up: 13, left: 0, plate: false }), { S } = M, DUR = 10, px = 1280 / 90, W2 = 17, L = 25, TOP = 2.7, Q = 11.5, Y0 = -4, o = { t: 1.1, ...cotton(px) }, GO = 2.75, rim = S.print([-W2, -L, W2, 130], 10, (g) => { g.lineWidth = .5; g.globalAlpha = .3; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * (W2 - .2), -L); g.lineTo(e * (W2 - .2), 130); g.stroke(); } }), END = 8.05;
  // the way of the seam: round the square, over to the opposite corner, along one side and over again
  const cy = Y0 + L / 2, C = [[-Q, cy - Q], [Q, cy - Q], [Q, cy + Q], [-Q, cy + Q]], way = [0, 1, 2, 3, 0, 2, 3, 1], stops = [[...C[0]]]; for (let i = 1; i < way.length; i++) { const a = C[way[i - 1]], b = C[way[i]], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4.65); for (let k = 1; k <= n; k++) stops.push([mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]); }
  const N = stops.length - 1, p = pace((t) => (.35 + .65 * ss(0, .6, t)) * (1 - .6 * ss(END - GO - .6, END - GO, t)), END - GO, N);
  S.view.sh = -.12; S.view.ky = .78; return { dur: DUR, out: S.out, draw(t) { const w = seg(t, .8, 2.1), lift = 5 * Math.sin(Math.PI * w), fo = mix(-L - 3, 0, w), c = p(cl(t - GO, 0, END - GO)) + .5 * ss(GO - .3, GO, t) + .5 * ss(END, END + .25, t), r = .8, R = Math.PI * r;
    // half a turn takes the needle down into the first corner; from then on every whole turn is a stitch
    const k = cl(c - .5, 0, N), i = Math.min(N - 1, Math.floor(k)), f = ss(.24, .76, k - i), at = [mix(stops[i][0], stops[i + 1][0], f), mix(stops[i][1], stops[i + 1][1], f)], done = cl(Math.floor(c - .5 + .5 - M.uE + .5), 0, N);
    const high = 90 * (1 - seg(t, 1.8, GO - .28)) + 95 * seg(t, END + .3, END + 1);
    M.draw({ needle: needleAt(c), high, only: [at[0], at[1], TOP - .1], fade: 60, cloth: () => { S.cloth(40, 40, (i, j) => [mix(-90, 90, i / 40), mix(-120, 130, j / 40), -.6], (i, j) => [mix(-90, 90, i / 40), mix(-120, 130, j / 40)], { ...o, seed: 21 });
      // the end is tucked in under: the fold runs away from us till it lies in its place, the rest away from us and out of the picture
      S.cloth(16, 150, (u, j) => { const s = mix(-L, 130, j / 150), x = mix(-W2, W2, u / 16), h0 = mix(.55, TOP - .55, w) + lift * (1 - ss(6, 60, s - fo)) * ss(-L - 3, -L + 6, fo); if (s >= fo) return [x, Y0 + s, h0]; const th = Math.min(fo - s, R) / r; return [x, Y0 + fo - r * Math.sin(th) + Math.max(0, fo - s - R), h0 - r + r * Math.cos(th)]; }, (u, j) => [mix(-W2, W2, u / 16) + 200, mix(-L, 130, j / 150)], { ...o, t: 1.2, seed: 33, flip: true, print: rim }); },
      stitches: stops.slice(0, done).map((s, n) => [s, stops[n + 1], 0, TOP + .25]), last: t > GO ? [...stops[done], 95 * seg(t, END + .3, END + 1)] : null }); } };
};
