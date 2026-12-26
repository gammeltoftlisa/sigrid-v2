// Hook-and-loop tape: a square with half side H, its woven rim RIM wide.
import { mix, cl, rng } from '../engine/engine.js'; const PI = Math.PI;
export const velcro = (H, RIM) => {
  // the two faces: a felt of tiny loops, and rows of small hooks, each inside a woven rim
  const face = (S, hooks) => S.print([-H, -H, H, H], 44, (g) => { const r = rng(hooks ? 7 : 3), e = H - RIM - .5; g.lineCap = 'round'; g.strokeStyle = 'rgba(28,32,38,.2)'; g.lineWidth = .07; for (let q = -H; q < H; q += .42) { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(q, s * H); g.lineTo(q, s * (e + .5)); g.stroke(); } }
    if (hooks) for (let a = -e + .3; a < e; a += .98) for (let b = -e + .35; b < e; b += .92) { g.strokeStyle = 'rgba(28,32,38,.78)'; g.lineWidth = .15; g.beginPath(); g.moveTo(a - .2, b - .3); g.lineTo(a - .2, b + .08); g.arc(a, b + .08, .2, PI, 0, true); g.stroke(); }
    else for (let i = 0; i < 1500; i++) { const a = mix(-e, e, r()), b = mix(-e, e, r()), w = r() * 6.3; g.strokeStyle = i % 3 ? `rgba(28,32,38,${.16 + .3 * r()})` : 'rgba(255,255,255,.95)'; g.lineWidth = .09 + .05 * r(); g.beginPath(); g.arc(a, b, .22 + .34 * r(), w, w + 2 + 2.4 * r()); g.stroke(); } }, 'both');
  const patch = (S, c, map, hooks, pr, seed, t = 1.1) => S.cloth(44, 44, (i, j) => { const a = mix(-H, H, i / 44), b = mix(-H, H, j / 44), m = cl((H - RIM - Math.max(Math.abs(a), Math.abs(b))) / .5); return map(a, b, (hooks ? .25 : .5) * m); }, (i, j) => [mix(-H, H, i / 44), mix(-H, H, j / 44)], { ...c, t, seed, fray: 0, micro: hooks ? 0 : c.micro, print: pr });
  return { face, patch }; };
