// The toiletry bag's own zip: its teeth as long as Tilda says, the tape reaching past them to the bag's edges. A shade darker than the cloth.
import { zip } from './zip.js'; import { ss } from '../engine/engine.js';
export const zipper = (S, G, B, px, tone = .3) => { const A = B.zip / 2, Z = zip(S, { from: -A, to: A, px, tone }), W = zip(S, { from: -G.X, to: G.X, px: px * .8, tone });
  // turned over sideways too where the map is a true turning, so the light falls right on it
  const hand = (m) => { const o = m(0, 0, 0), [a, b, c] = [m(.1, 0, 0), m(0, .1, 0), m(0, 0, .1)].map((p) => p.map((v, i) => v - o[i])); return a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]) > 0 ? -1 : 1; };
  const under = (m, k) => (u, v, h) => m(k * u, v, -h); // back: the teeth and the slider are seen from the wrong side too
  // map(u, v, h): u across, 0 in the teeth, v along; sl: where the pull is; open towards −v from it, gap: how wide
  return { A, draw(map, { sl = -A + 10, gap = 0, pull = 1, dir = -1, split = false, back = false } = {}) { const g = (v) => gap * ss(sl + 2, sl - 40, v), M = (u, v, h) => map(u + (u > 0 ? g(v) : -g(v)) / 2, v, h); // split: the two sides are far apart, so nothing of the one may lie on the other's
    const side = (s) => split ? (u, v, h) => { const o = g(v) / 2; return map(s * Math.max(.01, s * u + o), v, h); } : M, k = back ? hand(map) : 1; for (const s of [-1, 1]) { W.halfTape(side(s), s, 120); Z.halfTeeth(side(s), s); if (back) Z.halfTeeth(under(side(s), k), k * s); } Z.slider(map, sl, dir, pull); if (back) Z.slider(map, sl, dir, -1); } }; };
