// 41. The foot comes down, the needle goes down and up, and the cloth is fed when the needle is up. The cloth's edge follows the plate's line.
import { Studio, INK, seg, mix, cl, ss } from '../engine/engine.js';
import { cotton } from '../engine/cloths.js';
export default async () => {
  const K = 3.2, U = 8, OX = 86, OY = 84, S = new Studio({ mm: 50, sh: -.42, ky: .5, kz: 1, cx: -(OX - 80) / K, cy: (OY - 60) / K, at: [0, 0, 0], reach: 62, floor: -.9, soft: 26 });
  const [f, p] = await Promise.all(['foot', 'plate'].map(async (k) => (await fetch(`/tools/${k}.json`)).json())), G = Object.fromEntries(['all', 'ink', 'foot', 'needle', 'needleInk', 'clip'].map((k) => [k, new Path2D(f[k])])), PL = Object.fromEntries(['all', 'ink', 'seams'].map((k) => [k, new Path2D(p[k])]));
  const ST = 2.9, N = 14, ND = -1.5, DOWN = .9, GO = 1.35, STOP = 7.7, DUR = 9.4, EDGE = 10.75, UP = 8.2, T = .45;
  // the machine starts slowly, finds its pace and slows down to a stop with the needle up
  const sp = (t) => (.34 + .66 * ss(GO + 1.6, GO + 3, t)) * ss(GO - .05, GO + .25, t) * (1 - .7 * ss(STOP - .7, STOP - .05, t)) * (t < STOP), M = 1200, ph = [0]; for (let i = 1; i <= M; i++) ph.push(ph[i - 1] + sp((i - .5) / M * DUR)); const tot = ph[M]; const phase = (t) => { const q = cl(t / DUR) * M, i = Math.min(M - 1, q | 0); return mix(ph[i], ph[i + 1], q - i) / tot * N; };
  // one turn: needle up, down, up again; the cloth moves only while it is out of the cloth
  const fed = (c) => { const k = Math.floor(c), u = c - k; return (k + ss(.74, 1, u)) * ST; };
  const eye0 = f.eye, X = -27, near = -70;
  return { dur: DUR, out: S.out, draw(t) { const x = S.ctx, c = phase(t), feed = fed(c), lift = 5.2 * (1 - seg(t, .35, DOWN)), needle = UP * (.5 + .5 * Math.cos(c * 2 * Math.PI)); S.begin(); x.clearRect(0, 0, 1280, 960);
    x.save(); x.scale(U, U); x.lineJoin = x.lineCap = 'round';
    // the needle plate with its lines
    x.save(); x.shadowColor = 'rgba(28,32,38,.22)'; x.shadowBlur = 26; x.shadowOffsetX = 12; x.shadowOffsetY = 16; x.fillStyle = '#fff'; x.fill(PL.all); x.restore(); x.fillStyle = INK; x.fill(PL.ink); x.strokeStyle = INK; x.lineWidth = .5; x.stroke(PL.seams); x.restore();
    // two layers, right sides together: the wrong side is up; the lower one shows just outside the edge
    const far = .3 + feed, nx = 60, ny = 120, o = { t: T, ...cotton(1280 / 50) };
    const swap = (h, dx, dy, sd, flip, line) => S.cloth(ny, nx, (j, i) => { const px = mix(EDGE + dx, X, i / nx), y = near + (far + dy - near) * (j / ny) ; return [px, y, h]; }, (j, i) => [near + (far + dy - near) * (j / ny) - feed, mix(EDGE + dx, X, i / nx)], { ...o, seed: sd, flip, line });
    swap(-.9 + T / 2, .45, .45, 5, false, [0, 0, 0, 0]); swap(-T / 2, 0, 0, 21, true, [0, .26, -1e3, -1]);
    // the seam: every stitch lies between two holes and follows the cloth
    const holes = Math.floor(c + .5), y = (k) => ND + feed - k * ST; const r = .27;
    for (let k = 0; k + 1 < holes; k++) { const a = y(k), b = y(k + 1), pt = []; for (let i = 0; i <= 14; i++) { const u = i / 14, e = Math.sin(Math.PI * u); pt.push([0, mix(a, b, .05 + .9 * u), -.42 + .56 * Math.pow(e, .45)]); } S.thread(pt, r); }
    S.render({ table: .2 }); S.flush();
    x.save(); x.scale(U, U); x.lineJoin = x.lineCap = 'round';
    // the foot's shadow on the cloth, softer and further away while it is up
    x.save(); x.globalCompositeOperation = 'source-atop'; x.filter = `blur(${8 + lift * 5}px)`; x.globalAlpha = .34 - lift * .03; x.translate(1.2 + lift * .9, 1.5 + lift * 0); x.fillStyle = INK; x.fill(G.foot); x.restore();
    const dn = needle, ny0 = -dn * K, eye = [eye0[0], eye0[1] + ny0], hd = Math.min(ND + .9, y(holes - 1)), hy = OY - .5 * hd * K, hx = OX - .42 * hd * K;   // the last hole goes in under the foot
    // the hole in the needle's way and the thread that runs from the last stitch up to the eye
    const go = (part) => { x.save(); x.translate(0, -lift * K); part(); x.restore(); };
    x.fillStyle = INK; 
    go(() => { x.fillStyle = '#fff'; x.fill(G.all); x.fillStyle = INK; x.fill(G.ink); });
    x.save(); x.save(); x.translate(0, -lift * K); const cp = new Path2D(); cp.addPath(G.clip, new DOMMatrix([1, 0, 0, 1, 0, -lift * K])); x.restore(); x.clip(cp);
    const surf = OY - .5 * ND * K; const above = new Path2D(); above.rect(0, 0, 160, surf - .1); above.ellipse(OX, surf - .1, 2.4, .55, 0, 0, Math.PI); 
    x.lineWidth = .62; x.strokeStyle = INK;
    if (holes > 0 && eye[1] < surf) { x.beginPath(); x.moveTo(hx, hy); const sl = needle / UP; x.quadraticCurveTo(mix(hx, eye[0], .4), mix(hy, eye[1], .35) + .6 * (1 - sl), eye[0], eye[1]); x.stroke(); }
    x.clip(above); x.translate(0, ny0); x.fillStyle = '#fff'; x.fill(G.needle); x.fillStyle = INK; x.fill(G.needleInk);
    x.beginPath(); x.moveTo(eye0[0], eye0[1]); x.bezierCurveTo(eye0[0] + 2.6, eye0[1] - 9, eye0[0] + 4.6, eye0[1] - 26, eye0[0] + 7, eye0[1] - 46); x.bezierCurveTo(eye0[0] + 9, eye0[1] - 66, eye0[0] + 12, eye0[1] - 90, eye0[0] + 14, eye0[1] - 125); x.stroke(); x.fillStyle = '#fff'; x.lineWidth = .4; x.beginPath(); x.ellipse(eye0[0], eye0[1], .62, 1.5, 0, 0, 7); x.fill(); x.stroke();
    x.restore(); x.restore(); S.fade(46); } };
};
