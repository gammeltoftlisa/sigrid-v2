// 71. Wrong side up, both hems are pressed and lie folded. They are opened and the creases cross. The corner is folded in aslant, right through the crossing, pressed and cut down. The sides are folded back and meet in a diagonal.
// Sources: sew4home.com (mitered corner hem), blog.colettehq.com (mitered corners). The piece stands on its point, so that the iron and the shears work along the picture.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { ironing, calm } from '../blocks/iron.js'; import { snip } from '../blocks/snip.js'; import { hinge } from '../blocks/turn.js'; import { hands, air } from '../blocks/drape.js';
export default async (kind = 'cotton') => {
  const MM = 158, S = new Studio({ mm: MM, sh: .04, ky: .8, kz: 1, cx: 0, cy: 40, at: [0, 50, 0], reach: 150, soft: 38, light: [-.5, -.24, .98] }), c = cloths[kind](1280 / MM), T = c.t * .62, PI = Math.PI, Q = Math.SQRT1_2, DUR = 11.6;
  const H = 21, F = H / Q, SA = 8, CUT = F - SA, TOP = 175, NR = [-Q, Q], NL = [Q, Q], look = { ...c, t: T, fray: 0, flip: true };
  const I = await ironing(S), go = I.glide({ A: 3.95, B: 5.15, x0: 56, x1: -52, y: F + 7, sc: .92, base: 9, h0: 2 * T + .4, back: false }), SN = await snip(S, { scale: .56, grip: 0 }), YC = F + SA;
  // the scissors seen from above, two snips: where the blades cross is where the cloth parts
  const SC = .56, D0 = (o) => 60 / (1 + 5.6 * o) * SC, O = .58, CUTS = [[6.75, 7.6], [7.95, 8.7]], E = 8.7;
  const snips = (t) => { const a = seg(t, ...CUTS[0]), o1 = seg(t, 7.6, 7.95), b = seg(t, ...CUTS[1]), open = t < 7.6 ? 1 - a : t < 7.95 ? o1 : 1 - b, front = -CUT - 1.5 + (D0(O * (1 - a)) - D0(O)) + (D0(O * (1 - b)) - D0(O)); return { open: open * O, front, at: front - D0(open * O) - 150 * (1 - seg(t, 5.75, 6.7)) - 170 * seg(t, E + .1, E + 1.1) }; };
  const F1 = [8.85, 9.75], F2 = [9.25, 10.15], K = calm(DUR, [[2.9, 6, 1.15]]);
  return { dur: K.dur, out: S.out, draw(q0) { const t = K.at(q0), z = seg(t, 9.3, 10.2); S.view.mm = mix(MM, 118, z); S.view.cy = mix(40, 45, z); S.begin(); S.ctx.clearRect(0, 0, 1280, 960);
    const give = go.give(t), pressed = seg(t, 4, 5), corner = seg(t, 2.2, 3.2), cutting = t > 6.7, off = seg(t, E + .15, E + 1), cut = snips(t);
    // each hem: how far it is turned at a place v along it. Opened, it keeps a soft crease
    const REST = mix(.05, .02, pressed), hem = (o0, o1, [a, b]) => (v) => t < 5 ? mix(1, REST, hands(cl(v), seg(t, o0, o1))) : mix(REST, 1, hands(cl(v), seg(t, a, b))), right = hem(1.15, 2.05, F1), left = hem(.65, 1.55, F2);
    const place = (x, y, h, tip) => { let p = [x, y, h];
      if (corner > 0) { const u = hands(cl(.5 + x / 60), corner, .03), r = mix(T + 4.5 * air(u) + .8 * u, T, u < 1 ? ss(.9, 1, u) * .4 : mix(.4, 1, pressed)); p = hinge(p, [0, 1], F - .85 * T, r, u * PI);
        if (tip) { const d = cl(cut.front - p[0], 0, 60) * (1 - off), w = ss(0, 14, p[1] - YC + 6); p = [p[0], p[1] + .035 * d, p[2] + .07 * d * w]; p = [p[0] + 118 * off, p[1] + 10 * off, p[2] + 9 * Math.sin(PI * Math.min(1, off * 1.2)) * (off < .84)]; } }
      for (const [n, turn, s] of [[NR, right, 1], [NL, left, -1]]) { const v = (s * p[0] + p[1]) * Q, u = turn((v - H) / 105), first = t < 5, more = first ? (s < 0 ? ss(2 * H + 14, 2 * H - 1, v) : 0) : ss(H + 34, H + 7, v); p = hinge(p, n, H, T * (1.02 + more) + 3.2 * air(u) * ss(0, .3, 1 - u), u * PI); }
      return [p[0], p[1], p[2] + give(p[0], p[1])]; };
    // rows across the piece; their points lie close together at the creases
    const N = 250, across = (q, y) => { const e = Math.min(F + 6, y * .75), s = q < .5 ? 1 : -1, k = q < .5 ? q * 2 : 2 - q * 2, o = k < .65 ? e * k / .65 : mix(e, y, (k - .65) / .35); return -s * (y - o); };
    const sheet = (rows, tip) => S.cloth(N, rows.length - 1, (i, j) => place(across(i / N, rows[j]), rows[j], T / 2, tip), (i, j) => [across(i / N, rows[j]), rows[j]], { ...look, seed: 5 });
    const rows = (a, b) => { const o = []; for (let y = a; y < b; y += y < 2 * F + 4 ? .5 : 1.5 + (y - 2 * F) * .05) o.push(y); return [...o, b]; };
    if (!cutting) sheet(rows(.02, TOP)); else { sheet(rows(CUT, TOP)); if (off < 1) sheet(rows(.02, CUT), true); }
    // the zigzag round the raw edges, on both faces
    const W = 2.6; for (const s of [1, -1]) for (const f of [0, 1]) for (let y = 1.6, k = 0; y < 118; y += W * Q, k++) { const tip = y < CUT; if (tip && off >= 1) continue; const L = []; for (let e = 0; e <= 5; e++) { const v = e / 5, a = (y + W * Q * v) / Q, d = mix(.2, 3.6, k % 2 ? 1 - v : v), X = (a - d) * Q, Y = (a + d) * Q; if (cutting && (Y < CUT) !== tip) continue; L.push(place(s * X, Y, f ? T + .12 : -.12, tip)); } if (L.length > 1) S.thread(L, .24); }
    go.put(t); S.render(); S.flush();
    // the lower blade runs under the folded corner, the upper one over it
    if (t > 5.75 && t < E + 1.1) { const x = S.ctx, q = { at: [cut.at, YC, 2 * T], a: 0, open: cut.open }, a = cl(cut.at + 2, -F, F - .1), y1 = off > 0 ? YC : 2 * F, P = [[a, F], [F, F], [Math.max(a, 2 * F - y1), y1], [a, Math.min(y1, 2 * F - Math.abs(a))]]; x.save(); x.beginPath(); x.rect(0, 0, 1280, 960); P.forEach(([a, b], i) => { const p = S.at(a, b, 2 * T); i ? x.lineTo(...p) : x.moveTo(...p); }); x.closePath(); x.clip('evenodd'); SN.put({ ...q, only: 'under' }); x.restore(); SN.put({ ...q, only: 'over' }); }
    S.fade(56); } };
};
