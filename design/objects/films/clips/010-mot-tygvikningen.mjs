// 10. The straight side of half a pattern lies exactly along the fold. It's cut out everywhere but there, and unfolds into a whole piece.
import { Studio, seg, mix, ss } from '../engine/engine.js'; import { cotton, paper } from '../engine/cloths.js'; import { shears } from '../blocks/shears.js'; import { over } from '../blocks/turn.js';
export default async () => {
  const MM = 214, S = new Studio({ mm: MM, sh: .16, ky: .7, kz: .9, cx: 0, cy: -2, at: [0, 0, 0], reach: 200, soft: 50 }), X0 = -64, X1 = 64, FOLD = 40, Y0 = -52, t = .9, yc = (x) => -22 - 9 * Math.cos(Math.PI * x / 128), DUR = 10, sh = await shears(S, { X0, X1, dur: DUR, T0: 2.65, enter: 1.75, strokes: [.95, .8], back: .35, scale: 1.2, far: 170 }), E = sh.END; console.log('> end', E);
  const sheet = sh.parted({ yc, Y0, Y1: FOLD, t, nx: 128, ny: 40 }), o = { t, ...cotton(1280 / MM) };
  const print = S.print([-66, -34, 66, 41], 8, (g) => { g.lineWidth = .55; g.beginPath(); g.moveTo(X0 + .4, FOLD - .4); for (let i = 0; i <= 40; i++) { const x = mix(X0 + .4, X1 - .4, i / 40); g.lineTo(x, yc(x) + .5); } g.lineTo(X1 - .4, FOLD - .4); g.closePath(); g.stroke();
    // the mark for the fold: a line with both ends turned towards it
    g.lineWidth = .7; g.beginPath(); g.moveTo(-34, FOLD - 3); g.lineTo(-34, FOLD - 11); g.lineTo(34, FOLD - 11); g.lineTo(34, FOLD - 3); for (const s of [-1, 1]) { g.moveTo(s * 34 - 2, FOLD - 6); g.lineTo(s * 34, FOLD - 2.4); g.lineTo(s * 34 + 2, FOLD - 6); } g.stroke(); });
  return { dur: DUR, out: S.out, draw(time) { const [a, px, front] = sh.at(time), inn = 1 - seg(time, .75, 1.75), off = seg(time, E + .35, E + 1.25), gone = seg(time, E + .55, E + 1.45), f = seg(time, E + 1.35, DUR - 1.1), r = t + .1 + 9 * ss(0, .3, f) * (1 - ss(.6, 1, f)); S.view.cy = mix(-2, 38, f); S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    const bend = (y) => ss(FOLD - 1.6, FOLD, y);
    if (f > 0) { const far = (x) => 2 * FOLD - yc(x), pt = (i, j) => { const x = mix(X0, X1, i / 90); return [x, mix(yc(x), far(x), j / 200)]; }; // one cloth now, the upper half still folded back over the lower one
      S.cloth(90, 200, (i, j) => { const [x, y] = pt(i, j); return over([x, y, t / 2 - .3 * Math.exp(-(((y - FOLD) / .9) ** 2)) * f], [0, -1], -mix(FOLD - Math.PI * r / 2, 117, f), r); }, pt, { ...o, seed: 5 }); }
    else for (const [z, top] of [[0, 0], [t + .2, 1]]) for (const side of [-1, 1]) { if (side < 0 && off >= 1) continue; const c = sheet(time, side); S.cloth(c.nx, c.ny, (i, j) => { let [x, y, h] = c.P(i, j); h += z + (side > 0 ? (top ? -1 : 1) * .45 * bend(y) * (1 - f) : 0); if (side < 0) return [x, y - 150 * off, h]; return [x, y, h]; }, (i, j) => { const q = c.uv(i, j); return [q[0], q[1] + 120 * top]; }, { ...o, seed: 5, flip: !!top }); }
    if (gone < 1) { const c = sheet(time, 1); S.cloth(c.nx, c.ny, (i, j) => { const [x, y, h] = c.P(i, j), k = ss(FOLD, -30, y); return [x + 175 * inn + 230 * gone * gone, y - 26 * inn + 20 * gone, h + 2 * t + .3 + 14 * inn + Math.sin(Math.PI * Math.min(1, gone * 1.2) * .5) * (8 + 16 * k)]; }, c.uv, { ...paper, print }); }
    sh.put(a, px, yc(Math.max(X0, Math.min(X1, front)))); S.render(); S.flush(); S.fade(26); } };
};
