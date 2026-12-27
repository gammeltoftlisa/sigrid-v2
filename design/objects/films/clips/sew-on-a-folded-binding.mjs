// 158. The binding is folded in half and pressed. It is laid along the edge with its raw edges level with the raw edges of the piece, its fold pointing in, pinned, and sewn on through everything.
import { seg, mix, cl } from '../engine/engine.js'; import { LIN, PI, desk, flatPin, stitches } from '../blocks/flow.js'; import { trace, even } from '../blocks/section.js'; import close from './sew-on-a-folded-binding-close.mjs';
export default async (kind = 'cotton') => {
  const T = 1.1, WD = 27, AL = 7, X = 95, DEEP = 122, A = desk(kind, { mm: 258, cx: 0, cy: 56 }), M = await close(kind, { WD, AL }), R = .56 * T, P = even(trace([0, 2.5 * T], 0, [[WD - PI * R / 2, 0], [PI * R, PI], [WD - PI * R / 2, 0]], .15), 90);
  const LAY = [.6, 2.1], PIN = [-72, -24, 24, 72].map((x, i) => [x, 2.6 + (3 - i) * .55]), A0 = 5.0, STOP = A0 + M.STOP, at = (m) => m <= 0 ? 0 : cl(M.sewn(m)), when = (x) => { let a = M.GO, b = M.STOP; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; mix(X, -X, at(m)) > x ? a = m : b = m; } return A0 + a; }, OUT = PIN.map(([x]) => when(x + 24));
  return { dur: STOP + 2.6, out: A.S.out, draw(t) { const u = seg(t, ...LAY), dy = 58 * (1 - u), dh = 9 * Math.sin(PI * u), m = t - A0, w = at(m), dip = (x, y) => Math.exp(-(((y - AL) / 1) ** 2)) * (x > mix(X, -X, w) ? .4 : 0);
    const draw = (S, c) => { for (const l of [0, 1]) S.cloth(80, 60, (i, j) => [mix(-X, X, i / 80), mix(0, DEEP, j / 60), T * (l + .5)], (i, j) => [mix(-X, X, i / 80), mix(0, DEEP, j / 60)], { ...c, t: T, seed: 21 + l });
      S.cloth(90, 100, (i, j) => { const [y, h, s] = P[i], x = mix(-X, X, j / 100); return [x, y + dy, h + dh * (1 + .12 * Math.sin(x * .05)) - (s > WD && w > 0 ? dip(x, y) : 0)]; }, (i, j) => [mix(-X, X, j / 100), P[i][2] + 200], { ...c, t: T, seed: 5, tone: .1 });
      if (w > 0) stitches(S, (s) => [X - s, AL, 4 * T - .1], .6, 2 * X * w - .6, { st: 4.3, r: .42 }); };
    const over = (S, k) => PIN.forEach(([x], i) => flatPin(S, [x, 0, 4 * T + 1], [0, 1], seg(t, PIN[i][1], PIN[i][1] + .6, LIN) * (1 - seg(t, OUT[i] - .45, OUT[i], LIN)), { k, into: 6, up: 12, tip: 20 }));
    const open = seg(m, .1, .6) * (1 - seg(m, M.STOP + .3, M.STOP + .8)); if (open > 0) M.draw(cl(m, 0, M.dur));
    return A.frame({ draw, over, open, spot: [mix(X, -X, w), AL, 4 * T], shows: [[M.out, undefined, 1]] }); } };
};
