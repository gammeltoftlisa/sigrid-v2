// 30. Provsy och rätta trådspänningen, cut through the seam: the upper thread pulls loops of the under thread up; the dial is turned a little; after that the threads meet in the middle of the cloth.
import { seg, mix, cl, rng } from '../engine/engine.js'; import { Ink, GREY, curve, poly } from '../blocks/ink.js'; import { dial, needle, EYE, LONG } from '../blocks/parts.js'; import { needleAt, fedAt, pace, UP } from '../blocks/machine.js';
export default async () => { const I = new Ink(), L = 132, NX = 1010, Y0 = 520, Y1 = 596, Y2 = 672, N = 5, A = 2.4, D = 5.6, run = pace((t) => seg(t, 0, .9) * (1 - seg(t, D - .9, D)) + .12, D, N);
  const tex = document.createElement('canvas'); tex.width = 1280 + L * (N + 1); tex.height = 76; { const g = tex.getContext('2d'), R = rng(7), s = g.createLinearGradient(0, 0, 0, 76); s.addColorStop(0, '#f6f7f8'); s.addColorStop(.75, '#e6e9eb'); s.addColorStop(1, '#d3d7da'); g.fillStyle = s; g.fillRect(0, 0, tex.width, 76); for (let i = 0; i < 5200; i++) { g.globalAlpha = .1 + .16 * R(); g.fillStyle = R() < .5 ? '#fff' : '#8b9299'; g.beginPath(); g.ellipse(R() * tex.width, R() * 76, 3 + 5 * R(), 1 + 1.6 * R(), .5 * (R() - .5), 0, 7); g.fill(); } }
  return { dur: 9.8, out: I.out, draw(t) { const x = I.begin(), k = cl((t - A) / D), c = run(k * D), off = fedAt(c) * L, h = needleAt(c) / UP, ny = mix(806, 430, h) - LONG, into = cl((ny + LONG - Y0) / 40);
    I.shadow(poly([[-60, Y2 - 20], [1340, Y2 - 20], [1340, Y2 + 10], [-60, Y2 + 10]]), .22, 16, 0, 16);
    for (const [y, s] of [[Y0, 0], [Y1, 340]]) { x.save(); x.beginPath(); x.rect(0, y, 1280, 76); x.clip(); x.drawImage(tex, -off, y); x.restore(); } for (const y of [Y0, Y1, Y2]) I.line([[-20, y], [1300, y]], 3, y === Y1 ? '#8b9299' : '#6a7178');
    // hole i: where the two threads catch each other, and how deep. Holes made before the dial was turned hold it at the top
    const last = Math.floor(c + .42), X = (i) => NX + i * L - off, deep = (i) => i <= 0 ? Y0 + 3 : Y1, up = [], lo = [], w = 9;
    for (let i = -9; i <= last; i++) { const q = X(i), y = deep(i), good = i > 0; if (q < -200) continue; up.push([q - 34, Y0 - 5], [q - 13, Y0 - (good ? 1 : 4)], [q - 7, mix(Y0, y, .5) - (good ? 0 : 5)], [q, y + (good ? 7 : -1)], [q + 7, mix(Y0, y, .5) - (good ? 0 : 5)], [q + 13, Y0 - (good ? 1 : 4)], [q + 34, Y0 - 5]);
      lo.push([q - 34, Y2 + 5], [q - 13, Y2 + 1], [q - 8, mix(Y2, y, .5)], ...(good ? [[q, y - 7]] : [[q - 9, Y0 - 4], [q, Y0 - 19], [q + 9, Y0 - 4]]), [q + 8, mix(Y2, y, .5)], [q + 13, Y2 + 1], [q + 34, Y2 + 5]); }
    const e = [NX, ny + EYE], q = X(last), gap = X(last + 1) - NX;
    lo.push([mix(q + 34, NX + 60, .5), Y2 + 12], [NX + 90, Y2 + 70], [NX + 150, 980]); I.thread(curve(lo, 6), { col: GREY, w }); 
    // the upper thread: down with the needle, up again when a stitch is laid
    const U = curve(up, 6), z = up[up.length - 1]; I.thread(U, { w }); if (e[1] < Y0) I.thread(curve([z, [mix(z[0], NX, .5), mix(Y0 - 8, e[1], .2)], [NX - 6, mix(Y0, e[1], .8)], e]), { w }); else I.thread(curve([z, [NX - 26, Y0 - 5], [NX - 14, Y0 + 6], [NX - 10, mix(Y0, e[1], .5)], e]), { w });
    needle(I, NX, ny, { thin: 13 }); I.thread(curve([e, [NX + 5, e[1] - 90], [NX + 8, e[1] - 260], [NX + 30, e[1] - 470], [NX + 60, -40]]), { w: 6 });
    dial(I, 300, 230, 104, mix(.75, -.1, seg(t, .9, 2.1))); I.fade(60, 40, 60, 30); } }; };
