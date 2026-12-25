// 18. The lower blade slips in under the cloth and stays by the table; long cuts along the line. The cloth parts behind the blades.
import { Studio, drawing, INK, seg, mix, cl, ss, hand } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js';
export default async () => {
  const S = new Studio({ mm: 140, sh: .2, ky: .62, kz: 1, cx: -3, cy: 10, at: [0, 0, 0], reach: 115, soft: 60 });
  const d = await (await fetch('/tools/scissors.json')).json(), O = [76, 64], sc = .8;
  // dressmaking shears have handles bent upwards, so that the lower blade runs flat along the table: the drawing's handles, bent a little
  const BEND = 15, ux = 36 / 64.9, uy = -54 / 64.9; const bent = ([x, y]) => { const X = x - O[0], Y = y - O[1], q = BEND * Math.PI / 180 * ss(3, 20, -(X * ux + Y * uy)), c = Math.cos(q), s = Math.sin(q); return [O[0] + X * c - Y * s, O[1] + X * s + Y * c]; };
  for (const k in d) d[k] = d[k].replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g, (_, x, y) => bent([+x, +y]).map((v) => v.toFixed(2)).join(' '));
  // both halves as they are drawn, turned round the screw
  const pts = (s) => s.split('M').filter(Boolean)[0].match(/-?[\d.]+/g).map(Number).reduce((a, v, i) => (i % 2 ? a[a.length - 1].push(v) : a.push([v]), a), []);
  const turn = (P, a) => P.map(([x, y]) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), X = x - O[0], Y = y - O[1]; return [(X * c - Y * s) * sc, -(X * s + Y * c) * sc]; });
  const A = pts(d.sA), B = pts(d.sB), OPEN = -17, SHUT = -.7; const low = (P) => Math.min(...P.map((q) => q[1]));
  const col = (P, x, f) => { let r = null; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[0] <= x) !== (b[0] <= x)) { const h = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); r = r === null ? h : f(r, h); } } return r; };
  // the lower blade's tip and the lowest ring both touch the table
  let ROT = 56, gap = 1e9; for (let r = 50; r < 90; r += .5) { const b = turn(B, r), tip = low(b.filter((q) => q[0] > 8)), ring = Math.min(low(turn(A, r + OPEN)), low(b.filter((q) => q[0] < 0))), g = Math.abs(tip - ring); if (g < gap) { gap = g; ROT = r; } }
  const PB = turn(B, ROT), LIFT = -Math.min(low(PB), low(turn(A, ROT + OPEN))), tipX = Math.max(...PB.map((q) => q[0])) - .6;
  const cross = (a) => { const P = turn(A, ROT + a); for (let x = tipX; x > 4; x -= .25) { const b = col(PB, x, Math.max), u = col(P, x, Math.min); if (u !== null && b !== null && u < b) return x; } return 4; };
  const ca = [...Array(61)].map((_, i) => cross(mix(OPEN, 0, i / 60))), xc = (a) => { const q = cl((a - OPEN) / -OPEN) * 60, i = Math.min(59, q | 0); return mix(ca[i], ca[i + 1], q - i); };
  const ridge = [...Array(201)].map((_, i) => { const x = i / 200 * tipX; return Math.max(0, (col(PB, x, Math.max) ?? 0) + LIFT); }), top = (x) => { if (x > tipX) { const h = ridge[199]; return h * (1 - ss(0, 1, (x - tipX) / (6 + 2.4 * h))); } const q = cl(x / tipX) * 200, i = Math.min(199, q | 0); return mix(ridge[i], ridge[i + 1], q - i); };
  console.log('> rot', ROT, 'lift', LIFT.toFixed(1), 'open', xc(OPEN).toFixed(1), 'shut', xc(SHUT).toFixed(1), 'tip', tipX.toFixed(1));
  // the strokes: shut the blades, then open them again while the hand moves on. The cut never runs ahead of where the edges meet
  const X0 = -49, X1 = 41, Y0 = -36, Y1 = 36, yc = -2, c0 = xc(OPEN), c1 = xc(SHUT), st = c1 - c0, DUR = 10; const n = Math.ceil((X1 - X0 + 2) / st); console.log('> strokes', n);
  const T0 = 1.35, D = [1.7, 1.2, 1.1, 1.1, 1.1, 1.1, 1.1].slice(0, n), key = []; let q = T0; for (let i = 0; i < n; i++) { key.push([q, q + D[i], q + D[i] + .75]); q += D[i] + .85; } const END = key[n - 1][1];
  const N = Math.round(DUR * 60), Q = []; let F = X0, fx = X0; for (let i = 0; i <= N; i++) { const t = i / 60; let a = OPEN, px = X0 - c0 - 1.5 - 78 * (1 - seg(t, .25, T0 - .15));
    key.forEach(([s, m, e], k) => { if (t < s) return; const base = X0 - 1.5 - c0 + k * st; a = mix(OPEN, SHUT, seg(t, s, m)); px = base; if (k < n - 1 && t > m + .05) { a = mix(SHUT, OPEN, seg(t, m + .05, e)); px = Math.min(base + st, Math.max(base, fx - xc(a) - .01)); } });
    if (t > END + .15) px -= 170 * seg(t, END + .15, END + 1.25); fx = Math.max(fx, t <= END ? px + xc(a) : X0); Q.push([a, px, fx]); }
  const at = (t) => { const q = cl(t * 60, 0, N), i = Math.min(N - 1, q | 0), u = q - i; return Q[i].map((v, c) => mix(v, Q[i + 1][c], u)); };
  const half = (s) => { const box = [0, 0, 160, 120]; return S.texture(drawing(box, 13, (g) => { const P = (k) => new Path2D(d[k + s]); g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 1.7; g.stroke(P('s')); g.fillStyle = '#fff'; g.fill(P('s'));
    g.save(); g.clip(P('s')); g.fillStyle = INK; g.fill(P('h')); g.restore(); g.lineWidth = .55; g.stroke(P('l')); g.fillStyle = INK; g.fill(P('w')); g.save(); g.clip(P('s')); g.strokeStyle = '#fff'; g.lineWidth = 1.1; g.stroke(P('g')); g.restore();
    if (s === 'A') { g.fillStyle = '#fff'; g.strokeStyle = INK; g.beginPath(); g.arc(O[0], O[1], 3.2, 0, 7); g.lineWidth = 1.7; g.stroke(); g.fill(); g.lineWidth = .55; g.beginPath(); g.arc(O[0], O[1], 1.9, 0, 7); g.moveTo(74.9, 63.1); g.lineTo(77.1, 64.9); g.stroke(); g.fillStyle = INK; g.fill(new Path2D(d.screw)); } })); };
  const tA = half('A'), tB = half('B'), box = [[0, 120], [160, 120], [160, 0], [0, 0]], uvs = [[0, 1], [1, 1], [1, 0], [0, 0]];
  const board = (tex, a, px, y) => { const c = turn(box, a).map(([x, h]) => [x + px, h + LIFT]); S.board(tex, y, ...c); const I = S.items[S.items.length - 1], v = I.v; I.noshadow = 1; // its shadow would only make the cloth look stained
     uvs.forEach(([a, b], i) => { v[i * 9 + 6] = a; v[i * 9 + 7] = b; }); };
  const nx = 150, ny = 34, t = .65, o = { t, ...cotton(1280 / 140), seed: 5, line: [yc, .42, -1e3, 1] };
  return { dur: DUR, out: S.out, draw(time) { const [a, px, front] = at(time), x = S.ctx; S.begin(); x.clearRect(0, 0, 1280, 960);
    const away = seg(time, END + .9, END + 1.75) * 9;
    // how high the cloth is carried: over the blade in front of the cut, sinking softly behind it, rounded where the two meet
    const carry = (X, side) => { const b = front > X ? front - X + 40 * seg(time, END, END + 1) : 0, lx = X - px, h = lx > 0 ? top(lx) : 0; if (b <= 0) return h; const u = front - px; return top(Math.max(0, u)) * (1 - ss(0, 11 + .9 * cl(u, 0, 40) + (side > 0 ? 5 : 0), b)); };
    const lift = [-1, 1].map((side) => [...Array(nx + 1)].map((_, i) => { const X = mix(X0, X1, i / nx), r = 8 * (1 - ss(6, 20, Math.abs(X - front))); let a = 0, m = 0; for (let k = -6; k <= 6; k++) { const g = 1 + Math.cos(k / 7 * Math.PI); a += g * carry(X + k / 6 * r, side); m += g; } return a / m; }));
    // side -1 is the offcut nearest us, 1 the piece that stays
    const P = (side) => (i, j) => { const v = (j / ny) ** 1.7, X = mix(X0, X1, i / nx), dy = v * (side < 0 ? yc - Y0 : Y1 - yc), b = front > X ? front - X + 40 * seg(time, END, END + 1) : 0, lx = X - px, h = lift[side < 0 ? 0 : 1][i];
      const w = 9 + 1.75 * h, f = Math.max(0, 1 - dy / w), open = b > 0 ? (side < 0 ? .25 + 1.5 * ss(0, 34, b) : .1 + .35 * ss(0, 30, b)) : (side < 0 ? -.04 : 0), k = open * (1 - .75 * ss(0, 30, dy));
      return [X, yc + side * (dy + k) - (side < 0 ? away : 0), t / 2 + h * f * f * (3 - 2 * f)]; };
    const uv = (side) => (i, j) => [mix(X0, X1, i / nx), yc + side * (j / ny) ** 1.7 * (side < 0 ? yc - Y0 : Y1 - yc)];
    const cut = front > X0 + .01 ? front : -1e3, near = P(-1), nuv = uv(-1); S.cloth(nx, ny, (i, j) => near(i, ny - j), (i, j) => nuv(i, ny - j), { ...o, line: [yc, .42, cut, 1] }); S.cloth(nx, ny, P(1), uv(1), { ...o, line: [yc, .42, cut, 1] });
    if (px > -150) { board(tB, ROT, px, yc + .12); board(tA, ROT + a, px, yc - .12); }
    S.render(); S.flush(); S.fade(26); } };
};
