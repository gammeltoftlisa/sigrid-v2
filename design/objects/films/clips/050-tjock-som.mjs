// 50. Seen from the side. The toe climbs the thick seam and the foot leans. A folded piece of cloth is pushed in under the heel, the foot is level again, and the seam goes evenly across.
import { Studio, seg, mix, cl, ss, INK } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { needleAt, fedAt, pace } from '../blocks/machine.js'; import { Ink, poly, box, ell } from '../blocks/ink.js'; import { needle } from '../blocks/parts.js';
export default async () => {
  const MM = 74, S = new Studio({ mm: MM, sh: .3, ky: .36, kz: 1, cx: 2, cy: 15.5, at: [0, 0, 0], reach: 62, soft: 24, light: [-.5, -.45, 1] }), K = 1280 / MM, I = new Ink(), T = .9, o = { ...cotton(K), t: T }, L = 3.3, H0 = 1.8, HI = 4.2, W = 23, D = 13, DUR = 9.8;
  // the toe points to the right, where the sewer sits; the cloth is fed to the left. The thick seam starts at A, on the cloth
  const A = 14.6, N1 = 2, N2 = 12, GO1 = 1.15, ST1 = 2.7, GO2 = 5.05, ST2 = 8, p1 = pace((t) => ss(0, .25, t) * (1 - .6 * ss(.9, 1.5, t)), ST1 - GO1, N1 + .5), p2 = pace((t) => (.4 + .6 * ss(.2, .9, t)) * (1 - .6 * ss(2.3, 2.95, t)), ST2 - GO2, N2 - N1 - .5);
  const turns = (t) => t < GO2 ? p1(cl(t - GO1, 0, ST1 - GO1)) : N1 + .5 + p2(cl(t - GO2, 0, ST2 - GO2)), uE = .32;
  const hump = (u) => HI * ss(A - .7, A + .7, u) * (1 - ss(A + W - .7, A + W + .7, u)), topAt = (u) => H0 + hump(u);
  const under = (X) => X < 3.4 ? 0 : X < 7 ? mix(0, .5, (X - 3.4) / 3.6) : X < 10 ? mix(.5, 1.8, (X - 7) / 3) : mix(1.8, 3.9, (X - 10) / 2.6), lean0 = (f) => { let q = 0; for (let X = -4; X <= 12.6; X += .2) q = Math.max(q, (hump(X + f) - under(X)) / (X + 25)); return q; }; let hold;
  return { dur: DUR, out: S.out, draw(t) { const c = turns(t), feed = fedAt(c) * L, x = S.ctx; S.begin(); x.clearRect(0, 0, 1280, 960);
    // the folded piece comes in from behind, under the raised heel
    const come = seg(t, 2.95, 4.2), sh0 = N1 * L - 5.5, shim = (come < 1 ? mix(-64, sh0, come) : sh0) - (feed - N1 * L) * (come === 1), up = seg(t, 8.15, 8.9), dn = 1 - seg(t, .35, .95);
    // the foot: how far its toe has climbed; with the folded piece under the heel it is level, at the height of the seam
    const front = shim, flat = t > 4.2 ? 1 : ss(-28.5, -17, front) * (come > 0), air = 13 * up + 4.6 * dn; let lean = 0; for (let i = -4; i <= 4; i++) lean += lean0(feed + i * .45) / 9; if (t > ST1 + .1) lean = hold ??= [-4, -3, -2, -1, 0, 1, 2, 3, 4].reduce((q, i) => q + lean0(N1 * L + i * .45) / 9, 0); lean = Math.atan(Math.max(0, lean)) * (1 - flat); const ang = lean, lift = mix(16.3 * Math.sin(ang) - 4.3 * (1 - Math.cos(ang)), HI, flat) + air;
    const cx = (u) => u - feed, strip = (y0, y1, h, t0, seed, from, to, bump, nx = 260) => S.cloth(nx, 12, (i, j) => { const u = mix(from, to, i / nx); return [cx(u), mix(y0, y1, j / 12), h + (bump ? hump(u) : 0)]; }, (i, j) => [mix(from, to, i / nx), mix(y0, y1, j / 12)], { ...o, t: t0, seed, flip: seed % 2 === 0 });
    strip(-D, D, T / 2, T, 5, -50, 95); strip(-D, D, T * 1.5, T, 22, -50, 95, true);
    // the layers inside the thick seam
    for (let k = 0; k < 5; k++) strip(-D + .05, D, T * 1.5 + .88 * k - .02, .8, 31 + k, A + .3, A + W - .3, false, 60);
    // the folded piece: one cloth, folded over itself
    const n = 200, r = HI / 8, turn = Math.PI * r, LEN = 21, P = []; { let s = 0; const tot = 4 * LEN + 3 * turn; for (let i = 0; i <= n; i++) { s = tot * i / n; let q = s, k = 0; while (k < 3 && q > LEN + turn) { q -= LEN + turn; k++; } const dir = k % 2 ? -1 : 1, e = q > LEN ? (q - LEN) / r : 0, b = Math.min(q, LEN); P.push([(dir > 0 ? b : LEN - b) + dir * r * Math.sin(e), r + 2 * r * k + r * (1 - Math.cos(e))]); } }
    if (t > 2.9) S.cloth(n, 10, (i, j) => [shim - LEN + P[i][0], mix(-D + 2, D - 2, j / 10), H0 + P[i][1]], (i, j) => [i * .5, mix(-D, D, j / 10)], { ...o, t: 2 * r * .96, seed: 47 });
    // stitches along the middle, over whatever is there
    const done = Math.max(0, Math.floor(c - uE)); for (let k = -10; k < done; k++) { const pt = []; for (let i = 0; i <= 14; i++) { const q = i / 14, u = (k + mix(.05, .95, q)) * L; pt.push([cx(u), 0, topAt(u) - .3 + .5 * Math.sin(Math.PI * q) ** .45]); } S.thread(pt, .3); }
    S.render({ table: .2 }); S.flush();
    // the machine, drawn over it. to(x, y, h): the room's place in the picture; the foot turns round its pin
    const g = I.begin(), PX = -8.7, PH = 4.3, on = topAt(feed), C = Math.cos(ang), Sn = Math.sin(ang), to = (X, Y, h) => S.at(X, Y, h), ft = (X, Y, h) => { const a = X - PX, b = h - PH; return to(PX + a * C - b * Sn, Y, H0 + lift + PH + a * Sn + b * C); };
    // needle and its thread, cut off where they go into the cloth
    const ny = needleAt(c) + 9 * up, tip = to(0, 0, on - 6.6 + ny), surf = to(0, 0, on)[1], sc = 1.02, clip = new Path2D(); clip.rect(0, 0, 1280, surf); clip.ellipse(tip[0], surf, 13, 5, 0, 0, Math.PI);
    const bar = to(0, 0, 0)[0], eyeY = tip[1] - 70 * sc;
    const drawNeedle = () => { if (tip[1] > surf + 2) { g.save(); g.filter = 'blur(4px)'; g.globalAlpha = .4; g.fillStyle = INK; g.beginPath(); g.ellipse(tip[0] + 3, surf + 3, 15, 6, 0, 0, 7); g.fill(); g.restore(); } g.save(); g.clip(clip); g.translate(tip[0], tip[1]); g.scale(sc, sc); needle(I, 0, -610, { turn: .25 }); g.restore(); };
    // the sole: its upper face, and its side towards us. Slot for the needle in the upper face
    const face = (Y) => [[-26, .5], [-25.4, 0], [3.4, 0], [7, .5], [10, 1.8], [12.6, 3.9], [12.1, 5], [9.4, 3.4], [6.4, 2.1], [3.2, 1.7], [-25.6, 1.7]].map(([X, h]) => ft(X, Y, h)), top = [[-25.6, 1.7], [3.2, 1.7], [6.4, 2.1], [9.4, 3.4], [12.1, 5]], Y0 = -7, Y1 = 7;
    // its shadow on the cloth
    g.save(); g.globalCompositeOperation = 'source-over'; g.filter = `blur(${8 + 3 * air}px)`; g.globalAlpha = .22 / (1 + .12 * air); g.fillStyle = INK; g.fill(poly([to(-24, Y0 - 1.4, H0 + HI * flat * (1 - up * .3)), to(9, Y0 - 1.4, H0 + HI * flat * (1 - up * .3)), to(9, Y0 + 3, H0 + lift), to(-24, Y0 + 3, H0 + lift)])); g.restore();
    const up1 = poly([...top.map(([X, h]) => ft(X, Y0, h)), ...top.map(([X, h]) => ft(X, Y1, h)).reverse()]); I.shape(up1, { w: 8 });
    const slot = poly([ft(-2.2, 2.6, 1.7), ft(4, 2.6, 1.75), ft(8.4, 2.2, 2.9), ft(11.4, 2.2, 4.7), ft(11.7, -2.2, 4.8), ft(8.6, -2.2, 3), ft(4, -2.6, 1.75), ft(-2.2, -2.6, 1.7)]); I.fill(slot, '#cfd2d4'); I.line(slot, 4);
    // the thread: from the last stitch to the eye, and up on the other side of the needle
    const last = to(cx(done * L), 0, topAt(done * L)), ey = [tip[0], eyeY]; if (eyeY < surf) I.thread([...Array(13)].map((_, i) => { const q = i / 12; return [mix(last[0], ey[0], q), mix(last[1], ey[1], q) + 10 * Math.sin(Math.PI * q) * (1 - needleAt(c) / 9)]; }), { w: 4.6 });
    drawNeedle(); g.save(); g.clip(clip); I.thread([ey, [ey[0] + 15, ey[1] - 120], [ey[0] + 24, ey[1] - 330], [ey[0] + 60, ey[1] - 700]].reduce((o, q, i, P) => i ? [...o, ...[...Array(12)].map((_, k) => { const u = (k + 1) / 12; return [mix(P[i - 1][0], q[0], u), mix(P[i - 1][1], q[1], u)]; })] : [q], []), { w: 4.6 }); g.restore();
    { const y1 = tip[1] - 610 * sc + 96; I.rod(tip[0], 33, y1 - 700, y1, { e: 8, seed: 5 }); I.rod(tip[0], 43, y1 - 92, y1 - 4, { e: 9, top: true, seed: 9, shade: .8 }); }
    const near = poly([...top.map(([X, h]) => ft(X, Y0, h)), ...top.map(([X, h]) => ft(X, -2.7, h)).reverse()]); I.shape(near, { w: 4, drop: 0 }); const side = poly(face(Y0)); I.shape(side, { w: 8 }); I.within(side, () => { for (let i = 0; i < 12; i++) { const X = 11.6 - i * .75 - i * i * .05; I.dash(...ft(X, Y0, .1 + 4.5 * cl((X - 3) / 9) ** 1.6), ...ft(X, Y0, 1.5 + 3.4 * cl((X - 3) / 9) ** 1.5), 5 - i * .33); } });
    // the two blocks with the pin between them, and the holder standing straight up on it
    const blk = (Y, w) => { const p = poly([[-13.6, 1.7], [-13.6, 4.6], [-12, 6.2], [-6.6, 6.2], [-5, 4.6], [-5, 1.7]].map(([X, h]) => ft(X, Y, h))); I.shape(p, { w }); return p; }; blk(4.4, 7);
    const hx = to(PX, 0, 0)[0], hb = to(PX, 0, H0 + lift + 3.4)[1], hw = 4.1 * K, neck = box(hx - hw * .62, hb - 9.5 * K, hw * 1.24, 9.5 * K, 6); I.shape(neck); I.within(neck, () => { for (const [q, w] of [[.2, 3], [.42, 5], [.62, 8], [.82, 12]]) I.dash(hx + hw * .62 * q, hb - 9 * K, hx + hw * .62 * q, hb - 4, w); });
    const b1 = hb - 8.6 * K, body = box(hx - hw, -60, hw * 2, b1 + 60, 7); I.shape(body); I.within(body, () => { for (const [q, w] of [[-.7, 4], [.1, 4], [.38, 6], [.6, 10], [.8, 15]]) I.dash(hx + hw * q, Math.min(-50, b1 - 420), hx + hw * q, b1 - 10, w); });
    const ky = b1 - 5.2 * K, kr = 3.5 * K, kn = poly([...Array(192)].map((_, i) => { const a = i / 192 * 2 * Math.PI, q = kr + 3 * Math.cos(a * 24); return [hx + q * Math.cos(a), ky + q * Math.sin(a)]; })); I.shape(kn); I.within(kn, () => { for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * 2 * Math.PI, u = Math.cos(a), v = Math.sin(a); I.dash(hx + u * kr, ky + v * kr, hx + u * (kr - 13), ky + v * (kr - 13), 3 + 3 * cl(u * .6 + v * .7)); } }); I.line(ell(hx, ky, kr * .74, kr * .74), 3.4); I.swell(ell(hx, ky, kr * .6, kr * .6, 5, 80, 18), 5);
    const fb = blk(-4.4, 8); I.within(fb, () => { for (const [X, w] of [[-7.6, 3], [-6.7, 5], [-5.8, 8]]) I.dash(...ft(X, -4.4, 2), ...ft(X, -4.4, 5.6), w); }); const pn = ft(PX, -4.4, PH); I.shape(poly(ell(...pn, 15, 15)), { w: 5, drop: 0 });
    x.drawImage(I.out, 0, 0); S.fade(46); } };
};
