// 21. Two layers are cut at once. The waste slides away, and the layers slide apart: two pieces just alike.
import { Studio, seg, mix } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { shears } from '../blocks/shears.js';
export default async () => {
  const S = new Studio({ mm: 190, sh: .2, ky: .66, kz: 1, cx: 0, cy: 4, at: [0, 0, 0], reach: 170, soft: 50 }), X0 = -58, X1 = 58, YC = -22, t = .8, sh = await shears(S, { X0, X1, T0: 1.25, strokes: [1, .85], back: .4, scale: 1.12, far: 170 }), E = sh.END; console.log('> end', E);
  const sheet = sh.parted({ yc: () => YC, Y0: -50, Y1: 40, t, nx: 130, ny: 30 }), o = { t, ...cotton(1280 / 190) };
  return { dur: E + 3.6, out: S.out, draw(time) { const [a, px, front] = sh.at(time), off = seg(time, E + .55, E + 1.5), ap = seg(time, E + 1.35, E + 2.6), up = Math.sin(Math.PI * ap) * 5; S.begin(); S.ctx.clearRect(0, 0, 1280, 960); S.view.mm = mix(190, 286, ap); S.view.cy = mix(4, 12, ap);
    // a little askew at the start, so that both layers show
    for (const [z, k] of [[0, 0], [t + .12, 1]]) for (const side of [-1, 1]) { if (side < 0 && off > .999) continue; const c = sheet(time, side, { away: 0 }), dx = side > 0 ? (k ? 64 : -64) * ap : 0; S.cloth(c.nx, c.ny, (i, j) => { const p = c.P(i, j); return [p[0] + dx, p[1] - (side < 0 ? off * 130 : 0), p[2] + z + (k && side > 0 ? up : 0)]; }, (i, j) => { const q = c.uv(i, j); return [q[0], q[1] + 90 * k]; }, { ...o, seed: k ? 21 : 5, flip: !!k }); }
    sh.put(a, px, YC); S.render(); S.flush(); S.fade(26); } };
};
