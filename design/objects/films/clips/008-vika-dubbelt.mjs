// 8. The cloth lies right side up, selvedges at both sides. One side is lifted and laid over: selvedge meets selvedge, and the wrong side shows.
import { Studio, seg, mix, ss, rng } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { roll } from '../blocks/turn.js';
export default async (kind = 'cotton') => {
  const MM = 520, c = cloths[kind](1280 / MM), S = new Studio({ mm: MM, sh: .2, ky: .78, kz: .62, cx: 0, cy: -2, at: [0, 0, 0], reach: 380, soft: 48 }), WD = 205, HT = 290, T = c.t * 1.15, nx = 170, ny = 90;
  // the selvedges: a closer woven band with its row of tiny holes, seen from both sides
  const print = S.print([-WD, 0, WD, HT], 4, (g) => { const R = rng(7); for (const s of [-1, 1]) { g.fillStyle = 'rgba(28,32,38,.045)'; g.fillRect(s < 0 ? -WD : WD - 11, 0, 11, HT); g.strokeStyle = 'rgba(28,32,38,.32)'; g.lineWidth = .5; g.beginPath(); g.moveTo(s * (WD - 11), 0); g.lineTo(s * (WD - 11), HT); g.stroke(); g.fillStyle = 'rgba(28,32,38,.55)'; for (let y = 3; y < HT; y += 6) { g.beginPath(); g.arc(s * (WD - 5.2) + (R() - .5) * .3, y + (R() - .5) * .4, .62, 0, 7); g.fill(); } } }, 'both');
  const uv = (i, j) => [mix(-WD, WD, i / nx), j / ny * HT], A = .8, B = 3.9;
  const at = (t) => { const u = seg(t, A, B); return (i, j) => { const x = mix(-WD, WD, i / nx), y = (j / ny - .5) * HT, p = [x, y, T / 2]; if (u <= 0) return p; const tilt = .12 * Math.sin(Math.PI * Math.min(1, u * 1.05)) * (1 - u), n = [-Math.cos(tilt), Math.sin(tilt)], r = 30 * Math.pow(Math.sin(Math.PI * Math.pow(u, .8)), .8) * c.stiff * (1 + c.wave * Math.sin(y / HT * 5 + 1));
    const q = roll(p, n, mix(-WD - 1, -1.2, u), Math.max(r, 19 * c.stiff * (1 - ss(.45, .85, u)), .62 * T), .72); return [q[0], q[1] - 2 * u, q[2] + .02]; }; };
  return { dur: 6.6, out: S.out, draw(t) { const k = seg(t, 2.6, 4.6); S.view.cx = mix(0, -100, k); S.view.mm = mix(MM, 420, k); S.view.cy = mix(-2, 2, k); S.begin(); S.ctx.clearRect(0, 0, 1280, 960); S.cloth(nx, ny, at(t), uv, { ...c, t: c.t, seed: 5, print }); S.render(); S.flush(); } };
};
