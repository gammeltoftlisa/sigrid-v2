// 134. The cloth's edge is led into the scroll of the foot. It turns the edge over twice while the needle sews beside the inner fold. Last the narrow hem, with the edge hidden inside.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND } from '../blocks/machine.js'; import { run, dent } from '../blocks/row.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, X0 = -1.3, W = 5, LEN = 14.4, n = 72;
  // the edge seen from its end, as the way it turns along itself: g 0 flat, 1 in the scroll, 2 the finished hem
  const bend = (s, g, r) => { const a = PI * ss(1.6, 7.2, s) + PI * ss(7.2, 13.6, s), q = PI * r, b = PI * cl((s - W) / q) + PI * cl((s - 2 * W - .1) / q); return g < 1 ? a * g : mix(a, b, g - 1); };
  const roll = (g, r) => { const P = [[X0, 0]]; let [x, h] = P[0]; for (let i = 0; i < n; i++) { const d = LEN / n, a = bend((i + .5) * d, g, r); x += Math.cos(a) * d; h += Math.sin(a) * d; P.push([x, h]); } return P; };
  const strip = (S, o, T, { y, g, base, uv, far = -62, m = 40, press = () => 0, mid = 2 }) => { const R = new Map(), ny = y.length - 1, at = (j) => R.get(j) || R.set(j, roll(g(y[j]), T * .56)).get(j);
    S.cloth(m + n, ny, (i, j) => { const Y = y[j]; if (i < m) { const x = mix(far, X0, (i / m) ** .8); return [x, Y, base - press(x, Y, 0)]; } const [x, h] = at(j)[i - m]; return [x, Y, base + h * mix(1, 1.12, cl(g(Y) - 1)) - press(x, Y, h)]; }, (i, j) => [i < m ? mix(far, X0, (i / m) ** .8) : X0 + (i - m) / n * LEN, uv(y[j])], o); };
  const Z = .84, M = await machine({ zoom: Z, up: 7, left: -11, plate: false, foot: 'rolled' }), S = M.S, px = 1280 * Z / 50, T = .42, o = { ...cloths[kind](px), t: T, seed: 5, flip: true }, base = -T * 2.75, GO = 2.7, r2 = run(M, { go: GO, stop: 6.9, n: 17, st: 2.7, pre: 3, h: 0 });
  const lines = (a, b, k) => [...Array(k + 1)].map((_, i) => mix(a, b, i / k));
  const sew = (t) => { const s = r2(t), into = seg(t, .6, 1.9), end = ND + 3 * 2.7 + 1.4 + s.feed, lift = 4.4 * (1 - seg(t, 1.95, 2.35));
    // already folded by hand where it begins; in front of that it is flat until it is led into the scroll
    const g = (y) => { const done = ss(-13, -4, y), inn = ss(-46, -21.5, y); return mix(ss(-13, -5, y) * 2, Math.min(1, inn) + done, into); };
    const piece = (y, give) => strip(S, o, T, { y, g, base, uv: (v) => v - s.feed, press: (x, y, h) => h > T ? dent(give, x, y) : 0 });
    M.draw({ ...s.draw, lift, fade: 1, cloth: (give) => piece([...lines(-80, -14, 44), ...lines(-13.4, Math.min(80, end), 60)], give) });
    // what is in front of the scroll lies in front of it in the picture too
    if (into > 0) { S.begin(); piece(lines(-80, -20.4, 44), 0); S.render({ table: 0 }); S.ctx.globalAlpha = Math.min(1, into * 3); S.flush(); S.ctx.globalAlpha = 1; } S.fade(50); return S.out; };
  const MM = 46, B = new Studio({ mm: MM, sh: .3, ky: .62, kz: 1, cx: 1, cy: 1.5, at: [0, 0, 0], reach: 64, soft: 24, light: [-.5, -.3, 1.15] }), tb = .7, ob = { ...cloths[kind](1280 / MM), t: tb, seed: 5, flip: true };
  const done = () => { B.begin(); B.ctx.clearRect(0, 0, 1280, 960); strip(B, ob, tb, { y: lines(-12, 34, 50), g: () => 2, base: tb / 2, uv: (v) => v, far: -40 }); for (let y = -11.4; y < 34; y += 2.7) B.thread([...Array(11)].map((_, i) => { const u = i / 10; return [0, y + 2.7 * mix(.05, .95, u), tb * 2.95 + .28 * Math.sin(PI * u) ** .45]; }), .24); B.render(); B.flush(); B.fade(50); return B.out; };
  return { dur: 9.2, ...scenes([[sew], [done, 7.2, 7.65]]) };
};
