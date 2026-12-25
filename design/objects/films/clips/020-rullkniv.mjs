// 20. Seen from the side, as the blade is. The ruler lies on the piece, the blade stands tight against its edge, is pressed down and rolls along it, away from the handle.
// Behind it the cloth is cut, and the strip slides aside.
import { Studio, seg, mix, cl, ss, INK } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { ruler } from '../blocks/ruler.js'; import { picture } from '../blocks/picture.js';
export default async () => {
  const MM = 214, S = new Studio({ mm: MM, sh: .12, ky: .62, kz: 1, cx: 2, cy: 18, at: [0, 0, 0], reach: 200, soft: 40 }), R = ruler(S, { len: 180, wide: 30, flip: true, every: 5 }), [back, blade, front] = await Promise.all(['rotary-back', 'rotary-blade', 'rotary-front'].map((n) => picture(S, n))), T = 1.4, X = 80, Y1 = 58, Y0 = -46, nx = 200, o = { ...cotton(1280 / MM), t: T }, G = [2.75, 5.75];
  const HUB = [35.6, 82], RAD = 19.7, SC = .98, r = RAD * SC;
  return { dur: 8.4, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const w = cl((t - G[0]) / (G[1] - G[0])), u = .45 * w + .55 * ss(0, 1, w), x = mix(X + 6, -X - 6, u), inn = 1 - seg(t, .7, 1.5), ki = 1 - seg(t, 1.55, 2.45), ko = seg(t, G[1] + .1, G[1] + 1), off = seg(t, G[1] + .15, G[1] + 1.25), ro = seg(t, G[1] + .5, G[1] + 1.5);
    const uv = (a, b) => (i, j) => [mix(-X, X, i / nx), mix(a, b, j / 40)];
    S.cloth(nx, 40, (i, j) => [mix(-X, X, i / nx), mix(0, Y1, j / 40), T / 2], uv(0, Y1), { ...o, seed: 5 });
    S.cloth(nx, 40, (i, j) => { const a = mix(-X, X, i / nx), b = a - x; return [a + 3 * off, mix(Y0, 0, j / 40) - .04 - mix(b > 0 ? 4.4 * ss(0, 50, b) + .7 * ss(0, 2, b) : 0, 5.1, off) - 15 * off, T / 2]; }, uv(Y0, 0), { ...o, seed: 5 });
    S.render(); S.flush(); if (t > .65 && ro < 1) R.put([-90 + 6 * inn, .5 + 130 * (inn + ro)], 0, T + 10 * Math.min(1, 3 * (inn + ro)));
    if (t > 1.5 && ko < 1) { const h = 34 * ki + 40 * ko - .5 * seg(t, 2.4, 2.65), at = [x + 170 * ki - 190 * ko, -.3, h + r], lean = -5 + 5 * ki, spin = (X + 6 - x) / r;
      back.stand(at, HUB, SC, lean); blade.stand(at, HUB, SC, spin * 180 / Math.PI);
      // marks in the steel, so that it shows that it rolls
      const g = S.ctx, [cx, cy] = S.at(...at), k = SC * 1280 / MM; g.save(); g.translate(cx, cy); g.rotate(-spin); g.strokeStyle = INK; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.lineWidth = i % 2 ? 2 : 4.2; g.beginPath(); g.moveTo(k * RAD * .62, 0); g.lineTo(k * RAD * (i % 2 ? .76 : .82), 0); g.stroke(); } g.restore();
      front.stand(at, HUB, SC, lean); } S.fade(46); } };
};
