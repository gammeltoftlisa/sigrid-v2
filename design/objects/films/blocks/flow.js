// How a longer piece of work is directed, the same for everything that is put together: marks pinned first, then the gaps, the work rolled on under the hands; sewn evenly; the bubble shows the same moment close up.
import { Studio, seg, mix, cl, ss, W, H } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { mouth } from './mouth.js'; import { lens } from './lens.js'; import { pin } from './pin.js';
export const LIN = (v) => v, PI = Math.PI;
// from a to b in an even pace, with a soft start and stop
export const even = ([a, b], e = .1) => (t) => { const u = cl((t - a) / (b - a)); return u < e ? u * u / (2 * e * (1 - e)) : u > 1 - e ? 1 - (1 - u) ** 2 / (2 * e * (1 - e)) : (u - e / 2) / (1 - e); };
// keys [[t, v], …]: still at each, eased between them
export const roll = (keys, rest = .1) => (t) => { let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++; const [a, v] = keys[i], n = keys[i + 1]; return !n || t <= a ? v : mix(v, n[1], seg(t, a + rest, n[0] - rest * .6)); };
// N pins, every `skip`th first (the marks). from: turns already made. → when each goes in, the keys for roll(), and when it is all done
export const pinning = ({ N, marks = 4, t0, d0 = .62, t1, d1 = .34, from = 0 }) => { const every = N / marks, when = Array(N), keys = [[t0, -from]]; for (let i = 0; i < marks; i++) { when[i * every] = t0 + i * d0; if (i) keys.push([t0 + i * d0, -from - i / marks]); } let t = t1 ?? t0 + marks * d0 + .3, turns = marks > 1 ? 1 : 0; for (let n = 1; n < N; n++) if (n % every) { when[n] = t; keys.push([t, -from - turns - n / N]); t += d1; } keys.push([t, -from - turns - 1]); return { N, when, keys, end: t, turns: from + turns + 1 }; };
// a layer turned round the line D0: e outwards from it, q the distance to the pivot
export const hinge = (e, q, a) => [e * Math.cos(a) - q * Math.sin(a), e * Math.sin(a) + q * Math.cos(a)];
// a close-up from another film, played between two moments of it
export const near = async (name, kind, [a, b] = [0, 1], from, o) => { const F = await (await import(`../clips/${name}.mjs`)).default(kind, o); return (u, k = 1) => { F.draw(mix(F.dur * a, F.dur * b, cl(u))); return [F.out, from, k]; }; };
const V = { sh: -.2, ky: .56, kz: 1, soft: 20 };
// the round of it: a tube with its opening towards us, big and close up at once
export const tube = (kind, o, { mm = 420, cx = 12, cy = 50, zmm = 58, zup = -2 } = {}) => { const S = new Studio({ mm, cx, cy, at: [0, 40, 0], reach: 320, ...V }), Z = new Studio({ mm: zmm, cx: 0, cy: 0, at: [0, 0, 60], reach: 90, ...V }), c = cloths[kind](1280 / mm), cz = cloths[kind](1280 / zmm), A = mouth(S, o), B = mouth(Z, o);
  // draw(M, look, fine) lays the cloth, over(M, k) draws the pins; shows: close-ups after each other, 'same' is this very geometry
  return { S, Z, A, B, frame({ draw, over = () => {}, at: [d, h] = [6, 1], look = [d, 0], pose, open = 0, shows = [] }) { S.begin(); S.ctx.clearRect(0, 0, W, H); draw(A, c, false); S.render(); S.flush(); over(A, 1.25); S.fade(50); if (open <= 0) return S.out;
    const list = shows.filter((x) => x && (x[0] !== 'same' ? x[2] > 0 : x[1] > 0)).map((x) => { if (x[0] !== 'same') return x; const p = A.at(0, Math.max(0, look[0]), look[1], 0, pose); p[1] += Math.min(0, look[0]); Object.assign(Z.view, { cx: p[0] + V.sh * p[1], cy: V.ky * p[1] + p[2] + zup }); Z.begin(); Z.ctx.clearRect(0, 0, W, H); draw(B, cz, true); Z.render(); Z.flush(); over(B, 1); return [Z.out, undefined, x[1]]; });
    const q = A.at(0, Math.max(0, d), h, 0, pose); q[1] += Math.min(0, d); lens(S.ctx, list, { spot: S.at(...q), k: open }); return S.out; } }; };
// rows close together where it folds
export const rowsAt = (d0, d1, tight = [], n = 40) => [...new Set([...Array(n + 1)].map((_, i) => mix(d0, d1, i / n)).concat(tight.flatMap((f) => [...Array(17)].map((_, i) => f + (i - 8) * .4)).filter((v) => v > d0 && v < d1)))].sort((p, q) => p - q);
// flat work on the table, big and close up at once. Places are [x, y, h] in mm; y goes away from us
export const desk = (kind, { mm = 430, cx = 34, cy = 0, zmm = 62, at = [0, 0, 0], ky = .66, sh = -.16 } = {}) => { const W2 = { sh, ky, kz: 1, soft: 24 }, S = new Studio({ mm, cx, cy, at, reach: 330, ...W2 }), Z = new Studio({ mm: zmm, cx: 0, cy: 0, at: [0, 0, 0], reach: 80, ...W2 }), c = cloths[kind](1280 / mm), cz = cloths[kind](1280 / zmm);
  return { S, Z, frame({ draw, over = () => {}, spot, open = 0, shows = [], fade = 46 }) { S.begin(); S.ctx.clearRect(0, 0, W, H); draw(S, c, false); S.render(); S.flush(); over(S, 1.25); S.fade(fade); if (open <= 0) return S.out;
    const list = shows.filter((x) => x && (x[0] !== 'same' ? x[2] > 0 : x[1] > 0)).map((x) => { if (x[0] !== 'same') return x; const [X, Y, h] = x[2] || spot; Object.assign(Z.view, { cx: X + W2.sh * Y, cy: ky * Y + h, at: [X, Y, 0] }); Z.sun(); Z.begin(); Z.ctx.clearRect(0, 0, W, H); draw(Z, cz, true); Z.render(); Z.flush(); over(Z, 1); return [Z.out, undefined, x[1]]; });
    lens(S.ctx, list, { spot: S.at(...spot), k: open }); return S.out; } }; };
// a pin on flat work: p the edge it crosses, n the way in from it. u: 0 not there, 1 in place
export const flatPin = (S, [px, py, h], [nx, ny], u, { into = 5, up = 10, tip = 21, k = 1, far = 80 } = {}) => { if (u <= 0) return; const x = S.ctx, K = 1280 / S.view.mm * k, [ax, ay] = S.at(px + nx * into, py + ny * into, h), [bx, by] = S.at(px + nx * (into - 10), py + ny * (into - 10), h), g = Math.atan2(by - ay, bx - ax), f = Math.hypot(bx - ax, by - ay) / 10 / K * k; x.save(); x.globalAlpha *= ss(0, .22, u); x.translate(ax, ay); x.rotate(g); const go = (1 - ss(0, .72, u)) * far + (1 - ss(.55, 1, u)) * (tip - into + 1); pin(x, (p, q) => [p * K * f, -q * K], K, { at: -(tip - into) + go, y: 0, into: 0, up: -(up - into), h: 0 }); x.restore(); };
// stitches along a way way(s mm) → [x, y, h], from a to b, st mm each
export const stitches = (S, way, a, b, { st = 5, r = .55 } = {}) => { for (let s = a; s < b - .2; s += st) { const e = Math.min(b, s + st); S.thread([...Array(7)].map((_, i) => { const u = i / 6, [x, y, h] = way(mix(s + .1 * st, e - .1 * st, u)); return [x, y, h + r * .8 * Math.sin(PI * u) ** .5]; }), r); } };
