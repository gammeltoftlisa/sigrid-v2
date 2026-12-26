// The close-up only: shown in the bubble of the clip with the same number. sewn(t): how far the seam has come, mm, so that the big view keeps the same time.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, needleAt, softAt as fedAt } from '../blocks/machine.js';
// the seam in the cloth's own mm, x from the right edge: it starts below the opening, goes round by way of the near edge and stops above the opening
export const PATH = [[-5, -27.5], [-5, -50], [-120, -50], [-120, 50], [-5, 50], [-5, 27.5]], STEP = 5.2, LEGS = PATH.slice(1).map((b, i) => { const a = PATH[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, l, n: Math.round(l / STEP), dir: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; });
export default async (kind = 'cotton') => {
  const PI = Math.PI, Z = .6, M = await machine({ zoom: Z, up: 6, left: 0, plate: false }), T = .8, o = { ...cloths[kind](1280 * Z / 50), t: T }, f = { ...cloths.lining(1280 * Z / 50), t: T }, RATE = 5, TURN = .95, GO = 1.2, S = M.S;
  // each leg: from when to when. In a corner the needle stays down, the foot goes up and the cloth turns
  let at = GO; for (const g of LEGS) { g.t0 = at; g.t1 = at + g.n / RATE + .25; at = g.t1 + TURN; } const STOP = LEGS[4].t1;
  // turns of the needle on a leg, easing in and out; it ends with the needle down where the cloth is to turn
  const state = (t) => { let i = 0; while (i < 4 && t > LEGS[i].t1 + TURN) i++; const g = LEGS[i], d = g.t1 - g.t0, e = .3, q = cl(t - g.t0, 0, d), k = (q < e ? q * q / 2 / e : q > d - e ? d - e - (d - q) ** 2 / 2 / e : q - e / 2) / (d - e) * g.n, turn = i < 4 ? seg(t, g.t1 + .22, g.t1 + TURN - .22) : 0; return { i, g, k, turn, feed: Math.min(1, fedAt(k) / g.n) * g.l }; };
  const where = (t) => { const { g, feed } = state(t); return [g.a[0] + g.dir[0] * feed, g.a[1] + g.dir[1] * feed]; };
  const marks = S.print([-125, -55, 0, 55], 8, (x) => { x.lineWidth = 1; x.lineCap = 'round'; x.globalAlpha = .85; for (const y of [-27.5, 27.5]) { x.beginPath(); x.moveTo(-9, y); x.lineTo(-1, y); x.stroke(); } }, true);
  const draw = (t) => { const { i, g, k, turn } = state(t), next = LEGS[i + 1], [nx, ny] = where(t), a0 = Math.atan2(-g.dir[0], -g.dir[1]), a1 = next ? Math.atan2(-next.dir[0], -next.dir[1]) : a0; let da = a1 - a0; while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI; const a = a0 + da * turn, C = Math.cos(a), N = Math.sin(a);
    // the way the seam goes is always towards us under the foot
    const put = (X, Y) => { const x = X - nx, y = Y - ny; return [x * C - y * N, ND + x * N + y * C]; }, up = turn > 0 || i < 4 && t > g.t1 ? seg(t, g.t1 + .02, g.t1 + .24) * (1 - seg(t, g.t1 + TURN - .24, g.t1 + TURN - .02)) : 0, corner = i < 4 && t > g.t1, done = corner ? g.n : M.laid(k), q = [];
    LEGS.forEach((l, j) => { const m = j < i ? l.n : j === i ? done : 0, w = (e) => put(mix(l.a[0], l.b[0], e / l.n), mix(l.a[1], l.b[1], e / l.n)); for (let e = 0; e < m; e++) { const A = w(e), B = w(e + 1); if (Math.hypot(...A) < 90) q.push([A, B, .1, .12]); } });
    const e = done / g.n, from = put(mix(g.a[0], g.b[0], e), mix(g.a[1], g.b[1], e));
    M.draw({ needle: corner ? 0 : i && k < .5 ? needleAt(k < .5 ? .5 : k) : needleAt(k), lift: 5 * (1 - seg(t, .5, 1.05) + seg(t, STOP + .1, STOP + .5)) + 4.2 * up, fade: 60, cloth: (give) => { const sheet = (h, d) => (u, v) => { const [x, y] = put(mix(-125, 0, u / 110) - d, mix(-55, 55, v / 100) - d); return [x, y, h - .5 * give * (h > -T) * Math.exp(-(x * x + (y - ND) ** 2) / 1.5)]; }, uv = (u, v) => [mix(-125, 0, u / 110), mix(-55, 55, v / 100)]; S.cloth(110, 100, sheet(-1.5 * T - .03, .4), uv, { ...f, seed: 9 }); S.cloth(110, 100, sheet(-T / 2, 0), uv, { ...o, seed: 21, flip: true, print: marks }); }, stitches: q, last: corner ? null : from }); return S.out; };
  return { dur: STOP + .6, GO, STOP, out: S.out, draw, where, state };
};
