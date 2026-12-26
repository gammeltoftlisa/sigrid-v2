// The close-up only: shown in the bubble of the clip with the same number, and lent to others through near().
// 46. A narrow zigzag along the seam, without pulling the cloth. Then the finished seam is stretched: the zigzag opens, follows the cloth and goes back.
import { Studio, seg, mix, cl, ss, INK } from '../engine/engine.js'; import { cotton } from '../engine/cloths.js'; import machine, { ND, T, EDGE, needleAt, fedAt, pace } from '../blocks/machine.js'; import { sideAt, leg } from '../blocks/zigzag.js'; import { scenes } from '../blocks/scenes.js';
// fresh: from the very end of the piece, nothing sewn yet
export default async (kind, { fresh = false } = {}) => {
  const M = await machine(), { S } = M, N = fresh ? 21 : 13, L = 2, W = .85, GO = 1.15, STOP = 4.15, near = fresh ? -110 : -70, nx = 90, ny = 160, o = { t: T, ...cotton(1280 / 50) }, side = (k) => k % 2 ? W : -W;
  const phase = pace((t) => (.4 + .6 * ss(GO + .6, GO + 1.4, t)) * ss(GO - .05, GO + .25, t) * (1 - .7 * ss(STOP - .7, STOP - .05, t)) * (t < STOP), 5, N);
  const sew = (t) => { const c = phase(Math.min(t, 5)), feed = fedAt(c) * L, far = (fresh ? ND + 3 : .3 + 12 * L) + feed, done = M.laid(c), hole = (k) => [side(k), ND + feed - k * L];
    const layer = (h, d, seed, flip, give) => S.cloth(ny, nx, (j, i) => { const x = mix(EDGE + d, -27, i / nx), y = near + (far + d - near) * (j / ny); return [x, y, h - .5 * give * Math.exp(-((x - side(Math.floor(c))) ** 2 + (y - ND) ** 2) / 1.5)]; }, (j, i) => [near + (far + d - near) * (j / ny) - feed, mix(EDGE + d, -27, i / nx)], { ...o, seed, flip });
    M.draw({ needle: needleAt(c), swing: sideAt(c, side), lift: 5.2 * (1 - seg(t, .35, .9)), cloth: (give) => { layer(-.9 + T / 2, .45, 5, false, 0); layer(-T / 2, 0, 21, true, give); }, stitches: [...Array(done + (fresh ? 0 : 12))].map((_, i) => { const k = fresh ? i : i - 12; return leg(hole(k), hole(k + 1)); }), last: hole(done) }); return S.out; };
  // on the table: the same seam, drawn out from both ends
  const MM = 104, A = new Studio({ mm: MM, sh: .1, ky: .78, kz: 1, cx: 0, cy: 1, at: [0, 0, 0], reach: 100, soft: 34 }), X = 35, Y0 = -26, Y1 = 9, ta = .8, look = { ...cotton(1280 / MM), t: ta }, n = 110, Q = 36, P = 2 * (X - 1) / Q;
  const table = (t) => { const e = seg(t, 5.6, 6.5) * (1 - seg(t, 7.2, 8.1)); A.begin(); const g = A.ctx; g.clearRect(0, 0, 1280, 960); g.strokeStyle = INK; g.lineWidth = 1.5; for (const x of [-X, X]) { g.beginPath(); g.moveTo(...A.at(x, Y0 - 7, 0)); g.lineTo(...A.at(x, Y1 + 7, 0)); g.stroke(); }
    // held at the ends of the seam: it is longest there, and the cloth grows narrower and tightens in soft folds
    const map = (u, v, h) => { const a = Math.abs(u) / X, m = Math.exp(-((v / 24) ** 2)), side = ss(.5, 1, a) * m, fold = e * .5 * Math.cos(v / (2.4 + 2 * a) + .5) * Math.exp(-(((v + 5) / 15) ** 2)) * ss(.05, .4, a) * (1 - .7 * ss(.8, 1, a)) * ss(1, 5, Math.abs(v)); return [u * (1 + e * .3 * (.45 + .55 * m)), v * (1 - e * .17 * (1 - a * a * .8)), h + e * 2.6 * side + Math.max(-.1, fold)]; };
    for (const [k, h] of [[0, ta / 2], [1, ta * 1.5 + .05]]) A.cloth(n, 80, (i, j) => map(mix(-X, X, i / n) + (k ? 0 : .5), mix(Y0, Y1, j / 80) + (k ? 0 : .6), h), (i, j) => [mix(-X, X, i / n), mix(Y0, Y1, j / 80) + 90 * k], { ...look, seed: 5 + 16 * k, flip: !!k });
    const top = 2 * ta + .05, z = (k) => [-X + 1 + k * P, k % 2 ? 1.5 : -1.5]; for (let k = 0; k < Q; k++) A.thread(leg(z(k), z(k + 1)).pts.map(([x, y, h]) => map(x, y, top + h + .06)), .3);
    A.render(); A.flush(); A.fade(20); return A.out; };
  const all = scenes([[sew], [table, 4.4, 4.9]]); return { dur: 9.4, out: all.out, draw: all.draw };
};
