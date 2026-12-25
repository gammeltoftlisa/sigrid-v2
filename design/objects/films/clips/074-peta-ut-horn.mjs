// 74. A corner turned right side out is blunt. The point turner goes in between the layers, shows as a ridge under the cloth and presses gently, and the corner gets sharp.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js';
export default async (kind = 'cotton') => {
  const MM = 124, S = new Studio({ mm: MM, sh: 0, ky: .72, kz: 1, cx: -7, cy: 1, at: [0, 0, 0], reach: 110, soft: 40 }), c = cloths[kind](1280 / MM), T = c.t * .8, n = 260, m = 190, DUR = 7.8, Q = Math.SQRT1_2, X0 = -32, TIP = 41, SC = .82;
  const img = new Image(); img.src = '/tools/turner.png'; await img.decode();
  return { dur: DUR, out: S.out, draw(t) { S.begin(); const g = S.ctx; g.clearRect(0, 0, 1280, 960);
    const press = .55 * seg(t, 2.6, 3.3) + .45 * seg(t, 3.6, 4.3), r = mix(19, 1.8, press), mid = TIP - r / Q, end = mid + r, inn = seg(t, .8, 2.6), away = seg(t, 4.8, 6.0), calm = seg(t, 5.0, 6.3);
    const px = mix(mix(-76, TIP - 19 / Q + 19 - 2.6, inn) + (TIP - 1.8 / Q + 1.8 - 2.4 - (TIP - 19 / Q + 19 - 2.6)) * press, -84, away), th = 3.4;
    const arch = 5.4 * Math.max(ss(X0 - 26, X0 + 6, px), .16) , lip = (y) => Math.exp(-((y / 15) ** 4));
    const at = (i, j, low) => { const x = mix(X0, end, 1 - (1 - i / n) ** 1.7), tan = mid + r * Q, hw = x < tan ? TIP - x : Math.sqrt(Math.max(0, r * r - (x - mid) ** 2)), v = Math.sin((j / m - .5) * Math.PI), y = v * hw;
      const edge = x - mid > Math.abs(y) ? Math.max(0, r - Math.hypot(x - mid, y)) : Math.max(0, (TIP - x - Math.abs(y)) * Q); if (low) return [x, y, T / 2];
      const round = Math.sqrt(Math.max(0, 1 - (1 - cl(edge / 3.2)) ** 2)), d = px - x, w = 1.5 + 7.6 * ss(0, 62, d), over = d > -4 ? th * ss(-4, 5, d) * Math.exp(-Math.pow(Math.abs(y / (w + 1.5)), 3)) : 0;
      // blunt: the cloth is bunched a little in the corner
      const near = Math.hypot(x - mid, y), bunch = (1 - press) * .5 * ss(7, 20, Math.hypot(x - mid + 12, y)) * ss(mid - 16, mid + 2, x) * Math.sin(Math.atan2(y, x - mid + 12) * 11 + .6) * ss(.5, 6, edge) * ss(40, 8, edge), hill = 2.4 * ss(1, 20, edge) * ss(X0, X0 + 30, x) * (1 - .45 * press - .3 * calm), open = arch * lip(y) * ss(X0 + 52, X0, x) * (1 - .3 * calm);
      return [x + 2.4 * lip(y) * ss(X0 + 8, X0, x), y, T / 2 + round * (T * 1.05 + hill + bunch + Math.pow(over ** 3 + open ** 3, 1 / 3))]; };
    const uv = (i, j) => { const [x, y] = at(i, j, true); return [x - end + TIP, y]; };
    S.cloth(n, m, (i, j) => at(i, j, true), uv, { ...c, t: T, seed: 5, flip: true }); S.cloth(n, m, (i, j) => at(i, j, false), uv, { ...c, t: T, seed: 21, flip: false }); S.render(); S.flush();
    // the turner lies on the lower layer: it's seen as far as the upper one's edge
    const k = 1280 / MM; g.save(); g.beginPath(); g.moveTo(0, 0); for (let j = m; j >= 0; j--) { const p = at(0, j, false); g.lineTo(...S.at(p[0], p[1], p[2] + T / 2)); } g.lineTo(0, 960); g.closePath(); g.clip();
    const [tx, ty] = S.at(px, 0, T + 1.6); g.translate(tx, ty); g.rotate(29.5 * Math.PI / 180); g.scale(SC * k / 12, SC * k / 12); g.shadowColor = 'rgba(28,32,38,.2)'; g.shadowBlur = 14; g.shadowOffsetX = 5; g.shadowOffsetY = 9; g.drawImage(img, -132.5 * 12, -27 * 12); g.restore(); S.fade(56); } };
};
