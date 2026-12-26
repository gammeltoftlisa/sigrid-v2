// 106. A zip is made shorter. A few stitches close together over the teeth are the new stop. Then the zip is cut a bit below them.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { zip } from '../blocks/zip.js'; import { rounds } from '../blocks/hand.js'; import { fresh, AT } from '../blocks/stab.js'; import { snip } from '../blocks/snip.js';
export default async () => {
  const PI = Math.PI, MM = 78, S = new Studio({ mm: MM, sh: .06, ky: .84, kz: .7, cx: 2, cy: -4, at: [0, 0, 0], reach: 100, soft: 26 }), px = 1280 / MM, SN = await snip(S, { scale: .86, grip: 44 }), C = -17, Z = zip(S, { from: C, to: 56, px }), E = zip(S, { from: -60, to: C, px });
  const T = .5, X = 3.7, Y = (k) => .9 - k * .72, TOP = 2.05, lay = (y) => (u) => { const x = mix(X, -X, u), e = Math.sin(PI * u); return [x, y, T + (TOP - T) * cl(e * 1.5) ** .7 + .16 * e - (u < .02 || u > .98 ? .5 : 0)]; };
  const n = 5, pre = 0, TM = rounds(n, .7, [.8, .65, 1]), p = (x, k) => [x, Y(k), T], sts = [...Array(n)].map((_, i) => { const k = i + pre; return { from: p(X, k), into: p(-X, k), out: i < n - 1 ? p(X, k + 1) : [18, -3, T], lay: lay(Y(k)), side: [.2, -1], pull: [16, -22, 26], turn: .5, t: TM[i] }; }), DONE = TM[n - 1][3], IN = DONE + .15, CUT = IN + 1.25;
  return { dur: DONE + AT + 2.75 / .55 + 1.5, out: S.out, draw(time) { const v = time - AT, t = v < DONE ? v : DONE + (v - DONE) * .55; S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const away = seg(t, DONE - .1, DONE + .9), H = fresh(S, sts, t, { far: { tip: [40, -34, 24], a: PI - .7 }, F: 44, LEN: 30, w: 1.1, tug: [40 * away, -30 * away, 14 * away], cut: 0, bump: 0 }), fall = seg(t, CUT + .05, CUT + 1.35), turn = .34 * fall;
    const flat = (u, v, h) => [u, v, h + .3]; Z.tape(flat); Z.teeth(flat);
    // what is cut off falls towards us, a little on the skew
    if (fall < 1) { const off = (u, v, h) => { const y = v - C, q = Math.cos(turn), w = Math.sin(turn); return [u * q - y * w - 6 * fall, C + u * w + y * q - 48 * fall, h + .3]; }; E.tape(off); E.teeth(off); }
    for (let k = 0; k < pre; k++) S.thread([...Array(29)].map((_, i) => lay(Y(k))(i / 28)), .4); const c = DONE < t && away >= 1; if (!c) H.threads(); else for (let k = pre; k < pre + n; k++) S.thread([...Array(29)].map((_, i) => lay(Y(k))(i / 28)), .4);
    // the scissors come in from the right, round the zip, and close
    const go = seg(t, IN, CUT - .45), back = seg(t, CUT + .3, CUT + 1.2), open = mix(1.15, 0, seg(t, CUT - .4, CUT + .1)) + .0, sc = { at: [-HALF_IN, C, 1], a: 180, open: Math.max(open, .0), d: 78 * (1 - go) + 84 * back }, on = t > IN && back < 1;
    if (on) SN.put({ ...sc, only: 'under' }); S.render(); S.flush(); if (on) SN.put({ ...sc, only: 'over' }); if (!c) H.needle(); S.fade(44); } };
};
const HALF_IN = 9;
