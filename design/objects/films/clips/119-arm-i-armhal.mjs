// 119. A tube in an opening. The garment is wrong side out, the sleeve right side out: it goes in with right sides together. Seams and notches meet and are pinned first, then all the way round while the work is rolled on. Sewn round, each pin out just before the needle, and turned.
import { Studio, seg, mix, cl, ss, W, H } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { mouth } from '../blocks/mouth.js'; import { lens } from '../blocks/lens.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => { const LIN = (v) => v, T = 1.6, V = { sh: -.2, ky: .56, kz: 1, soft: 20 };
  const S = new Studio({ mm: 440, cx: 10, cy: 26, at: [0, 40, 0], reach: 330, ...V }), Z = new Studio({ mm: 58, cx: 0, cy: 0, at: [0, 0, 60], reach: 90, ...V }), c = cloths[kind](1280 / 450), cz = cloths[kind](1280 / 58), body = 262, s_ = .8, wide = (d) => d < 0 ? 1 : (1 + s_ * ss(-30, 190, d)) * Math.sqrt(1 - .42 * cl((d - 190) / 72) ** 3), high = (d) => d < 0 ? 1 : mix(1, .16, ss(0, 235, d)), o = { a: 84, b: 32, T, wide, high }, A = mouth(S, o), B = mouth(Z, o);
  // pins: the four marks first, then the gaps
  const N = 20, first = [0, 5, 10, 15], rest = [...Array(N).keys()].filter((i) => i % 5), P0 = 3.6, P1 = .62, Q0 = 6.5, Q1 = .34, SEW = [12.9, 17.6], ST = 76;
  const when = Array(N); first.forEach((n, i) => when[n] = P0 + i * P1); rest.forEach((n, i) => when[n] = Q0 + i * Q1);
  const steps = (t, a, d, n) => { const u = cl((t - a) / d, 0, n), i = Math.floor(u); return i + ss(.12, .88, u - i); };
  // rolled a quarter for each mark, then on, a pin at a time; last a whole turn under the needle, from the seam underneath
  const turn = (t) => { let v = -.25 * steps(t, P0 + .3, P1, 4); if (t > Q0 - .45) v -= seg(t, Q0 - .45, Q0 + .0, LIN) * .05 + Math.max(0, steps(t, Q0 + .12, Q1, 16)) * .0594; return t < SEW[0] - .8 ? v : -2 - .5 * seg(t, SEW[0] - .8, SEW[0] - .1) - 1.03 * sew(t); };
  const sew = (t) => { const u = cl((t - SEW[0]) / (SEW[1] - SEW[0])), e = .08; return u < e ? u * u / (2 * e * (1 - e)) : u > 1 - e ? 1 - (1 - u) ** 2 / (2 * e * (1 - e)) : (u - e / 2) / (1 - e); };
  const gone = (n) => { const s = ((n / N - .5) + 1) % 1; return SEW[0] + (SEW[1] - SEW[0]) * (.04 + .93 * s / 1.03) - .45; };
  const lay = (Sx, M, look, t, fine) => { const r = turn(t), inn = seg(t, .8, 2.7), fit = seg(t, 2.75, 3.4), y = -168 * (1 - inn), pose = { k: mix(.86, .955, ss(.55, 1, inn)), flat: mix(.62, .97, ss(.1, .75, inn)), y, wide: (d) => 1 - .16 * ss(0, 150, d), high: (d) => mix(1, mix(.8, .3, inn), ss(0, 70, d)) * mix(1, 1 - .75 * ss(60, 150, d), inn), soft: (d) => mix(.75, mix(1, .1, ss(8, 60, d)), inn), rise: (d) => inn * (5 * ss(6, 45, d) - 2 * ss(80, 150, d)) }, tw = .07 * (1 - fit), n = fine ? 520 : 220;
    M.layer({ ...look, seed: 5, flip: true, deep: 150 }, { d: [0, body], off: 0, turn: r, n, m: fine ? 90 : 64 });
    M.layer({ ...look, seed: 21, flip: false, deep: -110 }, { d: [0, 150], off: -.2, turn: r + tw, n, m: fine ? 70 : 50, ...pose });
    for (const q of [0, .5]) M.open(look, q, [0, body - 1], T * .6, r, { r: fine ? .22 : .35 });
    // notches: short cuts in both edges
    for (const s of [.25, .75, .765]) { M.line([[s, -.2], [s, 3], [s, 6]], fine ? .3 : .6, T * .5, r); M.line([[s, -.2], [s, 3], [s, 6]], fine ? .3 : .6, inn < .8 ? T * .4 : -T * .4, r + tw, pose); }
    if (t > SEW[0]) M.seam({ d: 11, s0: .5, n: ST, done: sew(t) * 1.03 * ST, off: T * .5 + .1, turn: r, r: fine ? .38 : .62, h: (s) => 1.5 * Math.max(...[0, .5, 1, 1.5].map((q) => 1 - ss(6, 10, Math.abs(s - q) * M.long))) }); };
  const pins = (M, t, k) => { const r = turn(t); for (let n = 0; n < N; n++) { const u = seg(t, when[n] - .42, when[n] + .1, LIN) * (1 - seg(t, gone(n), gone(n) + .4, LIN)); M.pin(n / N, u, r, { off: T * .5 + (n % 10 ? 0 : 1.2), k }); } };
  const { default: sewn } = await import('./034-nala-kant-nara.mjs'), F = await sewn(kind);
  const cam = (t) => { const k = seg(t, 2.6, 3.4) * (1 - seg(t, SEW[1] + .1, SEW[1] + .8)); Object.assign(S.view, { mm: mix(440, 404, k), cy: mix(26, 52, k), cx: mix(10, 16, k) }); };
  const work = (t) => { cam(t); S.begin(); S.ctx.clearRect(0, 0, W, H); lay(S, A, c, t); S.render(); S.flush(); pins(A, t, 1.25); S.fade(50);
    const open = seg(t, 2.6, 3.1) * (1 - seg(t, SEW[1] - .1, SEW[1] + .3)), to = seg(t, SEW[0] - .75, SEW[0] - .25), spot = S.at(...A.at(0, 6, 1, 0)), shows = [];
    if (open > 0 && to < 1) { const p = A.at(0, 6, 0, 0); Object.assign(Z.view, { cx: p[0] + V.sh * p[1], cy: V.ky * p[1] + p[2] - 2 }); Z.begin(); Z.ctx.clearRect(0, 0, W, H); lay(Z, B, cz, t, true); Z.render(); Z.flush(); pins(B, t, 1); shows.push([Z.out]); }
    if (open > 0 && to > 0) { F.draw(mix(F.dur * .42, F.dur * .82, sew(t))); shows.push([F.out, undefined, to]); } lens(S.ctx, shows, { spot, k: open }); return S.out; };
  // turned: the garment and the sleeve right side out, the seam between them
  const R = new Studio({ mm: 440, cx: 10, cy: 26, at: [0, 40, 0], reach: 330, ...V }), D = mouth(R, { crease: 1, a: 84, b: 32, T, wide: (d) => d < 0 ? mix(1, .84, ss(0, -150, d)) : wide(d), high: (d) => d < 0 ? mix(1, .7, ss(0, -150, d)) : high(d) * mix(1, .8, ss(0, 60, d)) });
  const done = () => { R.begin(); R.ctx.clearRect(0, 0, W, H); D.layer({ ...c, seed: 5, flip: false, deep: 0 }, { d: [-150, body], n: 260, m: 200, dense: 1, soft: (d) => 1 - ss(-60, -135, d), bend: (s, d) => [d, -1.7 * Math.exp(-((d / 2.4) ** 2))] }); R.render(); R.flush(); R.fade(50); return R.out; };
  return { dur: 20.4, ...scenes([[work], [done, SEW[1] + .35, SEW[1] + .85]]) }; };
