// 4. The selvedge lies along the near edge. The same pull, first along it: hardly anything. Then the cloth is turned a quarter and pulled across: it gives, grows narrower in the middle, and goes back.
import { Studio, seg, mix, ss, cl, INK } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { selvedge } from '../blocks/selvedge.js';
export default async (kind = 'cotton') => {
  const MM = 202, S = new Studio({ mm: MM, sh: .1, ky: .78, kz: 1, cx: 0, cy: 3, at: [0, 0, 0], reach: 190, soft: 40 }), c = cloths[kind](1280 / MM), X = 56, n = 110, P2 = Math.PI / 2;
  const print = S.print([-X, -X, X, X], 9, (g) => selvedge(g, -X, 1, -X, X, 9), 'both');
  const pull = (t, a) => seg(t, a, a + .85) * (1 - seg(t, a + 1.35, a + 2.05));
  return { dur: 8.4, out: S.out, draw(t) { const along = pull(t, .8), across = pull(t, 4.55), q = P2 * (1 - seg(t, 3.0, 4.1)), up = Math.sin(Math.PI * seg(t, 3.0, 4.1)), C = Math.cos(q), N = Math.sin(q); S.begin(); const g = S.ctx; g.clearRect(0, 0, 1280, 960);
    // where the cloth's edges lay before the pull, marked on the table
    g.strokeStyle = INK; g.lineWidth = 1.5; for (const x of [-X, X]) { g.beginPath(); g.moveTo(...S.at(x, -X - 13, 0)); g.lineTo(...S.at(x, X + 13, 0)); g.stroke(); }
    // held in the middle of its two sides: it is drawn out most there, is lifted a little, and tightens in soft folds between the two hands
    const e = along * .012 + across * .15, tight = along * .5 + across;
    S.cloth(n, n, (i, j) => { const u = mix(-X, X, i / n), v = mix(-X, X, j / n); let x = u * C - v * N, y = u * N + v * C; const a = Math.abs(x) / X, m = Math.exp(-((y / (30 + 26 * (1 - a))) ** 2)), side = ss(.35, 1, a);
      const fold = tight * .75 * Math.cos(y / (4 + 3.2 * a)) * Math.exp(-((y / 26) ** 2)) * ss(0, .25, a) * (1 - ss(.8, 1, a) * .6), h = c.t / 2 + tight * 5.5 * side * side * m + fold * (.4 + .6 * across) + .02;
      const x1 = x * (1 + e * (.62 + .38 * m)), y1 = y * (1 - e * .62 * (1 - a * a * .8)); return [x1, y1, Math.max(c.t / 2, h) + up * (6 + 4 * Math.cos(x / 40))]; }, (i, j) => [mix(-X, X, i / n), mix(-X, X, j / n)], { ...c, seed: 5, print });
    S.render(); S.flush(); S.fade(20); } };
};
