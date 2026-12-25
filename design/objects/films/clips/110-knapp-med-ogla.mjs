// 110. A button with a loop underneath. The loop stands along the marked buttonhole line. The needle comes up in front of it and goes down through it, a few times and close together.
import { Studio, seg, mix, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { notions, smooth } from '../blocks/notion.js'; import { stab } from '../blocks/stab.js';
export default async (kind = 'cotton') => {
  const MM = 66, S = new Studio({ mm: MM, sh: .06, ky: .5, kz: .87, cx: 2, cy: 10.5, at: [0, 0, 0], reach: 100, soft: 24 }), c = cloths[kind](1280 / MM), T = 1.2, N = notions(S), R = 9, PI = Math.PI, r = .62, LW = 4;
  const line = S.print([-60, -46, 64, 74], 14, (g) => { g.strokeStyle = 'rgba(90,97,106,.75)'; g.lineWidth = .55; g.setLineDash([2.4, 1.7]); g.beginPath(); g.moveTo(-17, 0); g.lineTo(17, 0); g.stroke(); });
  return { dur: 9.6, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const set = seg(t, 7.2, 7.9), lift = 2.6 * (1 - set), dome = T + 5.6 + lift;
    S.cloth(150, 110, (i, j) => { const x = mix(-60, 64, i / 150), y = mix(-46, 74, j / 110); return [x, y, T / 2 - .3 * Math.exp(-(x * x + y * y) / 9)]; }, (i, j) => [mix(-60, 64, i / 150), mix(-46, 74, j / 110)], { ...c, t: T, seed: 5, print: line });
    // the loop: wire that comes down out of the button, round and up again, along the line
    const base = T + r + .12, map = (x, y, h) => [x, y, dome + h], hi = dome + .6; N.wire(smooth([[-LW + .3, 0, hi], [-LW, 0, mix(base, hi, .55)], [-LW * .72, 0, base + .9], [0, 0, base], [LW * .72, 0, base + .9], [LW, 0, mix(base, hi, .55)], [LW - .3, 0, hi]], .3), r);
    N.round(map, [[0, 4.4], [R * .3, 4.2], [R * .6, 3.4], [R * .85, 2.1], [R * .97, .9], [R, .3], [R * .96, 0], [0, 0]]); N.ring(map, R * .99, .35, 1.1);
    for (const [k, a, b] of [[.9, -1.1, .1], [.8, -1, -.1], [.7, -.9, -.25]]) S.thread([...Array(20)].map((_, i) => { const q = mix(a, b, i / 19), h = 4.45 * Math.sqrt(1 - (k * .985) ** 2); return map(R * k * Math.cos(q), R * k * Math.sin(q), h + .12); }), N.lw(.5));
    // each stitch comes up in front, goes over the wire at the bottom of the loop and down behind
    const X = [-1.35, -.45, .45, 1.35], fr = (k) => [X[k], -1.7, T], bk = (k) => [X[k] * .92, 1.6, T], lay = (k) => (u) => { const a = PI * u, p = fr(k), q = bk(k); return [mix(p[0], q[0], u), mix(p[1], q[1], u) * (1 - .15 * Math.sin(a)), T + (u < .03 || u > .97 ? -.6 : 0) + (base + r + .4 - T) * Math.sin(a) ** .55]; };
    S.thread([...Array(33)].map((_, i) => lay(0)(i / 32)), .4); const evs = []; let q = .75; for (let k = 1; k < 4; k++) { evs.push({ p: bk(k), dir: [.02, .52, -.85], t: [q, q + .42, q + .84, q + 1.36], lay: lay(k), side: [.45, -1] }); if (k < 3) evs.push({ p: fr(k + 1), up: true, dir: [.25, -.5, .8], t: [q + 1.36, q + 1.38, q + 1.85, q + 2.15], rest: [[23, -12, 30], [.62, -.25, .7]] }); q += 2.15; }
    const F = stab(S, evs, t, { from: fr(1), rest: [[23, -12, 30], [.62, -.25, .7]], F: 36, LEN: 28 }); F.threads(); S.render(); S.flush(); F.needle(); S.fade(44); } };
};
