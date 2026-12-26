// 117. A ring stretched on an opening: ribbing, elastic, a cuff. The ring is shorter. Right sides together, quarter marks first, so the longer edge ripples evenly between them; then the gaps. Sewn while the ring is stretched just there, and turned up.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { LIN, PI, even, roll, pinning, hinge, near, tube, rowsAt } from '../blocks/flow.js';
export default async (kind = 'cotton') => { const T = 1.6, L = 250, wd = (d) => 1 + .75 * ss(-20, 190, d), hg = (d) => mix(1, .2, ss(0, 220, d)), F = tube(kind, { a: 76, b: 31, T, wide: wd, high: hg }), SA = 7, RW = 30, N = 12, ST = 62;
  const pins = pinning({ N, t0: 3.4, d0: .68, d1: .42 }), SEW = [pins.end + .9, pins.end + 5.3], sew = even(SEW), rot = roll([...pins.keys, [SEW[0] - .1, -pins.turns - .5]]), turn = (t) => t < SEW[0] - .1 ? rot(t) : -pins.turns - .5 - 1.03 * sew(t), UP = [SEW[1] + .5, SEW[1] + 1.9], foot = await near('sew-stretch-fabric-close', kind, [.2, .46]);
  const sAt = (n) => ((n / N - .5) + 1) % 1, gone = (n) => SEW[0] + (SEW[1] - SEW[0]) * (.03 + .93 * sAt(n) / 1.03) - .4;
  const ribs = (S, long) => S.print([0, -2, long, RW + 4], 5, (g) => { g.globalAlpha = .16; for (let x = 0; x < long; x += 3.1) g.fillRect(x, -2, 1.1, RW + 6); }, 'both'), print = new Map();
  // the opening is drawn in to the ring's size; what is over ripples between the pins and is gone where the ring is stretched
  const size = (g) => ({ wide: (d) => wd(d) * mix(g, 1, ss(0, 75, d)), high: (d) => hg(d) * mix(g, 1, ss(0, 75, d)) }), drawn = (t) => size(mix(1, .84, seg(t, 2.2, 3.3)));
  const lay = (t) => (M, look, fine) => { const r = turn(t), on = seg(t, .7, 2.5), g = mix(1, .84, seg(t, 2.2, 3.3)), n = fine ? 520 : 260, up = seg(t, ...UP), th = PI * up; if (!print.has(M)) print.set(M, ribs(M === F.A ? F.S : F.Z, M.long));
    const four = seg(t, 2.3, 3.3), many = seg(t, pins.when[1], pins.end, LIN), sewn = sew(t) * 1.03, calm = (s) => t < SEW[0] ? 1 : 1 - .75 * Math.exp(-(((((s + r + .5) % 1 + 1) % 1 - .5) / .09) ** 2)), at = (s) => { const q = many * N; return ss(-1, 1, q - s * N); };
    const rip = (s) => calm(s) * (1 - .55 * ss(0, .04, sewn - ((s + .5) % 1))) * four * (mix(11 * Math.sin(4 * PI * s) ** 2, 3.6 * Math.sin(N * PI * s) ** 2, at(s)));
    const pose = size(g), b = PI * ss(.35, 1, up);
    const allow = (d, off) => { const [x, y] = hinge(d - SA, off + 1.1 * T, b); return [SA + x + 1.5 * ss(.5, 1, up), y - 1.1 * T]; };
    M.layer({ ...look, seed: 5, flip: false, deep: -150 }, { off: 0, turn: r, n, rows: rowsAt(0, 60, [SA], 30).concat([...Array(40)].map((_, i) => mix(62, L, (i / 39) ** 1.3))), ...pose, bend: (s, d, off) => { const o = off - rip(s) * (1 - ss(4, 60, d)); return d < SA ? allow(d, o) : [d, o]; } });
    // the ring, folded double
    const k0 = mix(.78, 1, on), ring = { wide: (d) => (d < 0 ? 1 : 1) * mix(k0, g, on), high: (d) => mix(k0 * .8, g, on), y: -125 * (1 - on), soft: .15 };
    for (const [i, off] of [[0, 1.1 * T], [1, 2.15 * T]]) M.layer({ ...look, wrong: 1, seed: 21 + i, flip: false, print: print.get(M), deep: i ? 0 : -90 }, { turn: r, n, rows: rowsAt(up > .45 ? SA : 0, RW, [SA], 26), ...ring, off, bend: (s, d, o) => { const e = i ? o - .55 * T * ss(RW - 3, RW, d) ** 2 : o + .5 * T * ss(RW - 3, RW, d) ** 2; if (d < SA) return allow(d, e); const [x, y] = hinge(d - SA, e - .55 * T, th); return [SA + x, y + .55 * T]; } });
    // quarter marks
    if (up < .05) for (const q of [0, .25, .5, .75]) M.line([[q, .3], [q, 5]], fine ? .3 : .55, 2.8 * T, r, ring);
    if (t > SEW[0] && up < .12) M.seam({ d: SA, s0: .5, n: ST, done: sew(t) * 1.03 * ST, off: 2.7 * T, pose: ring, turn: r, r: fine ? .36 : .6 }); };
  const over = (t) => (M, k) => { for (let n = 0; n < N; n++) { const u = seg(t, pins.when[n] - .42, pins.when[n] + .1, LIN) * (1 - seg(t, gone(n), gone(n) + .4, LIN)); M.pin(n / N, u, turn(t), { off: 2.7 * T, k, pose: drawn(t) }); } };
  return { dur: UP[1] + 2, out: F.S.out, draw(t) { const open = seg(t, 2.6, 3.1) * (1 - seg(t, SEW[1], SEW[1] + .4)), to = seg(t, SEW[0] - .7, SEW[0] - .2); return F.frame({ draw: lay(t), over: over(t), pose: drawn(t), open, at: [4, -6], look: [6, -8], shows: open > 0 ? [to < 1 && ['same', 1], to > 0 && foot(sew(t), to)] : [] }); } }; };
