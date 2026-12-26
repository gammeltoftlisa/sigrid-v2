// 99. The elastic is shorter than the cloth. Pinned to it at even points, then stretched until the cloth lies flat, and sewn on with a zigzag while it is held stretched. Let go, it draws the cloth into even gathers.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { bubble, after } from '../blocks/bubble.js'; import close from './sew-elastic-straight-onto-fabric-close.mjs'; import { elastic } from '../blocks/elastic.js'; import { pin } from '../blocks/pin.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, MM = 182, S = new Studio({ mm: MM, sh: .08, ky: .72, kz: 1, cx: 0, cy: 6, at: [0, -20, 0], reach: 150, soft: 38, light: [-.6, -.3, 1.05] }), K = 1280 / MM, c = cloths[kind](K), T = .9, LEN = 144, SHORT = .64, B = 12, n = 480, m = 90, DOWN = 82;
  // sewn along the elastic, from left to right, while all of it is held stretched. The bubble keeps the same time
  const PINS = [0, 1, 2, 3].map((q) => cl(q * LEN / 3, 3, LEN - 3)), M = await close(kind, { LEN, B, PINS }), A0 = 2.75, END = after(M, A0);
  // how high a loop is when a length 1 is drawn together to r: found once, for every r
  const high = (r) => { let a = 0, b = 1; for (let k = 0; k < 24; k++) { const h = (a + b) / 2; let L = 0; for (let i = 0; i < 60; i++) { const s = h * PI * Math.sin(2 * PI * (i + .5) / 60); L += Math.hypot(r, s) / 60; } L > 1 ? b = h : a = h; } return a; };
  const table = (t) => { S.begin(); const x = S.ctx; x.clearRect(0, 0, 1280, 960); const sewn = t > A0, m0 = t - A0, w = sewn ? M.sewn(m0) : 0, free = seg(t, END + .4, END + 2.1), pull = sewn ? 1 - free : seg(t, 1.0, 2.6), r = mix(SHORT, 1, pull), LOOP = LEN / 3, H = sewn ? 0 : high(r) * LOOP, GN = 17, g = sewn ? high(r) * LEN / GN : 0;
    const Y = (j) => mix(0, -DOWN, (j / m) ** 1.25), wide = (y) => mix(r, 1, .8 * ss(-6, -DOWN, y)), X = (s, y) => (s - LEN / 2) * wide(y);
    // before it is sewn the cloth hangs in three loops under the elastic; afterwards it is gathered evenly all along
    const wob = (s, y) => 2 * PI * (s / LEN * GN + .16 * Math.sin(s * .11 + 1) + .02 * Math.sin(y * .06 + s * .05) * ss(-8, -60, y)), h = (s, y) => sewn ? g * (.5 - .5 * Math.cos(wob(s, y))) * mix(.22, mix(1, .34, ss(-24, -DOWN, y)), ss(-B - .5, -B - 9, y)) : H * (.5 + .5 * Math.cos(2 * PI * s / LOOP)) * mix(1, .25, ss(-10, -DOWN, y));
    S.cloth(n, m, (i, j) => { const s = LEN * i / n, y = Y(j); return [X(s, y), y, T / 2 + h(s, y)]; }, (i, j) => [LEN * i / n, Y(j)], { ...c, t: T, seed: 5, flip: false });
    const E = 3, top = (s) => sewn ? g * .22 * (.5 - .5 * Math.cos(wob(s, 0))) + T + .62 : H + T + .62; elastic(S, c, (s, v) => [(s - LEN / 2) * r, -1.2 - B + v * B, top(s)], { from: -E, to: LEN + E, b: B, ribs: 7, rib: .2, t: 1.1, step: .5 });
    const { st, sd } = M, mid = -1.2 - B / 2; for (let k = 0; k < M.n; k++) { const e = Math.min(.96, w / st - k); if (e < .2) break; S.thread([...Array(7)].map((_, i) => { const u = i / 6, v = mix(.04, e, u), s = .5 + (k + v) * st; return [(s - LEN / 2) * r, mid + mix(sd(k), sd(k + 1), v), top(s) + .62 + .4 * Math.sin(PI * u) ** .45]; }), .38); }
    S.render(); S.flush();
    for (const s of PINS) { const out = sewn ? M.gone(s, m0) : 0; if (out >= 1) continue; const [a, b] = S.at((s - LEN / 2) * r, -B * .55, H + T + 1.3), z = K * .8; x.save(); x.translate(a, b); x.rotate(-PI / 2); pin(x, (u, y, hh) => [u * z, -hh], z, { at: -13 + 95 * out, y: 0, into: 4, up: -4, h: 0 }); x.restore(); }
    S.fade(46); bubble(S, M, t, A0, [.5 + w - LEN / 2, mid, T + 1.3]); return S.out; };
  return { dur: END + 3.6, out: S.out, draw: table };
};
