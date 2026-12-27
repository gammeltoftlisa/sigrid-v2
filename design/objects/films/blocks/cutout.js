// A rectangle cut out of its fabric, the way every piece of a guide is: it lies in a corner, against two edges the fabric already has, so only the two inner sides are measured, drawn and cut.
// pair: the fabric is folded in half first, right sides together, and the shears go through both layers. Places are the fabric's own millimetres: 0, 0 is the corner, the piece is [0, w] × [0, h], the fabric CW × CH (twice CW when it is folded).
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { drape } from './drape.js'; import { ruler } from './ruler.js'; import { chalk, stroke } from './chalk.js'; import { shears } from './shears.js';
// shears whose last stroke ends exactly in the corner
const fitted = async (S, o) => { const a = await shears(S, { ...o, T0: 0, dur: 1 }), len = o.X1 - o.X0 + 2; return shears(S, { ...o, scale: 1.002 * o.scale * len / (a.n * a.st) }); };
// stay: a single piece is left the way the second cut turned it, standing on its short side, its weave the way it lies there; wrong: how dark its wrong side is.
// view: { mm, end } the picture's width at the start and at the end; lines: 1 when only the long side needs drawing … ; print(g, x0, x1): what is on the right side; T0: when it starts; pace: how quickly
export const cutout = async ({ kind = 'cotton', w, h, CW, CH, pair, print, mm, mm2, mm3 = mm2, scale = 1.5, strokes = .5, back = .16, pace = 1, seed = 5, flip = !pair, open = true, stay, tone, wrong, start = .8 }) => {
  const S = new Studio({ mm, sh: 0, ky: .8, kz: 1, cx: 0, cy: 0, at: [0, 0, 0], reach: mm * .72, soft: 40 }), look = cloths[kind](1280 / mm2), T = (kind === 'wadding' ? 7 : look.t) * Math.max(1, Math.sqrt(mm2 / 420)), P = pace, FW = pair ? 2 * CW : CW, LW = Math.max(.95, mm2 / 300), G = Math.sqrt(P);
  const R = ruler(S, { len: Math.max(w, h) + 14, wide: mm2 / 13, every: 10 }), C = await chalk(S), size = mm2 / 9;
  // when: the fold, the ruler and the first line, the second line, the first cut, the turn, the second cut, the waste away, the layers apart
  let q = start; const step = (d, gap = 0) => { const a = q + gap; q = a + d; return [a, q]; };
  const FOLD = pair ? step(2.5 * P) : [0, .01], L1 = step(1.25 * P, 1 * P), L2 = step(1.05 * P, .85 * P), cut = { back: back * P, scale, far: mm * .75, shut: 0 }, cx = w / 2;
  const T1 = q + .95 * P, a = await fitted(S, { ...cut, X0: -cx, X1: w - cx, T0: T1, enter: T1 - 1 * P, strokes: Array(20).fill(strokes * P), dur: 60 }), TURN = [a.END + .7 * G, a.END + .7 * G + 1.15 * P], T2 = TURN[1] + .35, b = await fitted(S, { ...cut, X0: -h / 2, X1: h / 2, T0: T2, enter: T2 - .75 * P, strokes: Array(20).fill(strokes * P), dur: 60 }), OFF = [b.END + .25 * G, b.END + 1.1 * G], BACK = [b.END + .95, b.END + .95 + 1.1 * G], cloth2 = stay ? { uv: (x, y) => [y, w - x], box: [0, w - FW, CH, w] } : { uv: (x, y) => [x, y], box: [0, 0, FW, CH] }, APART = [BACK[1] - .1, BACK[1] + 1.9];
  const dur = (pair && open ? APART[1] : BACK[1]) + 1.2;
  // what is drawn: the print on the right side, the chalk on the wrong side of the layer that lies on top
  const X = (x) => pair ? FW - x : x; let was = ''; const paint = (hole, s) => (g, side) => { g.save(); if (stay) g.transform(0, -1, 1, 0, 0, w); if (side > 0 && print) print(g, FW, CH); if (side < 0 || !pair && !flip) { stroke(g, [[X(0), h], [X(w), h]], s[0], 1, LW); stroke(g, [[X(w), 0], [X(w), h]], s[1], 2, LW); } if (hole) { g.clearRect(0, 0, w, h); if (pair) g.clearRect(FW - w, 0, w + 1, h); g.clearRect(-1, -1, w + 1, h + 1); } g.restore(); };
  const k = Math.min(8, 2800 / FW), { uv, box } = cloth2, rest = S.print(box, k, paint(true, [0, 0]), 'two'), piece = S.print(box, k, paint(false, [0, 0]), 'two');
  const carried = (sh, x, y, Y, hinge, front) => { const L = sh.lift(x - hinge) * ss(-4, 6, x - hinge), f = cl(1 - Math.abs(y - Y) / (12 + 1.9 * L)); return L * f * f * (3 - 2 * f) * (x < front ? 1 - ss(0, 24, front - x) : 1); };
  const draw = (t) => { const s = [seg(t, ...L1), seg(t, ...L2)], key = s.map((v) => v.toFixed(3)).join(); if (key !== was) { rest.paint(paint(true, s)); piece.paint(paint(false, s)); was = key; }
    const u = seg(t, ...FOLD), z1 = seg(t, FOLD[1] - .6, L1[0] - .2), turn = seg(t, ...TURN), un = stay ? 0 : seg(t, ...BACK), first = t < (TURN[0] + TURN[1]) / 2, [an, at, f0] = (first ? a : b).at(t), off = seg(t, ...OFF), ap = pair && open ? seg(t, ...APART) : 0, ang = -Math.PI / 2 * (turn - un), c = Math.cos(ang), n = Math.sin(ang);
    const done1 = first ? cl(f0 + cx, 0, w) : w, done2 = first ? 0 : cl(f0 + h / 2, 0, h), end = seg(t, BACK[0], BACK[1]);
    S.view.mm = mix(mix(mm, mm2, z1), mm3, end) * (1 + (pair ? .16 : 0) * Math.sin(Math.PI * turn) * (1 - end)); S.view.cy = mm2 * .07 * (seg(t, L2[1], T1) - seg(t, ...TURN));
    // the middle of the piece stays where it is while the fabric is turned; both lines are cut at the same place in the room
    const M = [mix(mix(FW / 2, CW / 2, u), mix(CW / 2, w / 2, seg(t, L2[1], T1)), z1), mix(CH / 2, h / 2, z1)], room = (x, y) => { const dx = x - M[0], dy = y - M[1]; return [dx * c - dy * n, dx * n + dy * c]; };
    const lineY = first ? h / 2 : -w / 2, moving = first ? t > T1 - .6 && t < a.END + 1 : t > T2 - .6 && t < b.END + 1;
    const put = (part) => (x, y) => { let p = [x, y, T / 2];
      if (pair) { if (u >= 1) { const d = x - CW, r = .53 * T; if (d > 0) { const L = Math.PI * r, th = Math.min(Math.PI, d / r); p = [CW + r * Math.sin(th) - Math.max(0, d - L), y, T / 2 + r * (1 - Math.cos(th))]; if (part === 2 || d > L) p[0] = 2 * CW - x; } } else if (u > 0) p = drape(p, [-1, 0], -mix(FW + 2, CW, u), CW * .1 * Math.sin(Math.PI * u ** .8) ** .7 + .53 * T, { u, v0: -CH, v1: 0, lead: 9, T }); }
      let [px, py, ph] = p; const lay = ph;
      // the cut opens a little behind the shears, then the waste is taken away
      if (part === 0) { const g1 = LW * .5 * (py >= h - .01 ? ss(0, 30, done1 - px) * ss(CH, h, py) : 0), g2 = LW * .5 * (px >= w - .01 ? ss(0, 30, done2 - py) * ss(CW, w, px) : 0); py += g1; px += g2; }
      if (part === 2 && ap > 0) { const r = drape([px, py, T / 2], [1, 0], mix(-2, w + mm2 * .015, ap), w * .09 * Math.sin(Math.PI * ap ** .8) ** .7 + .56 * T, { u: ap, v0: 0, v1: h, lead: 8, T }); px = r[0]; ph = mix(lay, T * .5, ss(.6, 1, ap)) + r[2] - T / 2; if (ap >= 1) ph = T / 2; }
      const [X0, Y0] = room(px, py); if (moving) ph += carried(first ? a : b, X0, Y0, lineY, at, f0); if (part === 0) return [X0, Y0 - off * mm * .95, ph]; return [X0, Y0, ph]; };
    S.view.cx = ap * (w / 2 + mm2 * .015); S.begin(); S.ctx.clearRect(0, 0, 1280, 960); const o = { ...look, t: T, seed, tone, wrong: wrong ?? look.wrong }, cloth = (part, x0, x1, y0, y1, nx, ny, pr) => { const f = put(part), X = (i) => mix(x0, x1, i / nx), Y = (j) => mix(y0, y1, j / ny); S.cloth(nx, ny, (i, j) => f(X(i), Y(j)), (i, j) => uv(X(i), Y(j)), { ...o, print: pr, flip }); };
    if (off < .999) { // the fabric round the piece, fine where the piece ends
      cloth(0, 0, FW, 0, CH, pair ? 260 : 170, 110, t < T1 - 1 ? piece : rest); }
    if (t >= T1 - 1) { cloth(1, 0, w, 0, h, 130, 90, piece); if (pair) cloth(2, FW - w, FW, 0, h, 130, 90, piece); }
    if (moving) (first ? a : b).put(an, at, lineY);
    S.render(); S.flush();
    // the ruler lies along the line, its zero at the fabric's edge; then it swings round to the other
    const top = pair ? 2.1 * T : T, inn = seg(t, L1[0] - 1.05 * P, L1[0] - .2 * P), sw = seg(t, L1[1] + .05, L2[0] - .15 * P), out = seg(t, L2[1] + .1, L2[1] + .75 * P), lift = 9 * (1 - inn) + 12 * Math.sin(Math.PI * sw) + 14 * out;
    if (inn > 0 && out < 1) { const [rx, ry] = room(mix(0, w, sw), mix(h, 0, sw)); R.put([rx + mm * .6 * out, ry - mm * .7 * (1 - inn) - LW * .5 * (1 - sw)], 90 * sw, top + lift); }
    const ci = seg(t, L1[0] - .75 * P, L1[0]), hop = seg(t, L1[1], L2[0]), co = seg(t, L2[1], L2[1] + .8 * P); if (ci > 0 && co < 1) { const own = [mix(w * s[0], w, hop), t < L2[0] ? mix(h, 0, hop) : h * s[1]], [x, y] = room(...own); C([x + mm * .7 * (1 - ci) + mm * .6 * co + mm * .05 * Math.sin(Math.PI * hop), y + mm * .1 * (1 - ci), mm * .05 * (1 - ci) + mm * .03 * Math.sin(Math.PI * hop) + mm * .06 * co], top, 0, size); }
    S.fade(20); return S.out; };
  return { S, dur, draw, out: S.out, T, marks: { FOLD, L1, L2, T1, E1: a.END, TURN, T2, E2: b.END, OFF, BACK, APART } };
};
