// 140. The garment on the form hangs straight past the waist: it is too wide. The same amount is pinched at both sides and pinned along the body, in pairs.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { form, body } from '../blocks/form.js'; import { pin } from '../blocks/pin.js';
export default async (kind = 'cotton') => {
  const PI = Math.PI, TAU = 2 * PI, MM = 340, S = new Studio({ mm: MM, sh: 0, ky: .2, kz: .98, cx: 0, cy: -14, at: [0, 0, -20], reach: 200, soft: 40, light: [-.34, -.95, .5] }), F = form(S), c = cloths[kind](1280 / MM), room = ([x, y, h]) => [x / 2, y / 2, (h - 270) / 2], TOP = 432, LOW = -170;
  const lose = (f, h) => { const u = cl(h / 372), [a, b] = body(f, 0, 8), [p, q] = body(f, 372, 7); return [mix(a, p, u), mix(b, q, u)]; };
  const close = (f, h) => { const [x, y] = body(f, h, 6); return [x, y]; };
  const wear = (f, h, k) => { const p = worn(f, h, k); if (h < 300) return p; const u = ss(300, 385, h), q = body(f, h, 7); return [mix(p[0], q[0], u), mix(p[1], q[1], u)]; }, worn = (f, h, k) => { if (h < 0) { const [x, y] = body(f, Math.max(h, -20) * .4, 8), g = 1 + .1 * ss(0, -170, h) + .035 * ss(0, -150, h) * Math.cos(8 * f + .6); return [x * g, y * g]; } const a = lose(f, h), b = close(f, h), w = k * ss(0, 90, h) * ss(372, 270, h), slack = (1 - w) * ss(0, 120, h) * ss(372, 260, h) * 2.6 * Math.sin(5 * f + h * .012), l = Math.hypot(...a); return [mix(a[0], b[0], w) + a[0] / l * slack, mix(a[1], b[1], w) + a[1] / l * slack]; };
  // what is left over at the side stands out as a flat fold, as deep as the garment was too wide
  const fin = (h, k) => { if (h < 0 || h > 372) return 0; const d = lose(0, h)[0] - close(0, h)[0]; return Math.max(0, d) * k * ss(0, 60, h) * ss(372, 320, h); };
  const NX = 420, NY = 150, side = (h, s, k) => s * wear(0, h, k)[0], H = [262, 196, 130], T0 = [2.65, 3.6, 4.55];
  return { dur: 8, out: S.out, draw(t) { S.begin(); const x = S.ctx; x.clearRect(0, 0, 1280, 960); const k = seg(t, .9, 2.5); F.draw(0);
    S.cloth(NX, NY, (i, j) => { const v = i / NX * TAU + PI / 2, f = v - .46 * Math.sin(2 * v), h = mix(TOP, LOW, j / NY), [a, b] = wear(f, h, k), n = Math.abs(Math.atan2(Math.sin(f), Math.abs(Math.cos(f)))), s = Math.cos(f) > 0 ? 1 : -1, e = fin(h, k) * Math.max(0, 1 - n / .035) ** .8; return room([a + s * e, b, h]); }, (i, j) => { const v = i / NX * TAU + PI / 2; return [(v - .46 * Math.sin(2 * v)) * 160, mix(TOP, LOW, j / NY)]; }, { ...c, t: 1, seed: 5 });
    S.render({ table: 0 }); S.flush();
    const K = 1280 / MM / 2 * 2.3; for (const s of [1, -1]) for (const i of [0, 1, 2]) { const u = seg(t, T0[i], T0[i] + 1.0); if (u <= 0) continue; const h = H[i], X = (q) => side(q, s, 1) + s * 5, [ax, ay] = S.at(...room([X(h), 0, h])), [bx, by] = S.at(...room([X(h - 20), 0, h - 20])), g = Math.atan2(ay - by, ax - bx); x.save(); x.translate(ax + s * 420 * (1 - seg(u, 0, .62)), ay); x.rotate(g); pin(x, (a, b) => [a * K, -b * K], K, { at: -15 + 21 * (1 - seg(u, .58, 1)), y: 0, into: 3, up: -5, h: 0 }); x.restore(); }
    S.fade(40); } };
};
