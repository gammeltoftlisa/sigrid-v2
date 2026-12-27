// Toiletry bag, step 4 (Tilda 1, Fig A). Both outer pieces lie right side up, the print standing. The near one is turned half way round, so its foot meets the other's,
// then goes over like a page: right sides together. Pinned along the shared long edge, sewn 6 mm in, each pin out just before the needle.
// node render.mjs toiletry-bag/join-the-outer-pieces:M …  (S, M, L)
import { seg, mix, cl, ss } from '../../engine/engine.js'; import { LIN, PI, desk, flatPin } from '../../blocks/flow.js'; import { drape } from '../../blocks/drape.js'; import { BAG, SEAM, VIEW, sprigs, pinsFor } from '../../blocks/toiletry-bag.js'; import { sewing, run, row } from '../../blocks/sew.js';
export default async (size = 'M') => { const { w, h } = BAG[size], X = w / 2, Q = w / 318, T = 1.6 * Math.sqrt(Q), F = desk('cotton', { mm: 640 * Q, at: [0, 0, 0], ...VIEW }), SW = await sewing(), prints = new Map([F.S, F.Z].map((S) => [S, sprigs(S, w, h, S === F.S ? 4 / Q : 6)]));
  F.S.view.reach = 420 * Q; F.S.sun();
  const TURN = [.9, 3.3], OVER = [3.8, 6], P0 = 6.8, { x: XS, order } = pinsFor(w), when = []; order.forEach((n, i) => { when[n] = P0 + (i < 3 ? i * .9 : 1.8 + (i - 2) * .62); });
  const E = Math.max(...when) + .5, R = run(w - 2, { t0: E + 1, v: 44 * Q, st: 4.6 * Math.sqrt(Q) }), SEW = [E + 1, R.END], way = (s) => [-X + 1 + s, SEAM, 2.08 * T], at = (t) => -X + 1 + R.at(t), out = (n) => n ? R.when(XS[n] + X - 22 * Q) - .3 : SEW[0] - .6;
  // the near piece: u across, v up its own print. Turned about its middle, lifted clear, the corners a moment behind; then over
  const top = (t, u, v) => { if (t >= OVER[1]) return [-u, v, 1.55 * T]; const du = u, dv = v - h / 2, r = Math.hypot(du, dv) / Math.hypot(X, h / 2), a = PI * seg(t - .1 * r, TURN[0], TURN[1] - .1), up = Math.sin(PI * seg(t, TURN[0], TURN[1])) ** .7, gap = mix(26, 8, seg(t, ...TURN)), c = Math.cos(a), s = Math.sin(a), p = [du * c - dv * s, -gap - h / 2 + du * s + dv * c, T / 2 + Q * up * (34 - 15 * r * r)];
    const k = seg(t, ...OVER); if (k <= 0) return p; const q = drape(p, [0, 1], mix(-h - 30, -4, k), Q * 26 * Math.sin(PI * k ** .8) ** .7 + .56 * T, { u: k, v0: -X, v1: X, lead: 8, T }); return [q[0], q[1], q[2] + (1.05 * T) * ss(.05, .3, k)]; };
  const lay = (t) => (S, look, fine) => { const n = fine ? 200 : 120, m = fine ? 120 : 84, U = (i) => mix(-X, X, i / n), V = (j) => mix(0, h, j / m), o = { ...look, t: T, print: prints.get(S) };
    S.cloth(n, m, (i, j) => [U(i), V(j), T / 2], (i, j) => [U(i) + X, V(j)], { ...o, seed: 5 });
    S.cloth(n, m, (i, j) => top(t, U(i), V(j)), (i, j) => [U(i) + X, V(j)], { ...o, seed: 21 });
    row(S, way, R, t, { r: fine ? .36 : .6 * Q }); };
  const pins = (t) => (S, k) => { XS.forEach((x, n) => flatPin(S, [x, 0, 2.05 * T], [0, 1], seg(t, when[n] - .45, when[n] + .1, LIN) * (1 - seg(t, out(n), out(n) + .4, LIN)), { k: S === F.S ? k * Math.sqrt(Q) : k })); if (S === F.Z && t > SEW[0] - .7) SW.on(S, way, R, t); };
  const last = (t) => { let x = XS[0]; order.forEach((n, i) => { if (i) x = mix(x, XS[n], seg(t, when[order[i - 1]] + .1, when[n] - .16)); }); return x; };
  return { dur: SEW[1] + 2.8, out: F.S.out, draw(t) { const z = seg(t, 4.1, 6.3), a = seg(t, SEW[0] - .9, SEW[0] - .4), open = seg(t, 6, 6.5) * (1 - seg(t, SEW[1] + .4, SEW[1] + .9)), x = mix(last(t), cl(at(t), -X + 4, X - 4), a);
    Object.assign(F.S.view, { mm: Q * mix(640, 440, z), cx: Q * mix(0, 22, z), cy: Q * mix(-46, 82, z) }); return F.frame({ draw: lay(t), over: pins(t), open, spot: [x, mix(5, SEAM, a), 2 * T], shows: [['same', 1]] }); } }; };
