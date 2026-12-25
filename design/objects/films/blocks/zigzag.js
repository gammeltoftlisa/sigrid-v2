// S1: a zigzag stitch over a cloth's edge, or on the cloth. side(k): where hole k lies to the side, y(k) how far away; an outer hole (k odd) lies round the edge at x = edge
import { mix, cl, ss } from '../engine/engine.js'; import { T } from './machine.js';
// the needle's place to the side: it moves over only while it is up
export const sideAt = (c, side) => { const k = Math.floor(c), f = c - k; return f > .5 ? mix(side(k), side(k + 1), ss(.76, 1.24, f)) : k ? mix(side(k - 1), side(k), ss(-.24, .24, f)) : side(0); };
export const leg = (a, b, edge, h0 = 0, t = T) => ({ pts: [...Array(23)].map((_, i) => { const u = i / 22, out = (p) => edge != null && p[0] > edge ? 1 : 0, e0 = out(a), e1 = out(b), x = mix(a[0], b[0], mix(e0 ? 0 : .05, e1 ? 1 : .95, u)), y = mix(a[1], b[1], u), rim = edge == null ? 0 : cl((x - edge + .45) / .75);
  const dip = (d, o) => o ? 0 : Math.pow(1 - cl(d / .16), 2) * .6; return [x, y, h0 + .17 - dip(u, e0) - dip(1 - u, e1) - rim * rim * (t + .35)]; }) });
