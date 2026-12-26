// 7. The piece is printed in three sizes, each line with its own dashes. Yours, the middle one, grows a little heavier and the shears follow it all the way.
import { Studio, seg, mix } from '../engine/engine.js'; import { paper } from '../engine/cloths.js'; import { shears } from '../blocks/shears.js';
export default async () => {
  const MM = 190, S = new Studio({ mm: MM, sh: .16, ky: .7, kz: 1, cx: 0, cy: 8, at: [0, 0, 0], reach: 180, soft: 50 });
  // the middle line's way: nearly straight, then a calm bow away from us
  const X0 = -76, X1 = 76, Y0 = -62, Y1 = 78, yc = (x) => -8 + 13 * (1 - Math.cos((x + 76) / 152 * Math.PI)) * .5, sh = await shears(S, { X0, X1, T0: 2.35, strokes: [1.05, .9, .9], back: .5, scale: 1.3, enter: 1.1 }), E = sh.END;
  const line = (g, d) => { g.beginPath(); for (let x = X0; x <= X1; x += 2) g.lineTo(x, yc(x) + d * (1 + .12 * (x + 76) / 152)); g.stroke(); };
  const paint = (w) => (g) => { g.globalAlpha = .4; g.lineWidth = .35; g.strokeRect(X0 + .17, Y0 + .17, X1 - X0 - .34, Y1 - Y0 - .34); g.globalAlpha = 1; g.lineWidth = .5; g.setLineDash([1.2, 2]); line(g, 9.5); g.setLineDash([5, 2, 1, 2]); line(g, -9.5); g.setLineDash([]); g.lineWidth = w; line(g, 0);
    // the piece's own marks: the grain line, and the fold of a dart
    g.lineWidth = .5; g.beginPath(); g.moveTo(-34, 50); g.lineTo(42, 50); g.moveTo(-34, 50); g.lineTo(-29, 52.4); g.moveTo(-34, 50); g.lineTo(-29, 47.6); g.moveTo(42, 50); g.lineTo(37, 52.4); g.moveTo(42, 50); g.lineTo(37, 47.6); g.stroke(); };
  const print = S.print([X0, Y0, X1, Y1], 8, paint(.5)); let was = .5; const sheet = sh.parted({ yc, Y0, Y1, t: paper.t, nx: 150, ny: 32 });
  return { dur: E + 3.1, out: S.out, draw(t) { const [a, px, front] = sh.at(t), x = S.ctx, w = mix(.5, 1.25, seg(t, .7, 1.5)); if (Math.abs(w - was) > .004) print.paint(paint(was = w)); S.begin(); x.clearRect(0, 0, 1280, 960);
    const off = seg(t, E + .6, E + 1.7); for (const side of [-1, 1]) { const c = sheet(t, side); S.cloth(c.nx, c.ny, (i, j) => { const p = c.P(i, j); return side < 0 ? [p[0] + 3 * off, p[1] - 15 * off, p[2]] : p; }, c.uv, { ...paper, print }); }
    sh.put(a, px, yc(front)); S.render({ table: .28 }); S.flush(); S.fade(26); } };
};
