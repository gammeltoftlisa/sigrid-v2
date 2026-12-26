// The close-up only: shown in the bubble of the clip with the same number, which reads how far it has come from it, so that both keep the same time.
import { seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import machine, { ND, EDGE, needleAt, softAt, pace } from '../blocks/machine.js'; import { footAt } from '../blocks/bubble.js'; import { run, dent } from '../blocks/row.js';
const PI = Math.PI, X0 = -1.3, W = 5, LONG = 14.4, n = 72;
// the edge seen from its end, as the way it turns along itself: g 0 flat, 1 in the scroll, 2 the finished hem
const bend = (s, g, r) => { const a = PI * ss(1.6, 7.2, s) + PI * ss(7.2, 13.6, s), q = PI * r, b = PI * cl((s - W) / q) + PI * cl((s - 2 * W - .1) / q); return g < 1 ? a * g : mix(a, b, g - 1); };
const roll = (g, r) => { const P = [[X0, 0]]; let [x, h] = P[0]; for (let i = 0; i < n; i++) { const d = LONG / n, a = bend((i + .5) * d, g, r); x += Math.cos(a) * d; h += Math.sin(a) * d; P.push([x, h]); } return P; };
export const strip = (S, o, T, { y, g, base, uv, far = -62, m = 40, press = () => 0, mid = 2 }) => { const R = new Map(), ny = y.length - 1, at = (j) => R.get(j) || R.set(j, roll(g(y[j]), T * .56)).get(j);
    S.cloth(m + n, ny, (i, j) => { const Y = y[j]; if (i < m) { const x = mix(far, X0, (i / m) ** .8); return [x, Y, base - press(x, Y, 0)]; } const [x, h] = at(j)[i - m]; return [x, Y, base + h * mix(1, 1.12, cl(g(Y) - 1)) - press(x, Y, h)]; }, (i, j) => [i < m ? mix(far, X0, (i / m) ** .8) : X0 + (i - m) / n * LONG, uv(y[j])], o); };
export const lines = (a, b, k) => [...Array(k + 1)].map((_, i) => mix(a, b, i / k));
// how far the edge is rolled, y from the needle: already folded by hand where it begins; in front of that it is flat until it is led into the scroll
export const rolled = (y, into) => { const inn = ss(-46, -21.5, y); return mix(ss(-40, -5, y) * 2, Math.min(1, inn) + ss(-13, -4, y), into); };
export default async (kind = 'cotton', { LEN, n: N }) => {
  const Z = .84, M = await machine({ zoom: Z, up: 7, left: -11, plate: false, foot: 'rolled' }), S = M.S, T = .42, o = { ...cloths[kind](1280 * Z / 50), t: T, seed: 5, flip: true }, base = -T * 2.75, st = (LEN - 1) / N, GO = 2.3, STOP = GO + N / 4.3, at = run(M, { go: GO, stop: STOP, n: N, st, pre: 0, h: 0, fed: softAt }), into = (t) => seg(t, .5, 1.6);
  const draw = (t) => { const s = at(t), u = into(t), far = ND + s.feed + .5, near = Math.max(-80, far - LEN), end = Math.min(80, far), piece = (y, give) => strip(S, o, T, { y, g: (v) => rolled(v, u), base, uv: (v) => v - s.feed, press: (x, v, h) => h > T ? dent(give, x, v) : 0 });
    M.draw({ ...s.draw, lift: footAt(t, GO, STOP), fade: 1, cloth: (give) => piece([...(near < -14 ? lines(near, -14, 44) : []), ...lines(Math.max(-13.4, near), end, 60)], give) });
    // what is in front of the scroll lies in front of it in the picture too
    if (u > 0 && near < -21) { S.begin(); piece(lines(near, -20.4, 44), 0); S.render({ table: 0 }); S.ctx.globalAlpha = Math.min(1, u * 3); S.flush(); S.ctx.globalAlpha = 1; } S.fade(50); return S.out; };
  return { dur: STOP + .6, STOP, n: N, st, out: S.out, draw, into, sewn: (t) => at(t).feed };
};
