// T6: how cloth really folds. It is lifted at two places (hands, never drawn), hangs a little between them, rolls over in a soft uneven bend with air in it,
// sinks down on itself from the bend outwards, and lies a touch loose until it is pressed. v: 0–1 along the fold, u: 0–1 how far the fold has come
import { cl, ss } from '../engine/engine.js'; import { over } from './turn.js';
export const hold = (v, one) => one ? Math.exp(-(((v - .5) / .3) ** 2)) : Math.exp(-(((v - .15) / .17) ** 2)) + Math.exp(-(((v - .85) / .17) ** 2));
export const rip = (v, p = 0) => .6 * Math.sin(v * 11.3 + 1.1 + p) + .4 * Math.sin(v * 19.7 + 2.6 + p * 1.7); // soft, never even
export const air = (u) => Math.sin(Math.PI * cl(u));
export const hands = (v, u, k = .055) => cl(u + air(u) * (k * (hold(v) - .5) + k * .5 * (.5 - v)));
export const loose = (v, u, pressed = 0) => 1 + (1 - pressed) * (.1 * air(u) + .08 * ss(.7, 1, u)) * rip(v);
// over() with all that. n, f, r as there; v0–v1: the fold's length along its own axis; lead: how many mm the hands are ahead; T: the cloth
export const drape = (p, n, f, r, { u, v0, v1, lead = 9, sink = .8, T = 1, one, sway = 1 }) => { const [a, b] = n, v = (p[0] * -b + p[1] * a - v0) / (v1 - v0), w = air(u), F = f + w * lead * .5 * (hold(v, one) - .5), R = Math.max(r * (1 + .08 * w * rip(v)), .55 * T), d = F - (p[0] * a + p[1] * b); if (d <= 0) return p; const q = over(p, n, F, R), rest = Math.max(0, d - Math.PI * R);
  return [q[0], q[1], q[2] - sink * Math.max(0, 2 * R - 2.1 * T) * ss(0, 70, rest) + sway * w * .8 * (1 + rip(v + rest * .004, 2)) * ss(6, 60, rest)]; };
