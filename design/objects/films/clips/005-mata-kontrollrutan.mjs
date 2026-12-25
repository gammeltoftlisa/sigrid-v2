// 5. The printed sheet with its test square. The ruler comes in, is laid along the square, and its two ticks meet the square's sides exactly.
import { Studio, seg, mix, settle } from '../engine/engine.js'; import { paper } from '../engine/cloths.js'; import { ruler } from '../blocks/ruler.js';
export default async () => {
  const MM = 250, S = new Studio({ mm: MM, sh: 0, ky: .97, kz: .25, cx: 0, cy: 0, at: [0, 0, 0], reach: 190, soft: 40 }), R = ruler(S, { len: 130, wide: 27 });
  // the square is 100 mm; its lower left corner
  const Q = [-62, -36], X = [-98, 98], Y = [-150, 96];
  const print = S.print([X[0], Y[0], X[1], Y[1]], 9, (g) => { g.globalAlpha = .4; g.lineWidth = .35; g.strokeRect(X[0] + .17, Y[0] + .17, 195.66, 245.66); g.globalAlpha = 1; g.lineWidth = .55; g.strokeRect(Q[0], Q[1], 100, 100);
    // the pattern's own lines run on past the square: the solid one to cut along, the dashed one to sew along
    g.lineWidth = .8; g.beginPath(); g.moveTo(62, 97); g.bezierCurveTo(60, 60, 70, 30, 99, 12); g.stroke(); g.lineWidth = .4; g.setLineDash([3, 2.4]); g.beginPath(); g.moveTo(72, 97); g.bezierCurveTo(70, 64, 80, 40, 99, 27); g.stroke(); g.setLineDash([]); });
  return { dur: 7, out: S.out, draw(t) { const x = S.ctx, z = seg(t, 3.5, 4.9); S.view.mm = mix(MM, 158, z); S.view.cx = mix(0, -8, z); S.view.cy = mix(-6, -22, z); S.begin(); x.clearRect(0, 0, 1280, 960);
    const b = Math.sin(1), wave = (a, y) => .15 * Math.sin(a * .03 + y * .02) * b; S.cloth(60, 70, (i, j) => { const a = mix(X[0], X[1], i / 60), y = mix(Y[0], Y[1], j / 70); return [a, y, .3 + wave(a, y)]; }, (i, j) => [mix(X[0], X[1], i / 60), mix(Y[0], Y[1], j / 70)], { ...paper, print });
    S.render({ table: .3 }); S.flush();
    // in from the right, a little lifted and turned, down on the paper, then a small push home to the corner
    const u = seg(t, .8, 2.3), d = seg(t, 1.9, 2.6), h = seg(t, 2.65, 3.4), p = [Q[0] + mix(230, 4.5, u) + mix(0, -4.5, h), Q[1] - mix(60, 3.2, u) + mix(0, 3.2 - .5, h)], turn = mix(mix(-24, -2.2, u), 0, h);
    if (t > .75) { R.put(p, turn, mix(16, 0, d)); const e = seg(t, 4.3, 5.1); if (e > .001) for (const m of [0, 100]) R.tick(m, p, 0, 0, mix(2.2, 6, e), mix(6.4, 10, e)); }
    S.fade(30); } };
};
