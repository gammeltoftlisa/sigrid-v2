// Small things that are sewn on, white with ink lines like their tiles, as real shapes in the room: a button, the two halves of a snap, wire (hooks and eyes, a button's loop).
// map(x, y, h) puts a point of the thing in the room, mm, with its underside at h = 0. Use: const N = notions(S); N.button(map, { R }); N.wire(points, r)
import { mix, ss, INK } from '../engine/engine.js';
const TAU = 2 * Math.PI, HARD = { t: .06, paper: true, fray: 0, wrong: 1, micro: 0 };
export const notions = (S) => { const lw = (k = 1) => .0019 * S.view.mm * k, made = {}, face = (key, R, paint) => made[key] ||= S.print([-R, -R, R, R], 1000 / (2 * R), paint, 'both');
  const ring = (map, r, h, k = 1, [cx, cy] = [0, 0], n = 72) => S.thread([...Array(n + 1)].map((_, i) => map(cx + r * Math.cos(i / n * TAU), cy + r * Math.sin(i / n * TAU), h)), lw(k));
  // a round body from its profile [[r, h], …], from the middle out and down
  const round = (map, prof, print) => S.cloth(80, prof.length - 1, (i, j) => { const a = -i / 80 * TAU, [r, h] = prof[j]; return map(r * Math.cos(a), r * Math.sin(a), h); }, (i, j) => { const a = -i / 80 * TAU, r = prof[j][0]; return [r * Math.cos(a), r * Math.sin(a)]; }, { ...HARD, print });
  // pen strokes that follow the rim, thicker towards the side away from the light
  const strokes = (g, r0, r1, a0, a1, n, w) => { for (let i = 0; i < n; i++) { const r = mix(r0, r1, (i + .5) / n), q = .16 * ((i * 7) % 5) / 5; g.lineWidth = w * (.5 + .7 * ((i * 3) % 4) / 4); g.beginPath(); g.arc(0, 0, r, a0 + q, a1 - .14 * ((i * 5) % 4) / 4); g.stroke(); } };
  const pit = (g, x, y, r) => { g.fillStyle = INK; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  // a button with holes at the given places; H: how thick it is
  const button = (map, { R = 10, H = 2.3, holes = [[-1.9, -1.9], [1.9, -1.9], [1.9, 1.9], [-1.9, 1.9]], hole = .85, dish = .7 } = {}) => { const e = R * .7;
    round(map, [[0, H - dish], [e * .7, H - dish], [e * .9, H - dish * .7], [e, H - .12], [e * 1.06, H], [R - .5, H], [R - .15, H - .12], [R, H - .5], [R, H * .5], [R, .4], [R - .4, 0], [0, 0]], face('b' + R + holes.length, R, (g) => { g.strokeStyle = INK; strokes(g, e * .86, e * .97, -1.9, .5, 4, .1); strokes(g, R * .8, R * .95, -1.2, .25, 5, .1); strokes(g, e * .5, e * .8, 2.1, 3.3, 4, .07); for (const [x, y] of holes) pit(g, x, y, hole); }));
    ring(map, e * 1.02, H - .02, .6); ring(map, R - .05, H - .12, 1); ring(map, R, .2, 1); };
  // a snap: the ball half or the socket half, with four holes near its rim
  const snapHoles = (R) => [1, 3, 5, 7].map((k) => [R * .7 * Math.cos(k * TAU / 8), R * .7 * Math.sin(k * TAU / 8)]);
  const snap = (map, ball, { R = 6 } = {}) => { const pr = face((ball ? 'k' : 's') + R, R, (g) => { g.strokeStyle = INK; strokes(g, R * .82, R * .95, -1.7, .3, 3, .09); strokes(g, R * .42, R * .5, -2.6, .1, 2, .09); for (const [x, y] of snapHoles(R)) pit(g, x, y, R * .12); if (!ball) pit(g, 0, 0, R * .2); });
    round(map, ball ? [[0, 2.7], [.7, 2.65], [1.15, 2.4], [1.3, 2], [1.12, 1.5], [1.15, .9], [R * .4, .8], [R - .4, .6], [R, .3], [R, 0]] : [[0, .5], [R * .2, .6], [R * .22, 1.5], [R * .4, 1.45], [R * .47, .9], [R * .55, .75], [R - .4, .6], [R, .3], [R, 0]], pr);
    ring(map, R, .25, 1); if (ball) { ring(map, 1.3, 2, .8); ring(map, 1.14, .92, .7); } else { ring(map, R * .22, 1.5, .8); ring(map, R * .45, 1.1, .7); } };
  // round wire: a white tube with its ink outline just behind it as we see it
  const wire = (pts, r = .5, k = 1) => { const { sh, ky, kz } = S.view, l = Math.hypot(sh * kz, kz, ky), o = lw(k) * 2, back = [-sh * kz / l * r, kz / l * r, -ky / l * r]; S.thread(pts.map((p) => p.map((v, c) => v + back[c])), r + o, { twist: .0001 }); let X0 = null;
    const F = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = b.map((v, c) => v - a[c]), m = Math.hypot(...d) || 1, T = d.map((v) => v / m), up = X0 || (Math.abs(T[2]) > .9 ? [1, 0, 0] : [0, 0, 1]), q = up[0] * T[0] + up[1] * T[1] + up[2] * T[2], x = up.map((v, c) => v - T[c] * q), xl = Math.hypot(...x) || 1; X0 = x.map((v) => v / xl); return [X0, [T[1] * X0[2] - T[2] * X0[1], T[2] * X0[0] - T[0] * X0[2], T[0] * X0[1] - T[1] * X0[0]]]; });
    S.cloth(14, pts.length - 1, (i, j) => { const a = i / 14 * TAU, [x, y] = F[j]; return pts[j].map((v, c) => v + r * (x[c] * Math.cos(a) + y[c] * Math.sin(a))); }, (i, j) => [i, j], HARD); };
  return { button, snap, wire, ring, round, snapHoles, lw }; };
// a smooth line through points in the room, about step mm apart
export const smooth = (P, step = .35) => { const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(2, Math.ceil(Math.hypot(...b.map((v, k) => v - c[k])) / step)); for (let j = 0; j < n; j++) { const t = j / n; out.push([0, 1, 2].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } } out.push(P[P.length - 1]); return out; };
