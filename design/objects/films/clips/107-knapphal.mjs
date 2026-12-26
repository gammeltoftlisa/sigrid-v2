// 107. A buttonhole. Its length is marked after the button. The machine sews the left column, a bartack, the right column and a bartack, round a middle line that is left free.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { bubble, after } from '../blocks/bubble.js'; import close from './107-knapphal-nara.mjs'; import { notions } from '../blocks/notion.js'; import { buttonhole, satin } from '../blocks/buttonhole.js'; import { chalk, stroke } from '../blocks/chalk.js';
export default async (kind = 'cotton') => {
  const L = 16, B = buttonhole({ L, n: 13 }), ROOM = 1.6, END = L / 2 + ROOM;
  // the marks: the line, and a short one across at each end. u1, u2: how much of those is drawn
  const marks = (g, u1, u2) => { stroke(g, [[-L / 2 - 6, 0], [L / 2 + 6, 0]], 1, 3, .42); stroke(g, [[-END, 3.6], [-END, -3.6]], u1, 5, .42); stroke(g, [[END, 3.6], [END, -3.6]], u2, 7, .42); };
  const MM = 96, EDGE = 24, S = new Studio({ mm: MM, sh: .06, ky: .8, kz: .75, cx: -4, cy: 10, at: [0, 0, 0], reach: 110, soft: 20 }), c = cloths[kind](1280 / 76), T = 1, N = notions(S), CH = await chalk(S), M = await close(kind, { B, marks, EDGE }), A0 = 3.3, DONE = after(M, A0);
  const table = (t) => { const z = seg(t, DONE - .1, DONE + 1.3), Q = M.state(Math.max(0, t - A0)); Object.assign(S.view, { mm: mix(MM, 62, z), cx: mix(-4, 0, z), cy: mix(10, 1, z) }); S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const u1 = seg(t, 1.2, 1.7), u2 = seg(t, 2.15, 2.65), go = seg(t, 2.6, 3.3), late = t > A0, pr = S.print([-16, -5, 16, 5], 44, (g) => marks(g, late ? 1 : u1, late ? 1 : u2));
    S.cloth(110, 90, (i, j) => [mix(-70, EDGE, i / 110), mix(-46, 46, j / 90), T / 2], (i, j) => [mix(-70, EDGE, i / 110), mix(-46, 46, j / 90)], { ...c, t: T, seed: 5, print: pr });
    if (late) for (const q of B.legs(Q.done)) satin(S, (a, b) => [a, -b, T], q, .24); else if (go < 1) N.button((x, y, h) => [x + 4 * go, y + 76 * go, T + h + 6 * Math.sin(Math.PI * go * .5)], { R: L / 2 + .3, H: 2.1, hole: .75, holes: [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]] });
    S.render(); S.flush(); if (!late) { const inn = seg(t, .6, 1.2), mv = seg(t, 1.7, 2.15), out = seg(t, 2.65, 3.3); if (inn > 0 && out < 1) CH([mix(-END, END, mv) + 6 * (1 - inn) * -1 + 30 * out, mix(3.6, -3.6, mv > 0 ? mix(1, 0, mv) + u2 : u1) - 64 * (1 - inn) - 64 * out, 3 * Math.sin(Math.PI * mv) + 5 * (1 - inn) + 5 * out], T, 0, 25); } S.fade(44); bubble(S, M, t, A0, [Q.at[0], -Q.at[1], T]); return S.out; };
  return { dur: DONE + 2.4, out: S.out, draw: table };
};
