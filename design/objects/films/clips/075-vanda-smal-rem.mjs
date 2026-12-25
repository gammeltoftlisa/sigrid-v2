// 75. A narrow tube, wrong side out. A safety pin sits in one layer at its end. The end is lifted, the pin's head is turned into the opening and worked through, bit by bit, and the end follows: the tube is drawn through itself, right side out.
// Sources: mellysews.com (one layer), allfreecrafts.com (the head turned into the opening), sewingtrip.com (the cloth is gathered over the pin and smoothed out behind it).
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js';
export default async (kind = 'cotton') => {
  const MM = 116, S = new Studio({ mm: MM, sh: .1, ky: .8, kz: 1, cx: 0, cy: 8, at: [0, 0, 0], reach: 170, soft: 34 }), c = { ...cloths[kind](1280 / MM), wrong: .86 }, T = .95, PI = Math.PI, LEN = 76, W = 15, P = 2 * W, SA = 4.5, PIN = 24, DUR = 10.4, M = 340, V = 84, k = 1280 / MM;
  const img = new Image(); img.src = '/tools/safety.png'; await img.decode();
  const BIN = 1.2 * T, RHO = 2.2, NS = 3, G0 = 2.75, STEP = .98, OUT = G0 + NS * STEP, Q1 = (LEN - PIN) / 2 + 9;
  // across: from the raw edge of one allowance, over the top, round, back under it to the other raw edge
  const vs = [...Array(V + 1)].map((_, j) => mix(-SA, P + SA, j / V));
  const round = (u, b, per) => { const L = (per - 2 * PI * b) / 2, q = PI * b / 2, w = L / 2 + b; if (u > per / 2) { const [y, h] = round(per - u, b, per); return [y, -h]; } if (u < q) { const a = u / b; return [-w + b - b * Math.cos(a), b * Math.sin(a)]; } if (u < q + L) return [-w + b + u - q, b]; const a = (u - q - L) / b; return [w - b + b * Math.sin(a), b * Math.cos(a)]; };
  const state = (t) => { let q = -RHO; for (let i = 0; i < NS; i++) q += (Q1 + RHO) / NS * seg(t, G0 + i * STEP, G0 + (i + .84) * STEP); q += (LEN + RHO - Q1) * seg(t, OUT + .1, OUT + 2.9);
    const n = (t - G0) / STEP, on = n > 0 && n < NS ? Math.sin(PI * (n - Math.floor(n))) ** 2 : 0, pull = Math.sin(PI * seg(t, OUT + .1, OUT + 2.9, (v) => v));
    // the cloth outside is gathered a little over the pin, and near the turn while it is drawn in
    const X = new Array(M + 1), g = []; X[M] = 0; const at0 = q + PIN * .5 + q; for (let i = 0; i <= M; i++) { const s = i / M * LEN; g.push(.3 * on * Math.exp(-(((s - at0) / 15) ** 2)) + .16 * pull * Math.exp(-(((s - q - 9) / 9) ** 2))); } for (let i = M; i > 0; i--) X[i - 1] = X[i] - LEN / M * (1 - g[i]);
    const i0 = cl(q / LEN) * M, a = Math.min(M - 1, i0 | 0), fold = q >= 0 ? mix(X[a], X[a + 1], i0 - a) : X[0]; return { q, X, g, fold, rim: fold + Math.max(0, q), on }; };
  return { dur: DUR, out: S.out, draw(t) { const x = S.ctx, st = state(t), { q, X, g, fold, rim } = st; S.begin(); x.clearRect(0, 0, 1280, 960); S.view.cx = mix(-LEN / 2 - 10, LEN / 2 + 9, seg(t, 4.4, OUT + 2.9));
    // the end is lifted while the pin is turned in
    const up = seg(t, .75, 1.45) * (1 - seg(t, 1.95, 2.7)), tilt = (s) => .95 * up * (1 - ss(3, 44, s)), bx = new Array(M + 1), bh = new Array(M + 1); bx[M] = X[M]; bh[M] = 0; for (let i = M; i > 0; i--) { const d = X[i] - X[i - 1], a = tilt((i - .5) / M * LEN); bx[i - 1] = bx[i] - d * Math.cos(a); bh[i - 1] = bh[i] + d * Math.sin(a); }
    const head = rim - 5 + PIN, inside = t > 1.95 ? 1 : 0, open = 1.5 * up;
    // half the thickness of the tube outside, at a place along the table: what it holds inside makes it rounder
    const outer = (X) => { const strap = q > 0 ? ss(rim + 3, rim - 5, X) : 0, pin = inside * seg(t, 1.95, 2.4) * ss(rim - 6, rim + 3, X) * ss(head + 5, head - 5, X); return .56 * T + 1.75 * T * Math.max(strap, 0) + 1.7 * pin * (1 - .6 * strap); };
    const sect = []; for (let i = 0; i <= M; i++) { const s = i / M * LEN, th = PI * cl((s - q + RHO) / (2 * RHO)), o = (1 - Math.cos(th)) / 2, xo = s > q ? bx[i] : fold, X0 = s >= q + RHO ? bx[i] : s <= q - RHO ? fold + q - s : fold + (s > q ? (bx[i] - fold) : (q - s)) - .9 * Math.sin(th);
      const free = o < 1 ? Math.max(ss(-1, 9, X0), ss(LEN - 14, LEN + 1, q)) : 0, wave = 7 / PI * Math.sqrt(g[i]) * .34 * (1 + Math.sin(2 * PI * s / 6.6 + Math.sin(s * .21))), bo = outer(X0) + wave + open * ss(16, 0, s), b = mix(BIN, bo, o), per = P * mix(mix(.8, 1, free), 1, o), hc = mix(mix(outer(Math.min(X0, 0)), BIN, free), bo, o) + T / 2; sect.push({ x: X0, b, per, hc, sg: mix(-1, 1, o), a: tilt(s), up: s > q ? bh[i] : 0, o, s }); }
    const point = (z, v, lift = 0) => { const e = v < 0 ? -v : v > P ? v - P : 0, sd = v < P / 2 ? 1 : -1; let y, h; if (e) { const w = -((z.per - 2 * PI * z.b) / 4 + z.b); y = w - z.sg * e; h = sd * (.52 * T * ss(0, 1.4, e) * mix(.9, 1, z.o) + lift); } else [y, h] = round(v * z.per / P, z.b, z.per); return [z.x + Math.sin(z.a) * h, y, z.up + z.hc + Math.cos(z.a) * h]; };
    S.cloth(M, V, (i, j) => point(sect[i], vs[j]), (i, j) => [i / M * LEN, vs[j]], { ...c, t: T, seed: 5, flip: true });
    // the seam, as long as it is outside
    const LS = 3.1; for (let s = .5; s < LEN - LS; s += LS) { if (s < q + RHO + .6) continue; const pt = []; for (let e = 0; e <= 6; e++) { const r = (s + LS * (.06 + .88 * e / 6)) / LEN * M; pt.push(point(sect[Math.round(r)], -1, T / 2 + .06 + .3 * Math.sin(PI * e / 6) ** .5)); } S.thread(pt, .27); }
    // the pin is held in the end, under its upper layer
    const z0 = sect[Math.round(5 / LEN * M)], hold = S.at(z0.x, 0, z0.up + z0.hc), swing = seg(t, 1.0, 2.0), ang = t < 2 ? mix(180, .95 * up * 180 / PI, swing) : .95 * up * 180 / PI, u = PIN / 117 * k;
    const safety = () => { x.save(); x.translate(...hold); x.rotate((ang + 14.2) * PI / 180); x.scale(u, u); x.translate(-25.6, -67.7); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, 160, 120); x.restore(); };
    S.render(); if (q < 0 || head > -6) safety(); S.flush(); S.fade(50); } };
};
