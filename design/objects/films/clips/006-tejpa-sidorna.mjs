// 6. Two printed sheets. The far one's margin is cut off along its line, the sheet is laid on the near one's line so that the marks meet, and a strip of tape goes over the join.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { paper } from '../engine/cloths.js'; import { shears } from '../blocks/shears.js';
export default async () => {
  const MM = 200, S = new Studio({ mm: MM, sh: .16, ky: .7, kz: 1, cx: 0, cy: 0, at: [0, 0, 0], reach: 190, soft: 50 });
  const X0 = -76, X1 = 76, LINE = 6, FAR = 92, M = 15, NEAR = -78, GAP = 24, sh = await shears(S, { X0, X1, T0: 1.2, strokes: [.95, .75, .75], back: .35, scale: 1.3 }), E = sh.END;
  // the pattern runs over both sheets; at the line each sheet has its half of the two marks
  const draw = (g) => { g.lineWidth = .75; g.beginPath(); g.moveTo(-52, 96); g.bezierCurveTo(-50, 50, -62, 20, -58, -90); g.stroke(); g.beginPath(); g.moveTo(40, 96); g.bezierCurveTo(44, 60, 66, 34, 60, 6); g.bezierCurveTo(56, -24, 64, -50, 62, -90); g.stroke();
    g.lineWidth = .4; g.setLineDash([3, 2.4]); g.beginPath(); g.moveTo(-43, 96); g.bezierCurveTo(-41, 50, -53, 20, -49, -90); g.stroke(); g.setLineDash([]); g.lineWidth = .55; g.beginPath(); g.moveTo(X0, LINE); g.lineTo(X1, LINE); g.stroke();
    for (const x of [-20, 24]) { g.beginPath(); g.moveTo(x - 6, LINE); g.lineTo(x, LINE + 6); g.lineTo(x + 6, LINE); g.lineTo(x, LINE - 6); g.closePath(); g.fill(); } };
  const rim = (g, a, b) => { g.save(); g.globalAlpha = .4; g.lineWidth = .35; g.strokeRect(X0 + .17, a + .17, X1 - X0 - .34, b - a - .34); g.restore(); };
  const far = S.print([X0, LINE - M, X1, FAR], 7, (g) => { rim(g, LINE - M, FAR); g.save(); g.beginPath(); g.rect(X0, LINE - .3, X1 - X0, 200); g.clip(); draw(g); g.restore(); }), near = S.print([X0, NEAR, X1, LINE + M], 7, (g) => { rim(g, NEAR, LINE + M); g.save(); g.beginPath(); g.rect(X0, NEAR - 9, X1 - X0, LINE - NEAR + 9.3); g.clip(); draw(g); g.restore(); });
  const tape = S.print([0, 0, 118, 17], 8, (g) => { g.lineWidth = .5; g.strokeRect(.25, .25, 117.5, 16.5); g.globalAlpha = .16; g.lineWidth = .3; for (let i = 0; i < 24; i++) { const a = 4 + i * 4.7 + (i * 7 % 3); g.beginPath(); g.moveTo(a, 3 + (i * 5 % 9)); g.lineTo(a + 5, 3.6 + (i * 5 % 9)); g.stroke(); } });
  const sheet = sh.parted({ yc: () => LINE, Y0: LINE - M, Y1: FAR, t: paper.t, nx: 150, ny: 30 });
  const T1 = E + .6, T2 = E + 1.8, P0 = T2 + .15, P1 = P0 + 1.5, W = 17, L = 118;
  return { dur: P1 + 1.8, out: S.out, draw(time) { const [a, px] = sh.at(time), x = S.ctx; S.begin(); x.clearRect(0, 0, 1280, 960);
    // before the join the far sheet lies a little away; the camera keeps both in the picture
    const u = seg(time, T1, T2), up = Math.sin(Math.PI * u) * 9, dy = GAP * (1 - u), dx = 5 * (1 - u); S.view.cy = mix(12, 4, u);
    S.cloth(40, 30, (i, j) => { const X = mix(X0, X1, i / 40), y = mix(NEAR, LINE + M, j / 30); return [X, y, .2]; }, (i, j) => [mix(X0, X1, i / 40), mix(NEAR, LINE + M, j / 30)], { ...paper, print: near });
    for (const side of [-1, 1]) { const c = sheet(time, side, { away: 0 }), off = side < 0 ? seg(time, E + .3, E + 1.15) : 0; if (off > .999) continue; S.cloth(c.nx, c.ny, (i, j) => { const p = c.P(i, j); return [p[0] + dx + off * 250, p[1] + dy - off * 14, p[2] + .5 + (side > 0 ? up * (.35 + .65 * ss(LINE, FAR, p[1])) : 7 * Math.sin(Math.PI * cl(off * 1.4)))]; }, c.uv, { ...paper, print: far }); }
    // the tape: comes in from the right, held up at its far end, and is stroked down from left to right
    if (time > P0 - .8) { const inn = seg(time, P0 - .8, P0 + .15), lay = seg(time, P0 + .1, P1) * (L + 40), n = 90, pts = []; let X = -L / 2 + 190 * (1 - inn), h = 1.1 + 12 * (1 - inn), ang = 0; pts.push([X, h]); for (let i = 1; i <= n; i++) { const s = (i - .5) / n * L; ang = .5 * ss(0, 55, s - lay); X += Math.cos(ang) * L / n; h += Math.sin(ang) * L / n; pts.push([X, h]); }
      S.cloth(n, 8, (i, j) => [pts[i][0], LINE + (j / 8 - .5) * W, pts[i][1]], (i, j) => [i / n * L, j / 8 * W], { ...paper, t: .5, broad: .62, print: tape }); }
    sh.put(a, px + dx, LINE + dy); S.render({ table: .28 }); S.flush(); S.fade(26); } };
};
