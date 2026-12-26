// 18. The lower blade slips in under the cloth and stays by the table; long cuts along the line. The cloth parts behind the blades.
import { Studio, seg } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import { shears } from '../blocks/shears.js';
export default async () => {
  const S = new Studio({ mm: 140, sh: .2, ky: .62, kz: 1, cx: -3, cy: 10, at: [0, 0, 0], reach: 115, soft: 60 });
  const X0 = -49, X1 = 41, DUR = 10, yc = -2, t = .65, sh = await shears(S, { X0, X1, dur: DUR }), sheet = sh.parted({ yc: () => yc, Y0: -36, Y1: 36, t });
  const o = { t, ...cotton(1280 / 140), seed: 5 };
  return { dur: DUR, out: S.out, draw(time) { const [a, px, front] = sh.at(time), x = S.ctx; S.begin(); x.clearRect(0, 0, 1280, 960);
    // the line is only left where it hasn't been cut yet
    const line = [yc, .42, front > X0 + .01 ? front : -1e3, 1], away = seg(time, sh.END + .9, sh.END + 1.75) * 9;
    for (const side of [-1, 1]) { const c = sheet(time, side, { away }); S.cloth(c.nx, c.ny, c.P, c.uv, { ...o, line }); }
    sh.put(a, px, yc); S.render(); S.flush(); S.fade(26); } };
};
