// 24. Spola undertråd: from the spool round the little tension disc and up through the bobbin's hole; the bobbin is pushed against its stop, spins and fills evenly, and is pushed back.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { Ink, curve, upTo, ell, poly, box } from '../blocks/ink.js'; import { reel } from '../blocks/parts.js';
export default async () => { const I = new Ink(), K = .34, DUR = 10, N = 9;
  const DISC = [185, 520], SP = [560, 330], B0 = [945, 452], R = 138;
  return { dur: DUR, out: I.out, draw(t) { const x = I.begin(), run = seg(t, .7, 3, (v) => ss(0, 1, v)), over = seg(t, 3.3, 3.9), back = seg(t, 8.1, 8.7), dx = 62 * (over - back);
    // it starts slowly, runs evenly and slows down
    const u = cl((t - 4.1) / 3.8), turns = N * (u < .2 ? u * u / .4 : u > .85 ? .8 - (1 - u) * (1 - u) / .3 + .025 : u - .1) / .825, full = Math.sqrt(cl(turns / N)), a = turns * 2 * Math.PI, B = [B0[0] + dx, B0[1]];
    x.save(); x.translate(0, 80);
    // the top of the machine and its front
    const top = poly([[-40, 690], [120, 420], [1330, 420], [1330, 690]]), front = poly([[-40, 690], [1330, 690], [1330, 1000], [-40, 1000]]); I.shape(front); I.shape(top); I.within(front, () => { for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) I.dash(-60 + j * 210 + i * 37, 706 + i * 12, 110 + j * 210 + i * 31, 706 + i * 12, 5 - i * .9); });
    // stands: the disc, the spool's felt, the winder's groove with its stop
    I.fill(poly(ell(SP[0] + 14, 632, 150, 48)), undefined, .12); const groove = box(B0[0] - 34, 618, 130, 24, 12); I.shape(groove, { w: 5, drop: 0 }); I.within(groove, () => I.fill(box(B0[0] - 34, 618, 130, 10, 10), '#8E949B')); 
    x.save(); x.filter = 'blur(12px)'; I.fill(poly(ell(B[0] + 16, 648, R, R * K)), undefined, .2); x.restore();
    const yT = (q) => mix(500, 594, .5 - .5 * Math.cos(q)), swing = yT(turns * 1.9 + Math.PI / 2);
    // the thread: from the spool's left side to the disc, round it at the back, to the bobbin; first up through its hole, then on to what is wound
    const rr = R * mix(.4, .9, full), hole = [B[0] - R * .64 * Math.cos(.35), B[1] - R * .64 * K * Math.sin(.35)], leave = [SP[0] - 96, 470], round = ell(DISC[0], DISC[1] + 22, 36, 14, -60, -270, 12), end = [B[0] - rr * .25, swing + rr * K * .95];
    const far = curve([leave, [330, 492], ...round]), near = curve([round[12], [DISC[0] + 120, DISC[1] + 44], [B[0] - 260, mix(566, end[1], .8)], [B[0] - rr * .8, end[1] - rr * K * .35], end]);
    // disc: a post with two plates, the thread between them
    I.rod(DISC[0], 13, DISC[1] - 10, DISC[1] + 78, { e: 5 }); I.disc(DISC[0], DISC[1] + 26, 58, K, 9);
    const L = 720, k1 = cl(run * 2.2), k2 = cl((run - 1 / 2.2) / (1 - 1 / 2.2)); if (k1 > .01) I.thread(upTo(far, k1)); else I.thread([leave, [leave[0] - 14, leave[1] + 30], [leave[0] - 20, leave[1] + 64]]);
    I.disc(DISC[0], DISC[1] + 8, 58, K, 9); I.fill(poly(ell(DISC[0], DISC[1] + 6, 12, 5)));
    // the spool on its pin
    const S0 = -turns * .8; reel(I, SP[0], SP[1], { R: 118, k: K, h: 250, lip: 26, holes: false, cross: true, most: .84, ang: S0 }); I.rod(SP[0], 9, SP[1] - 74, SP[1] + 6, { e: 4, top: true });
    I.rod(B[0], 20, B[1] - 46, B[1] + 200, { e: 6, top: true });
    const tail = curve([[hole[0], hole[1] + 4], [hole[0] - 6, hole[1] - 40], [hole[0] - 34, hole[1] - 86], [hole[0] - 28, hole[1] - 128]]);
    reel(I, B[0], B[1], { R, k: K, h: 116, lip: 14, core: .4, full, ang: a + .35 + Math.PI });
    I.rod(B[0], 20, B[1] - 46, B[1] + 2, { e: 6, top: true });
    if (k2 > .01) I.thread(upTo(near, cl(k2 / .8))); if (k2 > .8) { const c = Math.cos(a), h2 = [B[0] - R * .64 * Math.cos(a + .35), B[1] - R * .64 * K * Math.sin(a + .35)], q = 1 - .55 * ss(0, 1, turns); I.thread(upTo(tail.map(([X, Y]) => [h2[0] + (X - hole[0]) * (turns > .2 ? c : 1) * q, h2[1] + (Y - hole[1]) * q]), (k2 - .8) / .2)); }
    // the stop it is pushed against
    I.rod(B0[0] + 62 + R + 24, 18, 470, 640, { e: 6, top: true }); x.restore(); I.fade(46, 0, 46, 60); } }; };
