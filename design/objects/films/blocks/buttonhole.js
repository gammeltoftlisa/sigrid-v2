// A buttonhole as the machine sews it: left column, bartack, right column, bartack, round a middle line that is left free. a runs along it, b across.
// Every drop of the needle lays two threads. const B = buttonhole({ L }); B.hole(k) → [a, b] of drop k; B.n drops in all; B.legs(k) → the threads laid after drop k, [[a, b], [a, b]]
import { mix } from '../engine/engine.js';
export const buttonhole = ({ L = 15, W = 1.9, G = .9, n = 14, tack = 3 } = {}) => { const o = G / 2 + W, i = G / 2, P = [], tk = .36;
  for (let j = 0; j < 2 * n; j++) P.push([mix(L / 2, -L / 2, j / (2 * n - 1)), j % 2 ? -i : -o]);
  for (let j = 0; j < 2 * tack; j++) P.push([-L / 2 - .1 - tk * j, j % 2 ? o : -o]);
  for (let j = 0; j < 2 * n; j++) P.push([mix(-L / 2, L / 2, j / (2 * n - 1)), j % 2 ? i : o]);
  for (let j = 0; j <= 2 * tack; j++) P.push([L / 2 + .1 + tk * j, j % 2 ? o : -o]);
  const N = Math.floor((P.length - 1) / 2); return { L, W, G, o, i, n: N, P, marks: [n, n + tack, 2 * n + tack], hole: (k) => P[Math.min(P.length - 1, Math.max(0, 2 * k))], legs: (k) => { const q = []; for (let j = 0; j < Math.min(2 * k, P.length - 1); j++) q.push([P[j], P[j + 1]]); return q; } }; };
// one of its threads on the cloth: a little bow that dips where it goes in. map(a, b) → [x, y, h]
export const satin = (S, map, [p, q], r = .24) => S.thread([...Array(15)].map((_, i) => { const u = i / 14, [x, y, h] = map(mix(p[0], q[0], u), mix(p[1], q[1], u)); return [x, y, h + .34 * Math.sin(Math.PI * u) ** .5 - .16]; }), r);
