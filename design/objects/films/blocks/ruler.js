// The ruler of the tile "Linjal", drawn flat on the table at any angle: a tick every millimetre, longer at 5 and 10, no digits. Lines keep the same weight as in the app.
import { INK, W } from '../engine/engine.js';
// put([x, y], turn): the zero tick's corner and the turn in degrees against the clock, h: how high it is lifted. len and wide in mm; the ticks sit along the side at y = 0 (up: away from us) unless flip. every: mm between the ticks, set it in a clip that zooms, so that no new ones come
export const ruler = (S, { len = 160, wide = 26, end = 5, flip = false, every: step = 0, sheen = true } = {}) => ({ put([x0, y0], turn = 0, h = 0) { const x = S.ctx, q = turn * Math.PI / 180, C = Math.cos(q), N = Math.sin(q), px = W / S.view.mm, k = W / 160 / 5; const s = flip ? 1 : -1;
  const P = (a, b, z = h) => S.at(x0 + a * C - b * N, y0 + a * N + b * C, z), line = (...p) => { x.beginPath(); p.forEach((v, i) => x[i ? 'lineTo' : 'moveTo'](...v)); }, box = (z) => { line(P(-end, 0, z), P(len + end, 0, z), P(len + end, s * wide, z), P(-end, s * wide, z)); x.closePath(); };
  x.save(); x.lineJoin = x.lineCap = 'round';
  // its thickness, as the tile's dark lower side
  x.strokeStyle = x.fillStyle = INK; x.lineWidth = 4.6; for (const z of [h, h + .6, h + 1.2]) { box(z); x.stroke(); x.fill(); } x.fillStyle = '#fff'; box(h + 1.6); x.lineWidth = 4.2; x.stroke(); x.fill(); const T = h + 1.6;
  const every = step || (px > 7 ? 1 : px > 4 ? 2 : 5); for (let m = 0; m <= len; m += every) { const l = m % 10 === 0 ? 6.4 : m % 5 === 0 ? 4.6 : 2.9; x.lineWidth = m % 10 === 0 ? 2.2 : 1.3; line(P(m, s * .6, T), P(m, s * l, T)); x.stroke(); }
  x.lineWidth = 1.2; x.globalAlpha = .6; line(P(-end + 1.5, s * (wide - 3.2), T), P(len + end - 1.5, s * (wide - 3.2), T)); x.stroke();
  // light on the plastic
  x.globalAlpha = .3; if (sheen) for (const c of [.22, .27, .74]) for (let i = 0; i < 6; i++) { const m = c * len + i * 1.1, a = .5 + .06 * ((i * 7) % 3), b = a + .16 + .05 * ((i * 5) % 3); line(P(m - 1.2, s * wide * a, T), P(m + 1.2, s * wide * b, T)); x.stroke(); }
  x.restore(); }, tick(m, [x0, y0], turn = 0, h = 0, w = 1, l = 9) { const x = S.ctx, q = turn * Math.PI / 180, C = Math.cos(q), N = Math.sin(q), s = flip ? 1 : -1, P = (a, b) => S.at(x0 + a * C - b * N, y0 + a * N + b * C, h + 1.6); x.save(); x.strokeStyle = INK; x.lineCap = 'round'; x.lineWidth = w; x.beginPath(); x.moveTo(...P(m, s * .6)); x.lineTo(...P(m, s * l)); x.stroke(); x.restore(); } });
