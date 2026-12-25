// V2: a pin lying flat across the edge, drawn on the picture: over the cloth, in at x = into, under it, up again at x = up. at = where its point is.
// to(x, y, h) gives the picture's place in the units of the context, k its units a millimetre
import { INK } from '../engine/engine.js';
export const LONG = 33;
export const pin = (x, to, k, { at, y, into, up, h = .3 }) => { const head = at + LONG, R = 1.75, w = .52; const part = (a, b, point) => { if (b - a < .05) return; const [ax, ay] = to(a, y, h), [bx, by] = to(b, y, h); const line = (e, tip) => { x.beginPath(); if (point) { x.moveTo(ax - tip * k, ay); x.lineTo(Math.min(bx, ax + 4.5 * k), ay - e * k); x.lineTo(bx, by - e * k); x.lineTo(bx, by + e * k); x.lineTo(Math.min(bx, ax + 4.5 * k), ay + e * k); } else x.rect(ax, ay - e * k, bx - ax, 2 * e * k); x.closePath(); x.fill(); };
    x.save(); x.globalAlpha *= .22; x.fillStyle = INK; x.translate(.35 * k, .75 * k); line(w * .9, 0); x.restore(); x.fillStyle = INK; line(w + .16, .5); x.fillStyle = '#fff'; line(w - .16, -1.1); x.fillStyle = INK; x.fillRect(ax + (point ? 4.5 * k : 0), ay + .1 * k, Math.max(0, bx - ax - (point ? 4.5 * k : 0)), .13 * k); };
  // in front of the hole it goes in by, and what has come up on the other side
  const e = head - R * .8; if (at < into) { part(into, e, false); if (at < up) part(at, up, true); } else part(at, e, true);
  const [cx, cy] = to(head, y, h + .6); x.save(); x.globalAlpha *= .22; x.fillStyle = INK; x.beginPath(); x.ellipse(cx + .7 * k, cy + 1.3 * k, R * 1.05 * k, R * .8 * k, 0, 0, 7); x.fill(); x.restore();
  x.fillStyle = INK; x.beginPath(); x.arc(cx + .06 * k, cy + .08 * k, (R + .2) * k, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, R * k, 0, 7); x.fill();
  x.save(); x.clip(); x.fillStyle = INK; x.beginPath(); x.arc(cx, cy, R * k, 0, 7); x.arc(cx - .5 * k, cy - .55 * k, R * 1.12 * k, 0, 7, true); x.fill('evenodd'); x.restore(); x.lineWidth = .16 * k; x.strokeStyle = INK; x.beginPath(); x.arc(cx, cy, R * .62 * k, 3.5, 4.5); x.stroke(); };
// the cloth lies a little higher over the pin
export const ridge = (px, py, { at, y, into, up }) => at >= into ? 0 : .55 * Math.exp(-((py - y) ** 2) / 1.1) * Math.min(1, Math.max(0, into - px)) * Math.min(1, Math.max(0, px - Math.max(at, up)));
