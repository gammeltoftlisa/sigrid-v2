// 108. The buttonhole is opened. A pin lies across it at one end. The seam ripper goes in at the other end and cuts between the columns until it meets the pin.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { buttonhole, satin } from '../blocks/buttonhole.js'; import { pin } from '../blocks/pin.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, MM = 56, S = new Studio({ mm: MM, sh: .04, ky: .86, kz: .7, cx: 0, cy: -.5, at: [0, 0, 0], reach: 90, soft: 22 }), c = cloths[kind](1280 / MM), T = 1, L = 25, B = buttonhole({ L, n: 34, W: 2.1, G: 1 }), A = -L / 2 + .3, Z = L / 2 - 1.5, img = new Image(); img.src = '/tools/ripper.png'; await img.decode();
  return { dur: 8, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const put = seg(t, .7, 1.7), dip = seg(t, 2.5, 3.0), cut = seg(t, 3.0, 4.9), out = seg(t, 5.1, 6.0), pull = seg(t, 5.7, 6.5), at = mix(A, Z, cut), wide = 1 + 1.1 * seg(t, 6.2, 6.9);
    // how far each side has moved from the middle line
    const gap = (x) => { const e = cl((x - A) / 3.2) * cl((at - x) / 3.2); return x > A && x < at ? .62 * wide * Math.sqrt(cl(e)) * (.55 + .45 * Math.sin(PI * cl((x - A) / (Z - A)))) + .02 : 0; };
    for (const s of [1, -1]) S.cloth(260, 60, (i, j) => { const x = mix(-44, 44, i / 260), v = (j / 60) ** 1.5 * 46, g = gap(x); return [x, s * (v + g * Math.exp(-v / 5)), T / 2]; }, (i, j) => [mix(-44, 44, i / 260), s * (j / 60) ** 1.5 * 46], { ...c, t: T, seed: 5, fray: 0, flip: s < 0 });
    for (const q of B.legs(99)) satin(S, (a, b) => [a, b + Math.sign(b) * gap(a) * Math.exp(-Math.abs(b) / 5), T], q, .25);
    S.render(); S.flush(); const x = S.ctx, k = 1280 / MM;
    // the pin lies across: down through the cloth on the near side, up again on the far side
    if (put > 0 && pull < 1) { x.save(); x.translate(...S.at(Z + 1.1, 0, T)); x.rotate(-PI / 2 + PI); const to = (X, Y, h) => [-X * k * .86, (Y - h * .3) * k]; pin(x, (X, Y, h) => { const [a, b] = to(X, Y, h); return [-a, b]; }, k, { at: -14 + 56 * (1 - put) + 56 * pull, y: 0, into: -4.2, up: -8.6, h: 0 }); x.restore(); }
    // the ripper: its long point runs under the cloth, the little ball on top
    const come = seg(t, 1.6, 2.5); if (come > 0 && out < 1) { const [X, Y] = S.at(at, 0, T), h = 8 * (1 - dip) + 14 * out, dx = -64 * (1 - come) - 74 * out, dy = -26 * (1 - come) - 30 * out, sc = .6 * k; x.save(); if (dip > 0 && out <= 0) { x.beginPath(); x.rect(-100, -100, 1500, Y + 100 + .35 * k); x.clip(); } x.translate(X + dx * k, Y + (dy - h * .9) * k); x.rotate(54 * PI / 180); x.scale(sc, sc); x.translate(-137.5, -46.5); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, 160, 120); x.restore(); }
    S.fade(44); } };
};
