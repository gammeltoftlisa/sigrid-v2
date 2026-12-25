// 57. The hem's edge is rolled back. The needle takes one thread of the outer cloth, then a stitch in the hem, in turn. The edge is laid down over the stitches, and on the right side hardly anything shows.
import { Studio, seg, mix, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { pits, rounds, flat } from '../blocks/hand.js'; import { fresh } from '../blocks/stab.js'; import { drape } from '../blocks/drape.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => {
  const MM = 100, S = new Studio({ mm: MM, sh: .1, ky: .8, kz: 1, cx: 0, cy: 2, at: [0, 0, 0], reach: 110, soft: 26 }), c = cloths[kind](1280 / MM), T = 1, HEM = -30, R1 = .56 * T, R2 = 1.3, FLAP = 6.5, PI = Math.PI;
  // the cloth's own way seen from the end: flat, up round the hem's fold, back over itself, and the edge rolled towards us. a: how far it is rolled
  const S1 = 100, ends = (a, back) => { const s0 = back, s1 = s0 + PI * R1, s2 = s1 + (-HEM - 6), s3 = s2 + PI * R2, tot = s3 + FLAP, P = []; let y = HEM + back, h = T / 2, th = PI; const n = 900; for (let i = 0; i <= n; i++) { const s = i / n * tot; P.push([y, h, s]); const d = tot / n; if (s > s0 && s < s1) th -= PI / (PI * R1) * d; else if (s >= s2 && s < s3) th += a * PI / (PI * R2) * d; y += Math.cos(th) * d; h += (s > s0 && s < s1 ? Math.sin(th) : s >= s2 ? -Math.sin(th) * (a > 0 ? -1 : 1) : 0) * d; } return { P, tot, s2, s3, n }; };
  const rowsOf = (E) => { const r = []; for (let i = 0; i <= 26; i++) r.push(mix(0, E.tot - 50, i / 26)); for (let i = 1; i <= 90; i++) r.push(mix(E.tot - 50, E.tot, i / 90)); return r; }, look = (E, s) => { const q = s / E.tot * E.n, i = Math.min(E.n - 1, q | 0); return [mix(E.P[i][0], E.P[i + 1][0], q - i), mix(E.P[i][1], E.P[i + 1][1], q - i)]; };
  const P = 9, X0 = 16, YG = -1.2, K = 4, E1 = ends(1, S1), RW = rowsOf(E1), flapS = E1.s3 + 2.6, [YH, HH] = look(E1, flapS), hem = HH + T / 2, g = (x) => [x, YG, T], f = (x) => [x, YH, hem], TM = rounds(K, .7, [.4, .34, .56]);
  // in turn: one thread of the outer cloth, one stitch in the rolled edge
  const all = []; for (let k = -6; k < 2; k++) { const x = X0 - k * P; all.push({ from: f(x), into: g(x - 3.6), out: g(x - 4.5) }, { from: g(x - 4.5), into: f(x - P + 1.8), out: f(x - P) }); } const sts = all.slice(12).map((s, i) => ({ ...s, t: TM[i], pull: [-39, 24, 19] }));
  const cloth = (st, E, X, n, map = (p) => p, extra = () => 0) => { const rw = rowsOf(E), C = rw.map((s) => look(E, s)); st.cloth(n, rw.length - 1, (i, j) => { const x = mix(-X, X, i / n); return map([x, C[j][0], C[j][1] + extra(x, C[j][0], rw[j], E)]); }, (i, j) => [mix(-X, X, i / n), rw[j]], { ...c, t: T, seed: 21 }); };
  const sew = (t) => { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const H = fresh(S, sts, t, { far: { tip: [66, -62, 26], a: PI - .5 }, F: 52, LEN: 32, bump: .45 }), dent = pits(H.dents(), .8, .3);
    cloth(S, E1, 75, 200, undefined, (x, y, s, E) => s < 100 && y > HEM + 28 ? (H.lift(x, y) * .6 + dent(x, y) * (Math.abs(y - YG) < 2.5)) : s > E.s3 ? H.lift(x, y) + dent(x, y) : 0);
    H.threads(); S.render(); S.flush(); H.needle(); S.fade(40); return S.out; };
  // the finished hem: the edge goes back over the stitches, and the whole piece is turned to its right side
  const M2 = 118, A = new Studio({ mm: M2, sh: .16, ky: .76, kz: 1, cx: 1, cy: 0, at: [0, 0, 0], reach: 130, soft: 34, light: [-.5, -.1, 1.1] }), X2 = 42, BK = 58;
  const after = (t) => { A.begin(); A.ctx.clearRect(0, 0, 1280, 960); const a = 1 - seg(t, 6, 6.75), u = seg(t, 7, 8.7), E = ends(a, BK), fr = mix(HEM - 3, HEM + BK + 1, u), go = (p) => { const q = drape(p, [0, 1], fr, mix(7, 1.6, ss(.6, 1, u)), { u, v0: -X2, v1: X2, lead: 5, T, sway: .8 }); return [q[0], q[1] - mix(0, BK + 2, u), q[2]]; };
    const E0 = E.s2; cloth(A, E, X2, 120, go); const at = (s) => look(E, s), G = [YG, T + .25], Fp = at(E.s3 + 2.6), nh = a > .5 ? T / 2 + .3 : -T / 2 - .1;
    for (let x = X2 - 4; x > -X2 + 6; x -= P) { const l = (p, q) => A.thread([...Array(13)].map((_, i) => { const w = i / 12; return go([mix(p[0], q[0], w), mix(p[1], q[1], w), mix(p[2], q[2], w) + .3 * Math.sin(PI * w)]); }), .34); if (a > .02) { l([x, Fp[0], Fp[1] + mix(-.2, T / 2 + .25, a)], [x - 3.6, G[0], G[1]]); if (x - P > -X2 + 6) l([x - 4.5, G[0], G[1]], [x - P, Fp[0], Fp[1] + mix(-.2, T / 2 + .25, a)]); }
      // on the right side: only the one thread that was taken
      A.thread([0, .5, 1].map((w) => go([x - 3.7 - .7 * w, YG, -.06 - .1 * Math.sin(PI * w)])), .16); }
    A.render(); A.flush(); A.fade(24); return A.out; };
  const sc = scenes([[sew], [after, 5.4, 5.85]]); return { dur: 10.85, out: sc.out, draw: (t) => sc.draw(t - .85) };
};
