// 22. Pinking shears. Each cut begins in the last tooth of the one before, so the edge becomes one even row of teeth.
import { Studio, seg, mix } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { shears } from '../blocks/shears.js';
export default async () => {
  const MM = 124, S = new Studio({ mm: MM, sh: .14, ky: .72, kz: 1, cx: 0, cy: 4, at: [0, 0, 0], reach: 130, soft: 36 }), X0 = -46, X1 = 46, YC = -8, t = .8, P = 5.2, D = 2.5, sh = await shears(S, { X0, X1, T0: 1.25, strokes: [1.2, .85], back: .4, scale: .95, far: 150, kind: 'pinking' }), E = sh.END; console.log('> end', E);
  const tooth = (x) => { const u = (((x - X0) / P) % 1 + 1) % 1; return D * (Math.abs(2 * u - 1) - .5); }, sheet = sh.parted({ yc: (x) => YC + tooth(x), Y0: -40, Y1: 40, t, nx: 480, ny: 34, mid: () => YC }), o = { t, ...cotton(1280 / MM) };
  return { dur: E + 2.9, out: S.out, draw(time) { const [a, px] = sh.at(time), off = seg(time, E + .5, E + 1.6); S.begin(); S.ctx.clearRect(0, 0, 1280, 960); S.view.cy = mix(4, -4, off); S.view.mm = mix(MM, 112, off);
    for (const side of [-1, 1]) { const c = sheet(time, side), away = side < 0 ? off * 20 : 0; S.cloth(c.nx, c.ny, (i, j) => { const p = c.P(i, j); return [p[0], p[1] - away, p[2]]; }, c.uv, { ...o, seed: 5 }); }
    sh.put(a, px, YC); S.render(); S.flush(); S.fade(26); } };
};
