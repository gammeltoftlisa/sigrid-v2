// 53. The thread is cut at a slant and goes through the eye. Then its long end is laid along the needle and round it three turns, the turns are drawn down over the eye and along the thread, and are a knot at its end.
import { Studio, seg, mix, cl, ss, W, H } from '../engine/engine.js'; import { bow } from '../blocks/hand.js'; import { needle, EYE } from '../blocks/needle.js'; import { snip } from '../blocks/snip.js'; import { scenes } from '../blocks/scenes.js';
export default async () => {
  const PI = Math.PI, add = (a, b) => a.map((v, i) => v + b[i]);
  // three layers: what lies behind the needle, the needle, what lies in front of it
  const layers = (S, back, mid, front) => { S.begin(); S.ctx.clearRect(0, 0, W, H); back(); S.render(); S.flush(); mid(); S.begin(); front(); S.render({ table: 0 }); S.flush(); };
  const smooth = (P, n = 14) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]]; for (let k = 0; k < n; k++) { const u = k / n; o.push(b.map((v, q) => .5 * (2 * v + (c[q] - a[q]) * u + (2 * a[q] - 5 * v + 4 * c[q] - d[q]) * u * u + (3 * v - a[q] - 3 * c[q] + d[q]) * u ** 3))); } } o.push(P[P.length - 1]); return o; };
  // 1: close to the eye. The needle lies with its point to the left; the thread comes from the right
  const A = new Studio({ mm: 46, sh: 0, ky: .9, kz: 1, cx: 0, cy: 0, at: [0, 0, 0], reach: 60, soft: 20 }), SA = await snip(A, { scale: .42, grip: 44 }), EX = -7, HOLE = [EX, 0, 2], TIP = [EX - 44, 0, 2], EYEP = [EX + EYE, 0, 2], CUT = 1.55;
  const one = (t) => { const go = seg(t, 2.15, 3.95), off = 24 * seg(t, CUT + .1, CUT + .75), R = .42;
    // its way: along the table from the right, up in front of the needle, down through the eye and out behind
    const way = smooth([[44, -9, .6], [30, -8.6, .6], [18, -7.2, .8], [10, -4.8, 1.6], [EX + 9, -2.6, 2.8], [EX + 3.4, -.9, 3.1], [EX, 0, 2.1], [EX - 3, 1, 1.1], [EX - 7, 3.2, .7], [EX - 13, 5.2, .6], [EX - 20, 6, .6]], 16), D = [0]; for (let i = 1; i < way.length; i++) D.push(D[i - 1] + Math.hypot(...way[i].map((v, c) => v - way[i - 1][c])));
    const at = (s) => { let i = 1; while (i < way.length - 1 && D[i] < s) i++; const u = cl((s - D[i - 1]) / (D[i] - D[i - 1])); return way[i - 1].map((v, c) => mix(v, way[i][c], u)); }, iE = 6 * 16, sE = D[iE], s0 = 27, end = mix(s0, sE + 14, go), piece = (a, b) => { const n = Math.max(2, Math.ceil((b - a) / .4)); return [...Array(n + 1)].map((_, i) => at(mix(a, b, i / n))); };
    const point = () => { const g = A.ctx, k = W / 46, e = at(end), b = at(end - .6), [ex, ey] = A.at(...e), [bx, by] = A.at(...b), an = Math.atan2(ey - by, ex - bx); if (t > CUT) { g.save(); g.fillStyle = '#1C2026'; g.translate(ex, ey); g.rotate(an); g.beginPath(); g.moveTo(-1, -R * k); g.lineTo(R * k * 2.6, R * k * .9); g.lineTo(-1, R * k); g.fill(); g.restore(); } };
    layers(A, () => { if (end > sE) A.thread(piece(sE - .2, end), R); }, () => { if (end > sE) point(); needle(A, TIP, EYEP, { w: 2.3 }); }, () => { A.thread(t <= CUT ? piece(0, s0 + 7) : piece(0, Math.min(end, sE)), R);
      // the frayed end that is cut away goes off with the scissors
      if (t > CUT && off < 24) { A.thread([...Array(15)].map((_, i) => { const u = i / 14 * 7 + .05; return at(s0 + u).map((v, c) => v - [.15, 1.1, 0][c] * off); }), R); } });
    if (end <= sE) point(); const back = 62 * (1 - seg(t, .7, 1.3)) + 62 * seg(t, CUT + .15, CUT + .8); if (back < 61.5) SA.put({ at: at(s0), a: 118, open: 1 - seg(t, 1.3, CUT) + .5 * seg(t, CUT + .15, CUT + .45), d: back }); A.fade(30); return A.out; };
  // 2: the whole needle. n turns round it at x; then they are drawn along it, over the eye and down the thread
  const MM = 104, B = new Studio({ mm: MM, sh: 0, ky: .86, kz: 1, cx: -4, cy: -4, at: [0, 0, 0], reach: 110, soft: 26 }), LEN = 40, FREE = 45.4, R = .5, KX = 33, HH = 2.4;
  const two = (t) => { const w = seg(t, 4.75, 6.75, (v) => v * v * (3 - 2 * v)), n = 3 * w, d = seg(t, 6.95, 8.55, (v) => v * v * (3 - 2 * v));
    // the turns stay in the hand and the needle is drawn away to the left, or the other way round: they come to the eye first
    const tip0 = -24, kx0 = tip0 + 9, eye0 = tip0 + LEN, tip = tip0 - mix(0, 24, ss(.36, 1, d)), hole = [tip + LEN - EYE, 0, HH], kx = mix(kx0, KX, d), past = Math.max(0, kx - hole[0]), rest = Math.max(0, FREE - past), tight = ss(.72, 1, d);
    const rad = mix(1.25, .62, ss(tip + LEN - 2 - 4, tip + LEN + 3, kx)) * mix(1, .92, tight), pitch = mix(1.15, .6, tight), wide = 3 * pitch, turns = [], ph = -PI / 2, m = 150;
    const rnd = (i) => mix(1, .45 + 1.05 * Math.sin(PI * (.08 + .84 * i / m)), tight), near = seg(t, 8.45, 9.1); B.view.mm = mix(mix(74, 96, ss(0, .8, d)), 50, near); B.view.cx = mix(-4, 20, near); B.view.cy = mix(-4, 0, near);
    // the winding, from the short end outwards
    for (let i = 0; i <= m; i++) { const q = i / m * n, a = ph - q * 2 * PI; turns.push([kx - wide / 2 + q * pitch, rad * rnd(i) * Math.cos(a), HH * mix(1, .45, ss(0, 14, past)) + rad * rnd(i) * Math.sin(a)]); }
    const lv = mix(1, .45, ss(0, 14, past)) * HH, last = turns[m], first = turns[0], tail = [...Array(13)].map((_, i) => { const u = i / 12; return [first[0] - mix(7, 1.8, tight) * u, first[1] - (1 - tight) * 2.4 * Math.sin(u * 1.6), first[2]]; }).reverse();
    const a = ph - n * 2 * PI, frontOf = (p) => (p[2] - lv) * .82 - p[1] * .57 > -.1;
    // the hand carries the thread round: while it winds, the thread leaves the needle there and swings over and under it
    const sw = Math.sin(PI * cl(w)) , lift = [0, 5 * Math.cos(a) * sw, 4.5 * Math.sin(a) * sw], from = add(last, [0, 0, 0]);
    const loopEnd = [from[0] + .2, from[1], from[2]], hp = hole, L = Math.max(rest, 1); const loop = past <= 0 ? bow(loopEnd, hp, L, [0, -1], 70).map((p, i, P) => { const u = i / (P.length - 1), k = Math.sin(PI * Math.min(1, u * 2)) ** 2; return [p[0], p[1] + lift[1] * k, Math.max(.5, mix(p[2], .5, Math.sin(PI * u)) + lift[2] * k)]; }) : null;
    const back = [], front = []; let run = [turns[0]], f = frontOf(turns[0]); const put = (r, f) => { if (r.length > 1) (f ? front : back).push(r); }; if (n > .01) { for (let i = 1; i <= m; i++) { const g = frontOf(turns[i]); run.push(turns[i]); if (g !== f) { put(run, f); run = [turns[i - 1], turns[i]]; f = g; } } put(run, f); }
    // past the eye the loop runs through the turns and gets shorter, till they close on the end
    const strand = past > 0 ? [...Array(25)].map((_, i) => { const u = i / 24; return [mix(hp[0], kx + wide / 2, u), 0, mix(HH, lv, u) - .12 * Math.sin(PI * u)]; }) : null, q = rest / 2, loop2 = past > 0 && rest > 1.2 ? (() => { const s = kx + wide / 2, b = [s, -.2, lv], c = [s, .2, lv], o = Math.min(q * .42, 9); return smooth([b, [s + q * .35, -o * .7, .6], [s + q * .75, -o, .5], [s + q * .96, -o * .1, .5], [s + q * .75, o * .7, .5], [s + q * .35, o * .5, .6], c], 12); })() : null;
    // the loop swings from hanging below the needle to lying out behind the turns
    const mixL = past > 0 ? ss(0, 16, past) : 0, hang = past > 0 && mixL < 1 && loop2 ? bow([kx + wide / 2, -.2, lv], [kx + wide / 2, .2, lv], rest, [0, -1], loop2.length - 1).map((p, i, P) => [p[0], p[1], mix(p[2], .5, Math.sin(PI * i / (P.length - 1)))]) : null, lp = hang ? hang.map((p, i) => p.map((v, c) => mix(v, loop2[i][c], mixL))) : loop2;
    layers(B, () => { for (const r of back) B.thread(r, R); if (loop) B.thread(loop.slice(0), R); if (lp) B.thread(lp, R); if (strand) B.thread(strand, R); }, () => needle(B, [tip, 0, HH], [tip + LEN, 0, HH], { w: 1.7 }), () => { for (const r of front) B.thread(r, R); B.thread(tail, R); if (loop) B.thread(loop.slice(-9), R); if (loop && n > .01 && frontOf(last)) B.thread(loop.slice(0, 7), R); });
    B.fade(30); return B.out; };
  const sc = scenes([[one], [two, 4.05, 4.5]]); return { dur: 7.6 + 4.6 / .6 + 1.2, out: sc.out, draw: (t) => sc.draw(t < 4.8 ? t * .5 : t < 7.6 ? 2.4 + (t - 4.8) * .75 : 4.5 + (t - 7.6) * .6) };
};
