// 19. In a curve the cloth is turned towards the shears, which keep their heading. At a corner the point stops exactly in it; the cloth is turned, and the other side is cut in to the same point.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { shears } from '../blocks/shears.js'; import { scenes } from '../blocks/scenes.js';
export default async () => {
  const MM = 196, t = .8, Y = -14, SC = .95, view = () => new Studio({ mm: MM, sh: .1, ky: .74, kz: 1, cx: 0, cy: 6, at: [0, 0, 0], reach: 190, soft: 46 }), px = 1280 / MM, o = { t, ...cotton(px), seed: 5 };
  // how high the cloth is carried at a place in the room: over the lower blade, sinking again behind the cut
  const carried = (sh, x, y, hinge, front) => { const L = sh.lift(x - hinge) * ss(-4, 6, x - hinge), k = cl(1 - Math.abs(y - Y) / (9 + 1.75 * L)); return L * k * k * (3 - 2 * k) * (x < front ? 1 - ss(0, 15, front - x) : 1); };
  // ---- the curve: a quarter of a circle, all of it in the cloth's own places; s is how far along it
  const A = view(), R0 = 62, LEN = R0 * Math.PI / 2, a = await shears(A, { X0: 0, X1: LEN, T0: .9, strokes: [.8, .65], back: .25, scale: SC, far: 190 }), EA = a.END, XL = -R0, XR = 44, YB = -66, YT = 28; console.log('> curve ends', EA);
  const line = (s) => { const q = s / R0; return [XL + R0 * Math.sin(q), YT - R0 * Math.cos(q), q]; };
  const curve = (time) => { const [an, at, front] = a.at(time), f = cl(front, 0, LEN), [cx, cy, q] = line(f), C = Math.cos(q), N = Math.sin(q), where = mix(-52, 46, f / LEN), off = seg(time, EA + .15, EA + .85), hinge = where - (f - at); A.begin(); A.ctx.clearRect(0, 0, 1280, 960);
    // turned round the place where the blades meet, so that the line always runs straight into them
    const room = ([x, y]) => [where + (x - cx) * C + (y - cy) * N, Y - (x - cx) * N + (y - cy) * C];
    // inside the curve the rays meet in the corner; outside they run to the straight sides of the cloth
    for (const side of [-1, 1]) { const nx = 150, ny = 60, far = (s) => { if (side > 0) return [XL, YT]; const [x, y, w] = line(s), dx = Math.sin(w), dy = -Math.cos(w), r = Math.min(dx > 1e-6 ? (XR - x) / dx : 1e9, dy < -1e-6 ? (YB - y) / dy : 1e9); return [x + dx * r, y + dy * r]; };
      const own = (i, jj) => { const j = side < 0 ? ny - jj : jj, s = i / nx * LEN, v = side < 0 ? (j / ny) ** 1.5 : j / ny * .995, p = line(s), e = far(s); return [mix(p[0], e[0], v), mix(p[1], e[1], v)]; };
      A.cloth(nx, ny, (i, jj) => { const j = side < 0 ? ny - jj : jj, s = i / nx * LEN, p = own(i, jj), w = s / R0, g = s < f ? .9 * ss(0, 16, f - s) * (side < 0 ? 1 : .3) * (1 - ss(0, .5, j / ny)) : 0, [x, y] = room([p[0] - side * Math.sin(w) * g, p[1] + side * Math.cos(w) * g]);
        return [x - side * -off * 7, y + side * off * 7, t / 2 + carried(a, x, y, hinge, where)]; }, own, o); }
    a.put(an, hinge, Y); A.render(); A.flush(); A.fade(26); return A.out; };
  // ---- the corner, at the same place in the room all the time
  const B = view(), K = 36, b = await shears(B, { X0: -K, X1: 0, T0: .8, strokes: [.95], scale: SC, far: 190, enter: .05, shut: 0 }), T1 = 4.75, T2 = 7.0, CX = 6, L = [-K, 62, -K, 58];
  const hole = B.print([L[0], L[2], L[1], L[3]], 9, (g) => g.clearRect(L[0] - 1, L[2] - 1, K + 1, K + 1));
  const corner = (time) => { const first = time < T2 + .15, u = time - (first ? T1 : T2), [an, at, fr] = b.at(u), front = Math.min(0, fr), q = seg(time, T1 + b.END + .45, T2 + .55) * Math.PI / 2, C = Math.cos(q), N = Math.sin(q), done1 = ss(0, 1, first ? (front + K) / K : 1), done2 = first ? 0 : (front + K) / K, off = seg(time, T2 + b.END + .2, T2 + b.END + .95); B.begin(); B.ctx.clearRect(0, 0, 1280, 960);
    // turned a quarter round the corner itself, so that the other line runs in to it
    const room = (x, y) => { const X = CX + x * C + y * N, Z = Y - x * N + y * C; return [X, Z, t / 2 + (u > -.2 ? carried(b, X, Z, at + CX, front + CX) : 0)]; };
    const own = (i, j) => [mix(L[0], L[1], i / 140), mix(L[2], L[3], j / 140)]; B.cloth(140, 140, (i, j) => room(...own(i, j)), own, { ...o, print: hole });
    const w = (i, j) => [mix(-K, 0, i / 60), mix(-K, 0, j / 60)]; B.cloth(60, 60, (i, j) => { const [x, y] = w(i, j), g1 = .8 * ss(0, 14, (first ? front : 0) - x) * done1 * ss(-K, 0, y), g2 = .8 * done2 * ss(0, 14, front - y) * ss(-K, 0, x); const p = room(x - g2 - off * 9, y - g1 - off * 9); return p; }, w, o);
    b.put(an, at + CX, Y); B.render(); B.flush(); B.fade(26); return B.out; };
  const all = scenes([[curve], [corner, 4.35, 4.8]]); console.log('> end', T2 + b.END); return { dur: 10, out: all.out, draw: (t) => all.draw(t * 1.09) };
};
