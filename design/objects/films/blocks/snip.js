// V1: the scissors seen from above, lying in the air over the cloth, for a thread. put({ at: [x, y, h], a, open, d }): the place between the blades,
// which way they point in the picture (degrees, against the clock), how open they are (0–1), and how far they are drawn back, mm. Drawn over everything there is.
// only: 'under' or 'over' draws one half, so that the cloth can lie between them: the under one before S.flush()
import { drawing, INK } from '../engine/engine.js';
const O = [76, 64], DIR = Math.atan2(54, 36) * 180 / Math.PI;
export const snip = async (S, { scale = .62, grip = 47 } = {}) => { const d = await (await fetch('/tools/scissors.json')).json();
  const half = (s) => drawing([0, 0, 160, 120], 12, (g) => { const P = (k) => new Path2D(d[k + s]); g.strokeStyle = g.fillStyle = INK; g.lineWidth = 1.7; g.stroke(P('s')); g.fillStyle = '#fff'; g.fill(P('s')); g.save(); g.clip(P('s')); g.fillStyle = INK; g.fill(P('h')); g.restore(); g.lineWidth = .55; g.stroke(P('l')); g.fillStyle = INK; g.fill(P('w'));
    if (s === 'A') { g.fillStyle = '#fff'; g.beginPath(); g.arc(...O, 3.2, 0, 7); g.lineWidth = 1.7; g.stroke(); g.fill(); g.lineWidth = .55; g.beginPath(); g.arc(...O, 1.9, 0, 7); g.moveTo(74.9, 63.1); g.lineTo(77.1, 64.9); g.stroke(); g.fillStyle = INK; g.fill(new Path2D(d.screw)); } });
  const A = half('A'), B = half('B'), Q = Math.PI / 180;
  return { put({ at, a, open, d: off = 0, only }) { const x = S.ctx, k = scale * 1280 / S.view.mm, [X, Y] = S.at(...at), go = grip * scale * 1280 / S.view.mm + off * 1280 / S.view.mm, px = X - Math.cos(a * Q) * go, py = Y + Math.sin(a * Q) * go; for (const [im, s] of [[B, 1], [A, -1]]) { if (only && (only === 'under') !== (s > 0)) continue; x.save(); x.imageSmoothingQuality = 'high'; x.translate(px, py); x.rotate((DIR - a + s * (1 + 9 * open)) * Q); x.scale(k, k); x.translate(-O[0], -O[1]); x.drawImage(im, 0, 0, 160, 120); x.restore(); } } }; };
