// 133. The hem is pressed. The garment is folded back over it, so that the hem's edge sticks out. The needle sews straight beside the fold, and every fifth stitch takes a thread of it. Opened out, only small pricks are seen.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, needleAt, fedAt, pace } from '../blocks/machine.js'; import { sideAt } from '../blocks/zigzag.js'; import { drape } from '../blocks/drape.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, BITE = (k) => ((k % 5) + 5) % 5 === 4;
  // on the table, right side up: the hem's crease to the left, its edge underneath, and the garment going on to the right
  const MM = 88, S = new Studio({ mm: MM, sh: .2, ky: .74, kz: 1, cx: 2, cy: 3, at: [0, 0, 0], reach: 105, soft: 32, light: [-.5, -.3, 1.15] }), c = cloths[kind](1280 / MM), T = .8, CR = -21, F = 1, E = 7.5, Y0 = -23, Y1 = 44, r = T * .62, ST = 2.5, X1 = 62;
  const table = (u, sewn) => { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const f = mix(-X1 - 2, -F, u), top = T * 1.5 + .1, nx = 210, ny = 80, Y = (j) => mix(Y0, Y1, j / ny);
    // the hem allowance under it all, joined to the cloth over it by the crease
    S.cloth(60, ny, (i, j) => { const s = i / 60; if (s < .15) { const a = (1 - s / .15) * PI / 2; return [CR + r * (1 - Math.sin(a)), Y(j), top / 2 + .2 - (top / 2 - T / 2) * Math.cos(a)]; } return [mix(CR + r, E, (s - .15) / .85), Y(j) + .3, T / 2]; }, (i, j) => [90 - i / 60 * 30, Y(j)], { ...c, t: T, seed: 21 });
    const go = (p) => u <= 0 ? p : drape(p, [-1, 0], f, mix(4.4, T * .62, ss(.55, 1, u)), { u, v0: -40, v1: 60, lead: 5, T, sink: .9, sway: .6 });
    const rise = (x) => top * ss(CR - .2, CR + 1.4, x) - 0, low = (x) => ss(E - .5, E + 6, x) * (T + .1) * .9 * (1 - ss(.45, .95, u));
    S.cloth(nx, ny, (i, j) => { const x = mix(CR, X1, i / nx), e = 1 - cl((x - CR) / 1.1), z = top - (top / 2) * (1 - Math.sqrt(1 - e * e)); return go([x, Y(j), z - low(x)]); }, (i, j) => [mix(CR, X1, i / nx), Y(j)], { ...c, t: T, seed: 5 });
    // each stitch goes from hole to hole; the ones in the fold follow the garment when it is opened out
    const end = (k, y) => BITE(k) ? go([F + 1.5, y, top - T / 2 - .16]) : [F + 2.6, y, T + .12], bow = .22 + .95 * ss(.93, 1, u);
    if (sewn) for (let y = Y0 + .3, k = 0; y < Y1; y += ST, k++) { const a = end(k, y), b = end(k + 1, y + ST), over = BITE(k) || BITE(k + 1);
      S.thread([...Array(16)].map((_, i) => { const q = i / 15, w = mix(.04, .96, q); return [mix(a[0], b[0], w), mix(a[1], b[1], w), mix(a[2], b[2], w) + (over ? bow : .22) * Math.sin(PI * q) ** .6]; }), .3);
      // what is left of it on the right side: a prick
      if (BITE(k)) S.thread([...Array(7)].map((_, i) => { const q = i / 6; return go([F + .15, y - .35 + .7 * q, top + T / 2 - .12 + .22 * Math.sin(PI * q)]); }), .25); }
    S.render(); S.flush(); S.fade(40); return S.out; };
  // the machine: the fold runs along the guide, the needle beside it
  const Z = .9, M = await machine({ zoom: Z, up: -9, left: -15, plate: false, foot: 'blind' }), px = 1280 * Z / 50, t0 = .62, o = { ...cloths[kind](px), t: t0 }, L = 1.9, N = 17, GO = 3.55, STOP = 7.6, FX = -1.15, IN = .95, OUT = -1.75, side = (k) => BITE(k) ? OUT : IN;
  const phase = pace((t) => (.5 + .5 * ss(GO + .5, GO + 1.3, t)) * ss(GO - .05, GO + .25, t) * (1 - .6 * ss(STOP - .6, STOP - .05, t)) * (t < STOP), 9, N), rr = t0 * .55, sec = [];
  for (let i = 0; i <= 26; i++) sec.push([mix(-62, FX - rr, (i / 26) ** .7), 2 * t0]); for (let i = 1; i <= 8; i++) { const a = i / 8 * PI; sec.push([FX - rr + rr * Math.sin(a), 2 * t0 - t0 / 2 * (1 - Math.cos(a))]); } for (let i = 1; i <= 8; i++) sec.push([mix(FX - rr, -26, i / 8), t0]);
  const SL = [0]; for (let i = 1; i < sec.length; i++) SL.push(SL[i - 1] + Math.hypot(sec[i][0] - sec[i - 1][0], sec[i][1] - sec[i - 1][1])); const low = -2.5 * t0;
  const sew = (t) => { const k = phase(t), feed = fedAt(k) * L, done = M.laid(k), hole = (i) => [side(i), ND + feed - i * L], sw = sideAt(k, side), hs = (x) => mix(low + t0 / 2, low + 2.5 * t0, ss(FX + .9, FX + .05, x)), ny = 110, y = (j) => mix(-90, 100, j / ny), pit = (give, X, Y) => .45 * give * Math.exp(-((X - sw) ** 2 + (Y - ND) ** 2) / 1.2);
    M.draw({ needle: needleAt(k), swing: sw, deep: hs(sw), lift: 5 * (1 - seg(t, 3.0, 3.4)), fade: 50, cloth: (give) => { M.S.cloth(50, ny, (i, j) => { const x = mix(-27, 5.6, i / 50); return [x, y(j), low - pit(sw > FX ? give : 0, x, y(j))]; }, (i, j) => [mix(-27, 5.6, i / 50), y(j) - feed], { ...o, seed: 21 }); M.S.cloth(sec.length - 1, ny, (i, j) => [sec[i][0], y(j), low + sec[i][1] - (i < 34 && sw < FX ? pit(give, sec[i][0], y(j)) : 0)], (i, j) => [SL[i], y(j) - feed], { ...o, seed: 5 }); },
      stitches: [...Array(done + 25)].map((_, q) => { const a = hole(q - 25), b = hole(q - 24); return { pts: [...Array(15)].map((_, i) => { const u = i / 14, x = mix(a[0], b[0], mix(.03, .97, u)); return [x, mix(a[1], b[1], mix(.04, .96, u)), hs(x) + .1 + .2 * Math.sin(PI * u) ** .45 - (i % 14 ? 0 : .3)]; }) }; }), last: [...hole(done), 0] }); return M.S.out; };
  return { dur: 11.4, ...scenes([[(t) => table(seg(t, .5, 2.4), false)], [sew, 2.65, 3.0], [(t) => table(1 - seg(t, 8.35, 10.3), true), 7.75, 8.1]]) };
};
