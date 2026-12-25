// 58. Two folded edges face each other over an opening. The needle runs inside one fold, straight across, inside the other. The thread is drawn, the edges meet and the stitches are gone.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { hand, rounds } from '../blocks/hand.js';
export default async (kind = 'cotton') => {
  const MM = 98, S = new Studio({ mm: MM, sh: .1, ky: .82, kz: 1, cx: 0, cy: 2, at: [0, 0, 0], reach: 110, soft: 26 }), c = cloths[kind](1280 / MM), T = 1, P = 6, G = 3.4, X0 = 9, K = 5, TM = rounds(K, .7, [.42, .36, .5]), H1 = 6.6, H2 = 8;
  const R = T * .85, gap = (x, t) => { const k = 1 - ss(H1, H2, t + (x - 0) / 90); return .06 + G * Math.pow(cl(1 - ((x - 3) / 31) ** 2), .75) * k; };
  const p = (x, s, t) => [x, s * (gap(x, t) + .25), R + T / 2];
  // rung k goes straight across at x = X0 - k P, from one side to the other
  const st = (k, t) => { const x = X0 - k * P, s = k % 2 ? -1 : 1, from = p(x, s, t), into = p(x - .01, -s, t), out = p(x - P, -s, t); return { from, into, out, side: [.25, -1], lay: (u) => { const d = 1 - ss(0, 1, gap(x, t) / 1.1); return [x, mix(from[1], into[1], u), R + T / 2 + .35 * Math.sin(Math.PI * u) - 1.6 * d]; }, pull: [-42, 20, 18] }; };
  return { dur: 9.4, out: S.out, draw(t) { S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const sts = TM.map((q, k) => ({ ...st(k, t), t: q })), tug = seg(t, H1 - .1, H2), H = hand(S, sts, t, { far: { tip: [66, -60, 26], a: Math.PI - .5 }, F: 50, LEN: 32, up: .5, tug: [-20 * tug, 6 * tug, 3 * tug] });
    // each side is one cloth folded over: over the top, round the edge and in underneath
    for (const s of [1, -1]) S.cloth(180, 70, (i, j) => { const x = mix(-72, 72, i / 180), e = gap(x, t) + R, L = 60, W = Math.PI * R; let y, h; if (j <= 34) { y = e + (L - e) * (1 - j / 34) ** 1.7; h = 2 * R + T / 2; } else if (j <= 52) { const a = (j - 34) / 18 * Math.PI; y = e - R * Math.sin(a); h = R + T / 2 + R * Math.cos(a); } else { y = e + 16 * (j - 52) / 18; h = T / 2; } return [x, s * y, h + (j <= 40 ? H.lift(x, s * y, 2.6) * .7 : 0)]; }, (i, j) => [mix(-72, 72, i / 180), j * 1.7 + (s > 0 ? 0 : 200)], { ...c, t: T, seed: s > 0 ? 21 : 9, flip: s > 0 });
    for (let k = -3; k < 0; k++) { const l = st(k, t).lay; S.thread([...Array(17)].map((_, i) => l(i / 16)), .4); }
    H.threads(); S.render(); S.flush(); H.needle(); S.fade(40); } };
};
