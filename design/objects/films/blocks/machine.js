// S1: the machine at the needle: plate, ordinary foot, needle and thread, with the cloth between them. A clip says how the needle, the foot and the cloth move.
import { Studio, INK, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js';
// ND: where the needle goes down (y, mm; x is 0). ST: a stitch. UP: how high the needle goes. EDGE: from the needle to the cloth's edge along the plate's line
export const ND = -5 / 3, ST = 3.4, UP = 9, EDGE = 10.75, T = .45;
// the needle over one turn, up at whole numbers and down at halves; the cloth is fed while it is out of the cloth
export const needleAt = (c) => UP * (.5 + .5 * Math.cos(c * 2 * Math.PI)), fedAt = (c) => { const k = Math.floor(c); return k + ss(.74, 1, c - k); };
// the same, drawn along more softly: from the moment the point is out of the cloth. For quick seams, where the short pull looks jerky
export const softAt = (c) => { const k = Math.floor(c); return k + ss(.6, 1, c - k); };
// the machine's pace as a table: speed(t) in any unit, stops at n turns
export const pace = (speed, dur, n, M = 1200) => { const ph = [0]; for (let i = 1; i <= M; i++) ph.push(ph[i - 1] + speed((i - .5) / M * dur)); const tot = ph[M]; return (t) => { const q = cl(t / dur) * M, i = Math.min(M - 1, q | 0); return mix(ph[i], ph[i + 1], q - i) / tot * n; }; };
// zoom: smaller shows more round the needle; up, left: moves the machine in the picture
export default async function machine({ zoom = 1, up = 0, left = 0, plate = true, foot: kind = '', also } = {}) {
  const K = 3.2, U = 8, OX = 86, OY = 84, S = new Studio({ mm: 50 / zoom, sh: -.42, ky: .5, kz: 1, cx: -(OX - left - 80) / K, cy: (OY - up - 60) / K, at: [0, 0, 0], reach: 62 / Math.min(1, zoom), floor: -.9, soft: 26 });
  // foot: 'zip' puts the narrow zip foot on, with the needle in the notch on its right side
  const [f, p] = await Promise.all(['foot', 'plate'].map(async (k) => (await fetch(`/tools/${k}.json`)).json())), path = (d) => new Path2D(d); if (kind) f.sole = await (await fetch(`/tools/foot-${kind}.json`)).json(); const G = { bar: f.bar, front: f.front, needle: f.needle }; for (const g of Object.values(G)) g.forEach((q) => { q.p = path(q.d); if (q.clip) q.c = path(q.clip); }); const PL = Object.fromEntries(['all', 'ink', 'seams'].map((k) => [k, new Path2D(p[k])]));
  // the foot and the needle are the ones of the tile "Pressarfot och nål", which is drawn in units of 5/6 mm round (80, 75.8)
  const Q = K / 1.2, place = (x, dy = 0) => { x.translate(OX, OY); x.scale(Q, Q); x.translate(-80, -75.8 + dy); }, PX = 160 / 430 / Q, LOW = 17.2, eye0 = [OX + .84 * Q, OY + (62 + LOW - 75.8) * Q];
  const drawing = (x, g) => { for (const { p, k, w, c } of g) { x.save(); if (c) x.clip(c); if (k === 'sw') x.translate(.4, .5); x.lineWidth = w * PX; x.strokeStyle = k === 'hl' ? '#fff' : INK; x.fillStyle = k === 'fi' ? '#fff' : INK; if (k === 'fi' || k === 'h' || k === 'sw') x.fill(p); if (k !== 'fi' && k !== 'h') x.stroke(p); x.restore(); } }, sole = path(f.sole.all), soleInk = path(f.sole.ink), over = path(f.sole.over), VZ = 90 / 160, foot = (x) => { x.save(); x.translate(32, 26); x.scale(VZ, VZ); x.fillStyle = '#fff'; x.fill(sole); x.fillStyle = INK; x.fill(soleInk); x.restore(); };
  // a second foot to change to: also: 'zip'
  const cut = (q) => ({ sole: path(q.all), ink: path(q.ink), over: path(q.over) }), KIT = { own: cut(f.sole), ...(also && { [also]: cut(await (await fetch(`/tools/foot-${also}.json`)).json()) }) }, shoe = (x, q) => { x.save(); x.translate(32, 26); x.scale(VZ, VZ); x.fillStyle = '#fff'; x.fill(q.sole); x.fillStyle = INK; x.fill(q.ink); x.restore(); };
  // the block with the screw sits a little higher than in the tile, so that the finished seam is seen coming out behind the foot
  const UPP = 3.8, B = (X, D, H) => `${(80 + X + .42 * D).toFixed(2)} ${(74 + .5 * D - H).toFixed(2)}`, H1 = 9.4 + UPP, side = `M${B(-2.8, -16, 0)}L${B(-2.8, -9, 0)}L${B(2.8, -9, 0)}L${B(2.8, -9, H1)}L${B(2.8, -16, H1)}L${B(-2.8, -16, H1)}Z`;
  const ankle = [['sw', side, 3], ['st', side, 3], ['fi', side], ['ln', `M${B(-2.8, -9, 0)}L${B(-2.8, -9, H1)}`, 1], ['h', [[-2.1, .09], [-.6, .13], [.5, .19], [1.3, .24], [2, .28]].map(([X, w]) => `M${B(X, -9, H1 - .7)}L${B(X + w, -9, H1 / 2)}L${B(X, -9, .5)}L${B(X - w, -9, H1 / 2)}Z`).join('')]].map(([k, d, w]) => ({ k, p: path(d), w }));
  // where the needle goes through: the cloth gives a little round it, and a stitch lies there as soon as the eye has gone under
  const HX = OX - .42 * ND * K, HY = OY - .5 * ND * K, TIPY = OY + (69.2 + LOW - 75.8) * Q, EYE = (HY - eye0[1]) / K, uE = Math.acos(cl(2 * -EYE / UP, 0, 2) - 1) / (2 * Math.PI), TIP = path('M80.3 64L81.42 64Q81.2 66.6 80.76 69.2Q80.44 66.6 80.3 64Z'), GLINT = path('M80.58 63.95L80.92 63.95Q80.86 66 80.74 67.4Q80.62 66 80.58 63.95Z'), BODY = path('M0 -99H160V64.05H0Z');
  const lens = (x) => { x.translate(640, 480); x.scale(zoom, zoom); x.translate(-640, -480); x.scale(U, U); x.translate(-left, -up); x.lineJoin = x.lineCap = 'round'; };
  // turned: how many turns are done, for when the eye has gone under and a stitch lies there
  const laid = (c) => Math.max(0, Math.floor(c - uE));
  // needle: height over its lowest; lift: the foot, mm; cloth(give): lays the cloth, give 0–1 is how far the needle has pushed it down; stitches: [[x, y], [x, y]] …;
  // only: [x, y, h] draws just the needle, over that place on the cloth; high: how much higher it's held than its own stroke, mm
  // swing: the needle to the side, mm (zigzag); deep: how high the surface is where it goes in, mm, when that isn't the cloth's top; a stitch may also be { pts } in the room
  // size: only the needle, drawn that much larger, for a picture that shows more than the machine's own
  // twin: two needles that far apart on one shank, mm; last is then two places
  // last: where the thread to the eye starts, or nothing; over(x): drawn on the cloth before the foot
  const draw = ({ needle, lift, cloth, stitches = [], last, over: on, fade = 46, only, high = 0, swing = 0, shoes, lever = 0, deep = 0, twin = 0, size = 1 }) => { const x = S.ctx; S.begin(); x.clearRect(0, 0, 1280, 960);
    x.save(); lens(x);
    // the needle plate with its lines
    if (plate) { x.save(); x.shadowColor = 'rgba(28,32,38,.22)'; x.shadowBlur = 26; x.shadowOffsetX = 12; x.shadowOffsetY = 16; x.fillStyle = '#fff'; x.fill(PL.all); x.restore(); x.fillStyle = INK; x.fill(PL.ink); x.strokeStyle = INK; x.lineWidth = .5; x.save(); x.clip(PL.all); x.stroke(PL.seams); x.restore(); if (zoom < 1) x.stroke(PL.all); } x.restore();
    const into = cl((TIPY - needle * K - HY) / K / 1.2) * (high < .1); cloth(into);
    for (const q of stitches) { if (q.pts) { S.thread(q.pts, .27); continue; } const [a, b, lap = 0, up = 0] = q, pt = []; for (let i = 0; i <= 14; i++) { const u = i / 14, w = .05 + .9 * u, e = Math.sin(Math.PI * u); pt.push([mix(a[0], b[0], w), mix(a[1], b[1], w), up - .42 + (.56 + lap) * Math.pow(e, .45)]); } S.thread(pt, .27); }
    S.render({ table: .2 }); S.flush(); if (on) { x.save(); lens(x); on(x, (X, Y, h = 0) => [OX + (X + S.view.sh * (Y - 0)) * K, OY - (S.view.ky * Y + h) * K], K); x.restore(); }
    x.save(); lens(x);
    const pic = ([X, Y, h = 0]) => [OX + (X + S.view.sh * Y) * K, OY - (S.view.ky * Y + h) * K], go0 = only ? pic(only).map((v, i) => v - [HX, HY][i]) : [0, 0]; x.translate(...go0); if (size !== 1) { x.translate(HX, HY); x.scale(size, size); x.translate(-HX, -HY); }
    // the foot's shadow on the cloth, softer and further away while it is up
    if (!only && !shoes) { x.save(); x.globalCompositeOperation = 'source-atop'; x.filter = `blur(${8 + lift * 5}px)`; x.globalAlpha = .34 - lift * .03; x.translate(1.2 + lift * .9, 1.5 + lift * 0); x.fillStyle = INK; place(x); x.translate(32, 26); x.scale(VZ, VZ); x.fill(sole); x.restore(); }
    const dn = needle + high, ny0 = -dn * K, eye = [eye0[0], eye0[1] + ny0];
    // the hole in the needle's way and the thread that runs from the last stitch up to the eye
    const go = (part) => { x.save(); x.translate(0, -lift * K); part(); x.restore(); };
    // loose feet: { k, x, h } mm: which, to the side, over the plate. The holder has a slot underneath that the foot's pin goes up into, and a lever behind it
    if (shoes) { const each = (part) => shoes.forEach((q) => { x.save(); x.translate(q.x * K, (-q.h + (q.x + 0) * 0) * K); place(x); part(KIT[q.k]); x.restore(); });
      shoes.forEach((q) => { x.save(); x.globalCompositeOperation = 'source-atop'; x.filter = `blur(${8 + q.h * 5}px)`; x.globalAlpha = Math.max(.1, .34 - q.h * .03); x.translate(q.x * K + 1.2 + q.h * .9, 1.5); x.fillStyle = INK; place(x); x.translate(32, 26); x.scale(VZ, VZ); x.fill(KIT[q.k].sole); x.restore(); });
      go(() => { place(x); const L = 5 * lever; x.save(); x.translate(-L * .2, L * .5); const p = path('M62.6 58.2L76 58.2L76 61.8L62.6 61.8Q60.4 60 62.6 58.2Z'); x.strokeStyle = x.fillStyle = INK; x.lineWidth = 3 * PX; x.save(); x.translate(.4, .5); x.fill(p); x.stroke(p); x.restore(); x.stroke(p); x.fillStyle = '#fff'; x.fill(p); x.restore(); });
      each((q) => { shoe(x, q); });
      go(() => { place(x); drawing(x, G.bar); drawing(x, ankle); x.fillStyle = INK; x.beginPath(); x.ellipse(...B(0, -9, 0).split(' ').map(Number), 1.25, 1.7, 0, Math.PI, 2 * Math.PI); x.fill(); });
      each((q) => { x.save(); const c = new Path2D(); c.addPath(q.over, new DOMMatrix([VZ, 0, 0, VZ, 32, 26])); x.clip(c); shoe(x, q); x.restore(); });
      go(() => { place(x); x.translate(0, -UPP); drawing(x, G.front); }); }
    if (!only && !shoes) go(() => { place(x); foot(x); drawing(x, G.bar); drawing(x, ankle); x.save(); const m = new DOMMatrix([VZ, 0, 0, VZ, 32, 26]), c = new Path2D(); c.addPath(over, m); x.clip(c); foot(x); x.restore(); x.translate(0, -UPP); drawing(x, G.front); });
    if (twin) { const half = (s) => { x.save(); x.translate(s * twin / 2 * K, 0); }, ny = -(needle + high) * K, surf = HY, w = 1.15 + .75 * cl((TIPY - needle * K - HY) / 34);
      for (const [i, s] of [[0, -1], [1, 1]]) { half(s); if (into > 0) { x.save(); x.globalAlpha = .5 * into; x.filter = 'blur(4px)'; x.fillStyle = INK; x.beginPath(); x.ellipse(HX + .5, surf + .35, w + .9, 1.15, 0, 0, 7); x.fill(); x.restore(); }
        x.lineWidth = .62; x.strokeStyle = INK; const e = [eye0[0], eye0[1] + ny], q = last?.[i]; if (q && e[1] < surf) { const [hx, hy] = pic([q[0], q[1], 0]); x.beginPath(); x.moveTo(hx - s * twin / 2 * K, hy); x.quadraticCurveTo(mix(hx - s * twin / 2 * K, e[0], .4), mix(hy, e[1], .35) + .6 * (1 - needle / UP), ...e); x.stroke(); }
        const above = new Path2D(); above.rect(-200, -300, 600, surf + 300); above.ellipse(HX, surf, w + 1, .75, 0, 0, Math.PI); x.clip(above); x.translate(0, ny); x.save(); place(x, LOW); x.fillStyle = INK; x.fill(TIP); x.fillStyle = '#fff'; x.fill(GLINT); x.clip(BODY); x.clip(path('M0 38H160V99H0Z')); drawing(x, G.needle); x.restore(); x.beginPath(); x.moveTo(...eye0); x.bezierCurveTo(eye0[0] + 2.2 * s, eye0[1] - 9, eye0[0] + 3.4 * s, eye0[1] - 26, eye0[0] + 4.4 * s, eye0[1] - 46); x.bezierCurveTo(eye0[0] + 6 * s, eye0[1] - 66, eye0[0] + 8 * s, eye0[1] - 90, eye0[0] + 9 * s, eye0[1] - 125); x.stroke(); x.restore(); }
      // the shank and the block that holds them
      x.save(); x.translate(0, ny); place(x, LOW); x.save(); x.clip(path('M0 -99H160V33H0Z')); drawing(x, G.needle); x.restore(); const g2 = twin / 2.4, a = 80.9 - g2 - 3.2, b = 80.9 + g2 + 3.2, bl = path(`M${a} 32.4H${b}V41.4Q${b} 42.4 ${b - 1} 42.4H${a + 1}Q${a} 42.4 ${a} 41.4Z`);
      drawing(x, [['sw', bl, 3], ['st', bl, 3], ['fi', bl], ['h', path([.7, 1.7, 2.9, 4.3].map((d, i) => `M${b - d - .16 + i * .03} 33.4L${b - d + .2 - i * .03} 37.5L${b - d - .16 + i * .03} 41.6L${b - d - .5 + i * .06} 37.5Z`).join(''))]].map(([k, p, w]) => ({ k, p, w }))); x.restore(); x.restore(); S.fade(fade); return; }
    x.save(); x.translate(swing * K, 0);
    // the needle is cut off in a soft bow where the cloth closes round it, with a small shadow in the hole
    const surf = HY - deep * K, w = 1.15 + .75 * cl((TIPY - needle * K - HY) / 34), above = new Path2D(); above.rect(-200, -300, 600, surf + 300); above.ellipse(HX, surf, w + 1, .75, 0, 0, Math.PI);
    if (into > 0) { x.save(); x.globalAlpha = .5 * into; x.filter = 'blur(4px)'; x.fillStyle = INK; x.beginPath(); x.ellipse(HX + .5, surf + .35, w + .9, 1.15, 0, 0, 7); x.fill(); x.restore(); }
    x.lineWidth = .62; x.strokeStyle = INK;
    if (last && eye[1] < surf) { const [hx, hy] = pic([last[0], last[1], only ? only[2] + (last[2] || 0) : 0]).map((v, i) => v - go0[i] - (i ? 0 : swing * K)).map((v, i) => size === 1 ? v : [HX, HY][i] + (v - [HX, HY][i]) / size); x.beginPath(); x.moveTo(hx, hy); const sl = needle / UP; x.quadraticCurveTo(mix(hx, eye[0], .4), mix(hy, eye[1], .35) + .6 * (1 - sl), eye[0], eye[1]); x.stroke(); }
    x.clip(above); x.translate(0, ny0); x.save(); place(x, LOW); x.fillStyle = INK; x.fill(TIP); x.fillStyle = '#fff'; x.fill(GLINT); x.clip(BODY); drawing(x, G.needle); x.restore();
    x.beginPath(); x.moveTo(eye0[0], eye0[1]); x.bezierCurveTo(eye0[0] + 2.6, eye0[1] - 9, eye0[0] + 4.6, eye0[1] - 26, eye0[0] + 7, eye0[1] - 46); x.bezierCurveTo(eye0[0] + 9, eye0[1] - 66, eye0[0] + 12, eye0[1] - 90, eye0[0] + 14, eye0[1] - 125); x.stroke(); 
    x.restore(); x.restore(); S.fade(fade); };
  return { S, draw, laid, uE };
}
