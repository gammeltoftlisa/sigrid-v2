// S2: sewing straight down and straight up, as through a button. evs: [{ p: [x, y, h], up, dir, t: [a0, a1, a2, a3], lay }] in order. Down: the needle comes (a0–a1), goes through at p (a1–a2) and the thread
// is drawn till it lies as lay(u) (a2–a3). Up: it comes up at p (a1–a2) and is lifted away (a2–a3). dir: the way it goes; from: where the thread comes up at first; rest: where the needle waits
// after a way up, [tip, dir]. Use: const H = stab(S, evs, t, o); H.threads() before S.render(), H.needle() after S.flush()
import { seg, mix } from '../engine/engine.js'; import { needle, EYE } from './needle.js'; import { bow, flat } from './hand.js';
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), mx = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };
export const stab = (S, evs, t, { from, rest, F = 44, LEN = 34, R = .4, w = 1.25, side = [0, -1], arc = 7 }) => {
  const gap = 3, end = (e) => e.up ? { tip: e.rest?.[0] || rest[0], dir: unit(e.rest?.[1] || rest[1]) } : null; let start = from, pose = { tip: rest[0], dir: unit(rest[1]) }, show = null, live = null, i = 0, sd = side; const done = [];
  for (; i < evs.length; i++) { const e = evs[i], [a0, a1, a2, a3] = e.t, d = unit(e.dir); if (t < a0) break; sd = e.side ? side.map((v, n) => mix(v, e.side[n], seg(t, a0, a1))) : side;
    if (!e.up) { const ready = { tip: add(e.p, d, -gap), dir: d }, lay = e.lay || flat(start, e.p);
      if (t < a1) { const u = seg(t, a0, a1); pose = { tip: add(mx(pose.tip, ready.tip, u), [0, 0, arc * Math.sin(Math.PI * u)]), dir: unit(mx(pose.dir, d, u)) }; break; }
      const s = -gap + seg(t, a1, a2) * (LEN + gap + 4), u = seg(t, a2 - .12, a3); pose = { tip: add(e.p, d, s), dir: d }; show = [[Math.max(-1, s), LEN + 2]]; if (s <= 0) show = null;
      if (s > LEN - EYE) { const T = [...Array(49)].map((_, k) => lay(k / 48)), fl = T.reduce((q, p, k) => k ? q + len(add(p, T[k - 1], -1)) : 0, 0), L = mix(F, fl, Math.min(1, u * 1.04)), P = bow(add(start, [0, 0, .25]), add(e.p, [0, 0, .25]), Math.max(L, fl), e.side || side), k = u > .55 ? seg(u, .55, 1) : 0; live = P.map((p, n) => mx(p, T[n], k)); }
      if (t >= a3) { done.push(lay); live = []; pose = { tip: add(e.p, d, LEN + 6), dir: d }; show = []; start = null; } else break; }
    else { if (t < a1) { show = []; live = []; break; } const s = seg(t, a1, a2) * (LEN + 3), off = end(e), u = seg(t, a2 - .05, a3); start = e.p; pose = { tip: mx(add(e.p, d, s), off.tip, u), dir: unit(mx(d, off.dir, u)) }; show = u > 0 ? null : [[-1, s]];
      if (s < LEN - EYE) live = []; else { const hole = add(pose.tip, pose.dir, EYE - LEN), l = len(add(hole, e.p, -1)); live = bow(add(e.p, [0, 0, .2]), hole, Math.max(l, mix(l * 1.02, F, u)), e.side || side); } if (t < a3) break; live = null; } }
  const hole = add(pose.tip, pose.dir, EYE - LEN), eye = add(pose.tip, pose.dir, -LEN);
  return { pose, hole, start, done, threads: () => { for (const f of done) S.thread([...Array(33)].map((_, k) => f(k / 32)), R); const P = live || (start && bow(add(start, [0, 0, .2]), hole, Math.max(F, len(add(hole, start, -1))), sd)); if (P && P.length) S.thread(P, R); },
    needle: () => { if (!show || show.length) needle(S, pose.tip, eye, { show: show || undefined, w }); } }; };
