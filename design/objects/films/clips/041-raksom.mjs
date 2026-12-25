// 41. The foot comes down, the needle goes down and up, and the cloth is fed when the needle is up. The cloth's edge follows the plate's line.
import { Studio, INK, seg, mix, cl, ss } from '../engine/engine.js';
import { cotton } from '../engine/cloths.js';
export default async () => {
  const K = 3.2, U = 8, OX = 86, OY = 84, S = new Studio({ mm: 50, sh: -.42, ky: .5, kz: 1, cx: -(OX - 80) / K, cy: (OY - 60) / K, at: [0, 0, 0], reach: 62, floor: -.9, soft: 26 });
  const [f, p] = await Promise.all(['foot', 'plate'].map(async (k) => (await fetch(`/tools/${k}.json`)).json())), path = (d) => new Path2D(d), G = { bar: f.bar, front: f.front, needle: f.needle }; for (const g of Object.values(G)) g.forEach((q) => { q.p = path(q.d); if (q.clip) q.c = path(q.clip); }); const PL = Object.fromEntries(['all', 'ink', 'seams'].map((k) => [k, new Path2D(p[k])]));
  const ST = 3.4, N = 12, ND = -5 / 3, DOWN = .9, GO = 1.35, STOP = 8.3, DUR = 9.8, EDGE = 10.75, UP = 9, T = .45;
  // the machine starts slowly, finds its pace and slows down to a stop with the needle up
  const sp = (t) => (.34 + .66 * ss(GO + 1.6, GO + 3, t)) * ss(GO - .05, GO + .25, t) * (1 - .7 * ss(STOP - .7, STOP - .05, t)) * (t < STOP), M = 1200, ph = [0]; for (let i = 1; i <= M; i++) ph.push(ph[i - 1] + sp((i - .5) / M * DUR)); const tot = ph[M]; const phase = (t) => { const q = cl(t / DUR) * M, i = Math.min(M - 1, q | 0); return mix(ph[i], ph[i + 1], q - i) / tot * N; };
  // one turn: needle up, down, up again; the cloth moves only while it is out of the cloth
  const fed = (c) => { const k = Math.floor(c), u = c - k; return (k + ss(.74, 1, u)) * ST; };
  // the foot and the needle are the ones of the tile "Pressarfot och nål", which is drawn in units of 5/6 mm round (80, 75.8)
  const Q = K / 1.2, place = (x, dy = 0) => { x.translate(OX, OY); x.scale(Q, Q); x.translate(-80, -75.8 + dy); }, PX = 160 / 430 / Q, LOW = 17.2, eye0 = [OX + .84 * Q, OY + (62 + LOW - 75.8) * Q];
  const drawing = (x, g) => { for (const { p, k, w, c } of g) { x.save(); if (c) x.clip(c); if (k === 'sw') x.translate(.4, .5); x.lineWidth = w * PX; x.strokeStyle = k === 'hl' ? '#fff' : INK; x.fillStyle = k === 'fi' ? '#fff' : INK; if (k === 'fi' || k === 'h' || k === 'sw') x.fill(p); if (k !== 'fi' && k !== 'h') x.stroke(p); x.restore(); } }, sole = path(f.sole.all), soleInk = path(f.sole.ink), over = path(f.sole.over), VZ = 90 / 160, foot = (x) => { x.save(); x.translate(32, 26); x.scale(VZ, VZ); x.fillStyle = '#fff'; x.fill(sole); x.fillStyle = INK; x.fill(soleInk); x.restore(); };
  // the block with the screw sits a little higher than in the tile, so that the finished seam is seen coming out behind the foot
  const UPP = 3.8, B = (X, D, H) => `${(80 + X + .42 * D).toFixed(2)} ${(74 + .5 * D - H).toFixed(2)}`, H1 = 9.4 + UPP, side = `M${B(-2.8, -16, 0)}L${B(-2.8, -9, 0)}L${B(2.8, -9, 0)}L${B(2.8, -9, H1)}L${B(2.8, -16, H1)}L${B(-2.8, -16, H1)}Z`;
  const ankle = [['sw', side, 3], ['st', side, 3], ['fi', side], ['ln', `M${B(-2.8, -9, 0)}L${B(-2.8, -9, H1)}`, 1], ['h', [[-2.1, .09], [-.6, .13], [.5, .19], [1.3, .24], [2, .28]].map(([X, w]) => `M${B(X, -9, H1 - .7)}L${B(X + w, -9, H1 / 2)}L${B(X, -9, .5)}L${B(X - w, -9, H1 / 2)}Z`).join('')]].map(([k, d, w]) => ({ k, p: path(d), w }));
  // where the needle goes through: the cloth gives a little round it, and a stitch lies there as soon as the eye has gone under
  const HX = OX - .42 * ND * K, HY = OY - .5 * ND * K, TIPY = OY + (69.2 + LOW - 75.8) * Q, EYE = (HY - eye0[1]) / K, uE = Math.acos(cl(2 * -EYE / UP, 0, 2) - 1) / (2 * Math.PI), TIP = path('M80.3 64L81.42 64Q81.2 66.6 80.76 69.2Q80.44 66.6 80.3 64Z'), GLINT = path('M80.58 63.95L80.92 63.95Q80.86 66 80.74 67.4Q80.62 66 80.58 63.95Z'), BODY = path('M0 -99H160V64.05H0Z');
  const X = -27, near = -70;
  return { dur: DUR, out: S.out, draw(t) { const x = S.ctx, c = phase(t), feed = fed(c), lift = 5.2 * (1 - seg(t, .35, DOWN)), needle = UP * (.5 + .5 * Math.cos(c * 2 * Math.PI)); S.begin(); x.clearRect(0, 0, 1280, 960);
    x.save(); x.scale(U, U); x.lineJoin = x.lineCap = 'round';
    // the needle plate with its lines
    x.save(); x.shadowColor = 'rgba(28,32,38,.22)'; x.shadowBlur = 26; x.shadowOffsetX = 12; x.shadowOffsetY = 16; x.fillStyle = '#fff'; x.fill(PL.all); x.restore(); x.fillStyle = INK; x.fill(PL.ink); x.strokeStyle = INK; x.lineWidth = .5; x.stroke(PL.seams); x.restore();
    const into = cl((TIPY - needle * K - HY) / K / 1.2), give = into;
    // two layers, right sides together: the wrong side is up; the lower one shows just outside the edge
    const far = .3 + feed, nx = 90, ny = 200, o = { t: T, ...cotton(1280 / 50) };
    const swap = (h, dx, dy, sd, flip, line) => S.cloth(ny, nx, (j, i) => { const px = mix(EDGE + dx, X, i / nx), y = near + (far + dy - near) * (j / ny) ; const d2 = (px * px + (y - ND) ** 2) / 1.5; return [px, y, h - (line ? .5 * give * Math.exp(-d2) : 0)]; }, (j, i) => [near + (far + dy - near) * (j / ny) - feed, mix(EDGE + dx, X, i / nx)], { ...o, seed: sd, flip });
    swap(-.9 + T / 2, .45, .45, 5, false, 0); swap(-T / 2, 0, 0, 21, true, 1);
    // the seam: every stitch lies between two holes and follows the cloth
    const holes = Math.floor(c + .5), done = Math.floor(c - uE), y = (k) => ND + feed - k * ST; const r = .27;
    for (let k = 0; k < done; k++) { const a = y(k), b = y(k + 1), pt = []; for (let i = 0; i <= 14; i++) { const u = i / 14, e = Math.sin(Math.PI * u); pt.push([0, mix(a, b, .05 + .9 * u), -.42 + .56 * Math.pow(e, .45)]); } S.thread(pt, r); }
    S.render({ table: .2 }); S.flush();
    x.save(); x.scale(U, U); x.lineJoin = x.lineCap = 'round';
    // the foot's shadow on the cloth, softer and further away while it is up
    x.save(); x.globalCompositeOperation = 'source-atop'; x.filter = `blur(${8 + lift * 5}px)`; x.globalAlpha = .34 - lift * .03; x.translate(1.2 + lift * .9, 1.5 + lift * 0); x.fillStyle = INK; place(x); x.translate(32, 26); x.scale(VZ, VZ); x.fill(sole); x.restore();
    const dn = needle, ny0 = -dn * K, eye = [eye0[0], eye0[1] + ny0], last = Math.max(0, done), hd = Math.min(ND + ST, y(last)), hy = OY - .5 * hd * K, hx = OX - .42 * hd * K;
    // the hole in the needle's way and the thread that runs from the last stitch up to the eye
    const go = (part) => { x.save(); x.translate(0, -lift * K); part(); x.restore(); };
    go(() => { place(x); foot(x); drawing(x, G.bar); drawing(x, ankle); x.save(); const m = new DOMMatrix([VZ, 0, 0, VZ, 32, 26]), c = new Path2D(); c.addPath(over, m); x.clip(c); foot(x); x.restore(); x.translate(0, -UPP); drawing(x, G.front); });
    x.save();
    // the needle is cut off in a soft bow where the cloth closes round it, with a small shadow in the hole
    const surf = HY, w = 1.15 + .75 * cl((TIPY - needle * K - HY) / 34), above = new Path2D(); above.rect(0, 0, 160, surf); above.ellipse(HX, surf, w + 1, .75, 0, 0, Math.PI);
    if (into > 0) { x.save(); x.globalAlpha = .5 * into; x.filter = 'blur(4px)'; x.fillStyle = INK; x.beginPath(); x.ellipse(HX + .5, surf + .35, w + .9, 1.15, 0, 0, 7); x.fill(); x.restore(); }
    x.lineWidth = .62; x.strokeStyle = INK;
    if (c > uE && eye[1] < surf) { x.beginPath(); x.moveTo(hx, hy); const sl = needle / UP; x.quadraticCurveTo(mix(hx, eye[0], .4), mix(hy, eye[1], .35) + .6 * (1 - sl), eye[0], eye[1]); x.stroke(); }
    x.clip(above); x.translate(0, ny0); x.save(); place(x, LOW); x.fillStyle = INK; x.fill(TIP); x.fillStyle = '#fff'; x.fill(GLINT); x.clip(BODY); drawing(x, G.needle); x.restore();
    x.beginPath(); x.moveTo(eye0[0], eye0[1]); x.bezierCurveTo(eye0[0] + 2.6, eye0[1] - 9, eye0[0] + 4.6, eye0[1] - 26, eye0[0] + 7, eye0[1] - 46); x.bezierCurveTo(eye0[0] + 9, eye0[1] - 66, eye0[0] + 12, eye0[1] - 90, eye0[0] + 14, eye0[1] - 125); x.stroke(); 
    x.restore(); x.restore(); S.fade(46); } };
};
