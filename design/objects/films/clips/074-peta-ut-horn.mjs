// 74. A corner turned right side out is blunt. The point turner goes in between the layers, shows as a ridge under the cloth and presses gently, and the corner gets sharp.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { tool } from '../blocks/tool.js';
export default async (kind = 'cotton') => {
  const MM = 120, S = new Studio({ mm: MM, sh: 0, ky: .72, kz: 1, cx: -8, cy: 0, at: [0, 0, 0], reach: 110, soft: 40 }), c = { ...cloths[kind](1280 / MM), wrong: .84 }, T = c.t * .8, turner = await tool(S, 'turner'), n = 120, m = 150, DUR = 7.6, LEN = 118;
  // the corner points right: d along its middle from the tip, inwards; its two edges run 45° out from there
  const Q = Math.SQRT1_2, OPEN = 58;
  return { dur: DUR, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    const press = seg(t, 2.5, 3.2) * .55 + seg(t, 3.5, 4.2) * .45, inn = seg(t, .7, 2.5), away = seg(t, 4.7, 5.9), sharp = press, tipX = mix(28, 40, sharp);
    // the turner's point, and how far in under the cloth it has come
    const px = mix(mix(-OPEN - 26, 24, inn) + (tipX - 2.2 - 24) * press, -OPEN - 40, away), R = mix(17, 1.6, sharp), puff = 1 - .55 * sharp - .3 * seg(t, 4.9, 6.2) * 1;
    // a rounded corner: u, v along the two edges from the sharp corner's place
    const place = (i, j) => { const a = (i / n) ** 1.35 * 130, b = (j / m) ** 1.35 * 130; return [a, b]; };
    const sheet = (low) => S.cloth(n, n, (i, j) => { let [a, b] = place(i, j / n * m); const k = Math.max(0, 1 - Math.max(a, b) / 60), r = R * 2.2, e = Math.hypot(Math.max(0, r - a), Math.max(0, r - b)); if (e > r) { const q = r / e; a = r - (r - a) * q; b = r - (r - b) * q; }
        const x = 40 - (a + b) * Q, y = (a - b) * Q, edge = Math.min(a, b), round = Math.sqrt(Math.max(0, 1 - Math.pow(1 - cl(edge / 3.4), 2))), hill = low ? 0 : (2.6 * ss(2, 22, edge) + 2.2 * Math.exp(-(((a - 13) ** 2 + (b - 13) ** 2) / 90)) * (1 - sharp)) * puff;
        // blunt: the cloth is bunched up a little round the corner
        const bunch = low ? 0 : (1 - sharp) * .75 * Math.sin(Math.atan2(b + 2, a + 2) * 13) * ss(1, 9, edge) * ss(46, 14, a + b);
        const w = 1.6 + 6.2 * ss(0, 85, px - x), over = low ? 0 : (px > x - 2 ? 5.2 * Math.exp(-Math.pow(Math.abs(y / w), 2.6)) * ss(-2.5, 5, px - x) : 0), mouth = low ? 0 : 5 * Math.exp(-((y / 17) ** 4)) * ss(-OPEN + 22, -OPEN, x) * (1 - .7 * seg(t, 5.6, 6.4));
        return [x, y, low ? T / 2 : T / 2 + round * (T + hill + bunch + Math.max(over, mouth))]; }, (i, j) => place(i, j / n * m), { ...c, t: T, seed: low ? 5 : 21, flip: low });
    sheet(true); sheet(false);
    turner.put(0, px, 2.4, [133, 27], LEN / 118, -28.5, {});
    S.render(); S.flush(); S.fade(60); } };
};
