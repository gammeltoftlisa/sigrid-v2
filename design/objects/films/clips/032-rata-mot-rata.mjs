// 32. Two pieces, right side up. One is lifted at its edge, turned over and laid on the other: the right sides meet, the wrong side shows.
import { Studio, seg, mix, hand, ss, cl } from '../engine/engine.js'; import { drape } from '../engine/drape.js';
export default async () => {
  const S = new Studio({ mm: 450, sh: .22, ky: .8, kz: .62, cx: 0, cy: 14, at: [0, 0, 0], reach: 330, soft: 22 });
  const WD = 172, HT = 226, G = 14, SL = 34, nx = 44, ny = 56, T = 1.6;
  // the piece narrows upwards on its outer side, so you see that the two mirror each other
  const wide = (v) => WD - SL * v, uvA = (i, j) => { const v = j / ny; return [i / nx * wide(v), v * HT]; };
  const left = (i, j) => { const v = j / ny; return [-G - (1 - i / nx) * wide(v), (v - .5) * HT, T / 2]; }, right = (i, j) => { const v = j / ny; return [G + i / nx * wide(v), (v - .5) * HT, T / 2]; };
  const inA = (x, y) => { const v = y / HT + .5; return v > -.005 && v < 1.005 && x < -G + 1 && x > -G - wide(v) - 1; };
  const A = .7, B = 3.3, C = 4.2, D = 5.2;
  const lay = (i, j) => { const v = j / ny; return [-G + 2.2 - i / nx * wide(v), (v - .5) * HT - 2.2, T * 1.5 + .1]; };
  // last, the near corner is lifted for a moment: the right side is on the inside
  const peel = (t) => { const u = seg(t, D, D + .75) - seg(t, D + 1.15, D + 1.9), o = []; const c = lay(0, 0);
    // the corner is held between two fingers: it goes in over the cloth along an arc and turns over as it goes
    const th = u * 3.05, k = u * 104, px = c[0] - k * .72, py = c[1] + k * .69, h = c[2] + 50 * Math.sin(Math.min(1, u) * 2.95); for (const [i, j] of [[0, 0], [1, 0], [0, 1]]) { const a = lay(i, j), dx = a[0] - c[0], dy = a[1] - c[1], al = (dx * -.72 + dy * .69), ac = dx * .69 + dy * .72; o.push([j * (nx + 1) + i, px + al * Math.cos(th) * -.72 + ac * .69, py + al * Math.cos(th) * .69 + ac * .72, h - al * Math.sin(th) * -1 * (u > .02 ? 1 : 0) * -1]); } return o; };
  const at = drape({ nx, ny, rest: right, dur: 8.4, bend: .22, floor: (x, y) => inA(x, y) ? T * 1.5 + .1 : T / 2,
    // the outer edge is lifted, carried over in an arc and set down on the other piece's outer edge; the near corner leads a little
    hold: (t) => { if (t > D && t < D + 1.9) return peel(t); if (t < A || t > B + .1) return []; const o = []; for (let j = 0; j <= ny; j++) { const lead = .16 * (1 - j / ny), u = seg(t, A + lead * .4, B - .16 + lead * .6), a = right(nx, j), b = lay(nx, j), th = Math.PI * u, R = (a[0] - b[0]) / 2, m = (a[0] + b[0]) / 2; o.push([j * (nx + 1) + nx, m + R * Math.cos(th) , mix(a[1], b[1], u), mix(a[2], b[2], u) + Math.sin(th) * (118 + 8 * Math.sin(j / ny * 3.1))]); } return o; },
    // then a hand smooths it down from the laid edge towards the other, and the edges meet
    end: (P, Q, t, M) => { if (t < B || (t > D && t < D + 1.95)) return; for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k += 3) { const w = 1 - i / nx, s = seg(t, B + w * (C - B) * .8, B + .5 + w * (C - B) * .8 + .35, hand), f = 1 - Math.pow(1 - cl(s), .5) * 1; const L = lay(i, j), g = f >= 1 ? 1 : f * .06; for (let c = 0; c < 3; c++) { P[k + c] += (L[c] - P[k + c]) * g; Q[k + c] += (L[c] - Q[k + c]) * g; } } } });
  const o = { t: T, pitch: 1.3, micro: .22, fray: 1.5, den: .5, fw: .3, broad: .5 };
  return { dur: 8.2, out: S.out, draw(t) { S.view.cx = mix(0, -G - WD / 2 + 14, seg(t, 2.2, 4.3)); S.begin(); S.ctx.clearRect(0, 0, 1280, 960); S.cloth(nx, ny, left, (i, j) => { const q = uvA(nx - i, j); return [-q[0], q[1]]; }, { ...o, seed: 5 }); S.cloth(nx, ny, at(t), uvA, { ...o, seed: 11 }); S.render(); S.flush(); } };
};
