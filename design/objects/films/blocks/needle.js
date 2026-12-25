// S2: a hand needle drawn on the picture, lying along a straight line from its point (tip) to its eye, both [x, y, h] in the room.
// show: the parts that are over the cloth, in mm from the point: [[0, 12], [18, 27] …]; nothing given = all of it. w = how thick, in mm
import { INK } from '../engine/engine.js';
export const EYE = 3.4; // the thread goes through this far from the needle's end
export const needle = (S, tip, eye, { show, w = 1.25 } = {}) => { const g = S.ctx, k = 1280 / S.view.mm, [ax, ay] = S.at(...tip), [bx, by] = S.at(...eye), L = Math.hypot(bx - ax, by - ay), mm = Math.hypot(eye[0] - tip[0], eye[1] - tip[1], eye[2] - tip[2]) || 1, q = L / mm, W = w * k / 2; if (L < 1) return;
  g.save(); g.translate(ax, ay); g.rotate(Math.atan2(by - ay, bx - ax)); const down = Math.cos(Math.atan2(by - ay, bx - ax)) >= 0 ? 1 : -1; g.beginPath(); for (const [a, b] of show || [[-1, mm + 2]]) if (b > a) g.rect(a * q, -W * 3, (b - a) * q, W * 7); g.clip();
  // slender: from the point it widens over a third of its length, and is rounded at the eye
  const body = (o, dx = 0) => { g.beginPath(); g.moveTo(-o * 1.6 + dx, 0); g.quadraticCurveTo(L * .16, -W * .82 - o, L * .4, -W * .86 - o); g.lineTo(L * .8, -W - o); g.lineTo(L - W, -W - o); g.arc(L - W, 0, W + o, -Math.PI / 2, Math.PI / 2); g.lineTo(L * .8, W + o); g.lineTo(L * .4, W * .86 + o); g.quadraticCurveTo(L * .16, W * .82 + o, -o * 1.6 + dx, 0); g.closePath(); g.fill(); };
  g.fillStyle = INK; g.save(); g.globalAlpha = .18; g.translate(1, down * W * 1.5); body(.4); g.restore(); body(1.5); g.fillStyle = '#fff'; body(-.35, 5);
  // the dark side, away from the light, and the eye
  g.fillStyle = INK; g.beginPath(); g.moveTo(L * .12, down * W * .5); g.lineTo(L * .82, down * W * .42); g.lineTo(L * .82, down * W); g.lineTo(L * .4, down * W * .9); g.lineTo(L * .12, down * W * .66); g.fill(); g.beginPath(); g.ellipse(L - EYE * q, 0, 1.9 * q, W * .42, 0, 0, 7); g.fill(); g.restore(); };
