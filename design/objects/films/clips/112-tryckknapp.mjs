// 112. The ball half of a snap is sewn on through its holes, on the wrong side of the piece that lies on top. Pressed down, the ball marks the other piece; the socket half is sewn on there. Click.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { notions } from '../blocks/notion.js'; import { stab, pairs } from '../blocks/stab.js'; import { bend } from '../blocks/zip.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, T = 1.1, R = 6, MM = 56, A = new Studio({ mm: MM, sh: .06, ky: .72, kz: .78, cx: -1, cy: 3, at: [0, 0, 0], reach: 80, soft: 22 }), ca = cloths[kind](1280 / MM), NA = notions(A), HO = NA.snapHoles(R);
  // strand e of hole k: from the hole out over the rim
  const strand = (k, e, z = T) => { const [x, y] = HO[k], l = Math.hypot(x, y), d = [x / l, y / l], n = [-d[1], d[0]]; return { hole: [x + n[0] * e * .28, y + n[1] * e * .28, z + .75], rim: [d[0] * (R + .75) + n[0] * e * .85, d[1] * (R + .75) + n[1] * e * .85, z] }; };
  const lay = ({ hole: a, rim: b }) => (u) => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2] + .1, u * u) + .42 * Math.sin(PI * u) ** .6 + .25 * ss(.3, .75, u) * (1 - ss(.85, 1, u)) - (u < .04 || u > .97 ? .7 : 0)], th = (S, f, r = .42) => S.thread([...Array(21)].map((_, i) => f(i / 20)), r);
  const live = [0], all = [3, 0, 1, 2].flatMap((k) => live.map((e) => strand(k, e))), many = (T0, D, rest, z = 0) => pairs(T0, all.map((q) => { const l = Math.hypot(...q.rim.slice(0, 2)); return { a: q.hole, b: q.rim, lay: lay(q), up: [q.rim[0] / l * .12 + .28, .3, .9], rest, down: [-q.rim[0] / l * .2 - .15, -.35, -.92], side: [.5, -1] }; }), D), RA = [[17, -4, 25], [.6, -.15, .76]], BS = many(.5, [1.9, 1.3, 1.05], RA), V = BS.end + .1 - 3.55, SOCK = many(7.2 + V, [.85], RA), LATE = V + SOCK.end - 8.1 - V;
  const sew = (t) => { A.begin(); A.ctx.clearRect(0, 0, 1280, 960); const H = stab(A, BS, t, { rest: RA, F: 34, LEN: 25, w: 1, R: .42, arc: 6 });
    A.cloth(140, 110, (i, j) => [mix(-46, 46, i / 140), mix(-40, 46, j / 110), T / 2], (i, j) => [mix(-46, 46, i / 140), mix(-40, 46, j / 110)], { ...ca, t: T, seed: 5, flip: true });
    NA.snap((x, y, h) => [x, y, T + h], true, { R }); H.threads(); A.render(); A.flush(); H.needle(); A.fade(44); return A.out; };
  // the piece on top is folded back over a line to the left, and laid over the other
  const M2 = 104, C = new Studio({ mm: M2, sh: .06, ky: .6, kz: .8, cx: -8, cy: 5, at: [0, 0, 0], reach: 130, soft: 30 }), cc = cloths[kind](1280 / M2), NC = notions(C), LINE = -19, EDGE = 13, Y0 = -30, Y1 = 34;
  const flap = (time) => { const t = time < SOCK[0].t[0] ? time - V : Math.max(7.2, time - LATE), N2 = time > SOCK[0].t[0] - .1 && time < SOCK.end ? stab(C, SOCK, time, { rest: RA, F: 34, LEN: 25, w: 1.2, R: .42, arc: 6 }) : null; C.begin(); C.ctx.clearRect(0, 0, 1280, 960); const shut = seg(t, 4.0, 4.9) - seg(t, 5.55, 6.4) + seg(t, 8.35, 9.35), press = Math.max(seg(t, 4.9, 5.1) - seg(t, 5.25, 5.5), 0) + seg(t, 9.4, 9.55), a = PI * (1 - cl(shut)), sock = seg(t, 6.45, 7.15), done = seg(t, 9.4, 9.55);
    const z0 = T * 1.5 + .1, F = bend(a, 2.3), gapH = (sock > 0 ? 3.1 : 3.0) * cl(shut) , put = (s, y, n) => { const [x, h] = F(s, n); return [LINE + x, y, z0 + h]; }, near = (x, y) => Math.exp(-(((x * x + y * y) / 62) ** 1.7));
    // the lower piece, right side up, with the mark the ball left
    const DOT = mark ||= C.print([-60, -60, 60, 60], 10, (g) => { g.lineWidth = .5; g.strokeStyle = 'rgba(28,32,38,.8)'; g.beginPath(); g.arc(0, 0, 1.25, 0, 7); g.stroke(); });
    C.cloth(120, 70, (i, j) => { const x = mix(-17.2, 62, i / 120), y = mix(Y0, Y1, j / 70); return [x, y, T / 2 - .5 * press * (1 - done) * Math.exp(-(x * x + y * y) / 3)]; }, (i, j) => [mix(-17.2, 62, i / 120), mix(Y0, Y1, j / 70)], { ...cc, t: T, seed: 21, print: t > 5.1 && sock < 1 ? DOT : undefined });
    if (sock > 0) { const dx = 46 * (1 - sock), dy = -20 * (1 - sock), h = 5 * Math.sin(PI * sock); NC.snap((x, y, q) => [x + dx, y + dy, T + q + h], false, { R }); if (N2) N2.threads(); else if (time >= SOCK.end) for (const q of all) th(C, lay(q)); }
    // the upper piece: it rises a little over the snap that lies under it
    const rise = (s, y) => cl(shut) * (1 - .3 * done) * 3.4 * near(s + LINE, y) * ss(PI * .25, 0, a), S1 = EDGE - LINE; C.cloth(130, 70, (i, j) => { const s = mix(-45, S1, i / 130), y = mix(Y0, Y1, j / 70); return put(s, y, rise(s, y)); }, (i, j) => [mix(-45, S1, i / 130) + 100, mix(Y0, Y1, j / 70)], { ...cc, t: T, seed: 5 });
    if (a > .08) { const M = (x, y, h) => put(x - LINE, y, -(T / 2 + h) + rise(-LINE, 0)); NC.snap(M, true, { R }); for (let k = 0; k < 4; k++) for (const e of live) { const f = lay(strand(k, e, 0)); th(C, (u) => M(...f(u))); } }
    C.render(); C.flush(); if (N2) N2.needle(); C.fade(50); return C.out; }; let mark;
  return { dur: 10.9 + LATE, ...scenes([[sew], [flap, 3.55 + V, 3.95 + V]]) };
};
