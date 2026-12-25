// A cloth that has lain folded: soft uneven waves, no sharp creases. crumple(x, y) in mm, height 0 to about 7
const W = [[.8, .6, 47, .4, 1], [-.35, .94, 61, 2.1, .9], [.97, -.24, 38, 4.4, .6], [.5, -.87, 53, 1.2, .7]];
export const crumple = (x, y) => { let h = 0, a = 0; for (const [u, v, l, p, w] of W) { const d = x * u + y * v, e = -x * v + y * u, s = Math.sin(d / l * 6.283 + p + 1.1 * Math.sin(e / 71 + p * 2)); h += w * Math.pow(.5 + .5 * s, 2.4) * (.55 + .45 * Math.sin(e / 43 + p * 3)); a += w; } return 13 * h / a; };
// the iron set down, lifted and set down beside: spots [[x, time it lands]…]; stand: seconds it stands still. at(t) → where it is; flat(t, x) → 0–1 how smooth the cloth is there
import { seg, ss, mix } from '../engine/engine.js';
export const presses = (spots, { stand = .95, wide = 62, from = 230 } = {}) => { const [x0, t0] = spots[0], [x1, t1] = spots[spots.length - 1], end = t1 + stand + .8;
  return { end, at(t) { const on = seg(t, t0 - .65, t0), off = seg(t, t1 + stand, end); let x = x0, h = 0; for (let i = 1; i < spots.length; i++) { const u = seg(t, spots[i - 1][1] + stand, spots[i][1]); if (u > 0) { x = mix(spots[i - 1][0], spots[i][0], u); h = 17 * Math.sin(Math.PI * u); } } return { x: x + from * (1 - on) + from * off, h: h + 60 * (1 - on) + 60 * off, on: t > t0 - .7 && off < 1 }; },
    flat(t, x) { let f = 0; for (const [a, b] of spots) f = Math.max(f, seg(t, b - .06, b + .3) * (1 - ss(wide * .55, wide, Math.abs(x - a)))); return f; } }; };
