// 137. The ripper's point goes in under every fourth stitch and cuts it. On the other side the thread is then drawn out in one piece, and the two layers come apart.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { ripper } from '../blocks/ripper.js'; import { drape } from '../blocks/drape.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, MM = 98, S = new Studio({ mm: MM, sh: .08, ky: .8, kz: 1, cx: 0, cy: 5, at: [0, 0, 0], reach: 110, soft: 26, light: [-.5, -.3, 1.1] }), c = cloths[kind](1280 / MM), T = .9, X = 42, YF = -13, YB = 36, ST = 4, N = 20, A = -N * ST / 2, TOP = 2 * T + .05, R = await ripper(S, { size: .62 });
  const TC = [1.4, 2.12, 2.84, 3.56, 4.28], CUT = [2, 6, 10, 14, 18];
  const cloth = (up, go, seed) => { S.cloth(150, 90, (i, j) => [mix(-X, X, i / 150), mix(YF - .6, YB, j / 90), T / 2], (i, j) => [mix(-X, X, i / 150), mix(YF, YB, j / 90)], { ...c, t: T, seed: seed + 16, flip: false }); S.cloth(150, 130, (i, j) => { const x = mix(-X, X, i / 150), y = mix(YF, YB, j / 130); return go([x, y, T * 1.5 + .05 + up(x, y)]); }, (i, j) => [mix(-X, X, i / 150), 70 + mix(YF, YB, j / 130)], { ...c, t: T, seed, flip: true }); };
  const bow = (u) => .42 * Math.sin(PI * u) ** .45, flat = (k) => S.thread([...Array(11)].map((_, i) => { const u = i / 10; return [A + ST * (k + mix(.05, .95, u)), 0, TOP + bow(u)]; }), .36);
  // one side: five cuts
  const one = (t) => { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); cloth(() => 0, (p) => p, 5);
    const n = TC.findIndex((v) => t < v + .36), i = n < 0 ? 4 : n, mid = (q) => A + ST * (CUT[q] + .5), inn = seg(t, .45, 1.12), out = seg(t, 4.55, 5.15);
    const d = 7.5 * (1 - TC.reduce((s, v) => s + Math.exp(-(((t - v) / .17) ** 4)), 0)), x = i ? mix(mid(i - 1), mid(i), seg(t, TC[i - 1] + .2, TC[i] - .22)) : mid(0), lift = (k) => { const q = CUT.indexOf(k); return q === i ? ss(5.5, 0, d) : 0; };
    // a stitch that is being cut, or has been: two short ends that stand up
    const held = (k) => { const q = CUT.indexOf(k), cut = t > TC[q], l = lift(k), a = A + ST * (k + .05), b = A + ST * (k + .95); if (!cut) { S.thread([...Array(15)].map((_, e) => { const u = e / 14; return [mix(a, b, u), -.5 * l * Math.sin(PI * u), TOP + bow(u) + 1.5 * l * Math.sin(PI * u)]; }), .36); return; }
      const f = seg(t, TC[q], TC[q] + .22); for (const s of [0, 1]) S.thread([...Array(9)].map((_, e) => { const u = e / 8, w = u * .46; return [s ? b - (b - a) * w * (1 - .45 * f) : a + (b - a) * w * (1 - .45 * f), (s ? .5 : -.4) * u * f, TOP + .1 + mix(bow(w) + 1.5 * Math.sin(PI * w), 1.5 * u, f)]; }), .36); };
    const now = CUT[i]; for (let k = 0; k < N; k++) if (!CUT.includes(k)) flat(k); else if (k !== now || d > 6) held(k);
    S.render(); S.flush(); if (inn > 0 && out < 1) R([x + .2 + 26 * (1 - inn) + 30 * out, -d - 60 * (1 - inn) - 66 * out, TOP + .3 + 5 * (1 - inn) + 5 * out], 103);
    // the thread lies over the point that has gone in under it
    if (d <= 6) { S.begin(); held(now); S.render({ table: 0 }); S.flush(); } S.fade(40); return S.out; };
  // the other side: the thread comes out in one piece, then the upper layer is folded away
  const two = (t) => { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const q = seg(t, 5.55, 7.6, (u) => u < .15 ? u * u / .2775 : u > .9 ? 1 - (1 - u) ** 2 / .185 : (u - .075) / .925), away = seg(t, 7.45, 8.0), u = seg(t, 7.95, 9.35), f = mix(YF - 2, 12, u), front = mix(-A, A, cl(q));
    const go = (p) => u <= 0 ? p : drape(p, [0, 1], f, mix(4.5, T * .7, ss(.5, 1, u)), { u, v0: -X, v1: X, lead: 4, T, sink: .9, sway: .5 }); cloth(() => 0, go, 9);
    const hole = (x, h, g) => S.thread([-.22, 0, .22].map((e) => g([x + e, 0, h])), .2); for (let k = 0; k <= N; k++) { const x = A + k * ST; if (x > front - .1) hole(x, T + .02, (p) => p); if (x > front - .1 && f < -2) hole(x, TOP, go); }
    for (let k = 0; k < N; k++) if (A + ST * (k + 1) <= front + .01) flat(k);
    if (away < 1) { const L = 9 + (-A - front) * 1.12 + front - (A + Math.floor((front - A) / ST + .01) * ST), n = 90, x0 = A + Math.floor((front - A) / ST + .01) * ST, lie = front - x0; S.thread([...Array(n + 1)].map((_, i) => { const z = i / n * L, s = Math.max(0, z - lie); return [x0 + z - s * .05 + 115 * away, -.1 + .2 * s * ss(0, 24, s) + .28 * Math.sin(s * 2 * PI / ST) * ss(0, 3, s), TOP + .1 + .35 * Math.sin(PI * cl(z / ST)) * (z < lie) + 5 * ss(0, 14, s) * ss(0, .06, q) * (1 - away * .3)]; }), .36); }
    S.render(); S.flush(); S.fade(40); return S.out; };
  return { dur: 10.2, ...scenes([[one], [two, 5.0, 5.35]]) };
};
