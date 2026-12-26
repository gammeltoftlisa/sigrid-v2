// S2: sewing by hand, one stitch at a time. The needle comes to where it goes in, goes under and up again, and draws the thread through till the stitch lies flat.
// sts: [{ from, into, out: [x, y, h], t: [a0, a1, a2, a3], lay?, side?, pull?, run? }] from: where the thread comes up already; a0–a1 the needle comes, a1–a2 it goes through, a2–a3 the thread is drawn.
// lay(u): how the stitch lies when it's tight (0 at from, 1 at into); side: the way the loose thread bows; pull: how the needle leaves, [dx, dy, dh]; run(t): 0–1, instead of an even push
// tug: how much further the needle has gone after the last stitch, mm; cut: the thread has been cut that far from where it came up, and its loose part goes with the needle
// far: { tip, a } where the needle waits before the first stitch; F: how much thread is free. Use: const H = hand(S, sts, t, o); cloth with H.lift and H.dent; H.threads(); S.render(); S.flush(); H.needle()
import { seg, mix, cl, ss } from '../engine/engine.js'; import { needle, EYE } from './needle.js';
const sub = (a, b) => a.map((v, i) => v - b[i]), len = (a) => Math.hypot(...a), add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), mx = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
// calm hands: the needle never stops within a stitch and never turns sharply. glide goes from p to q in one soft curve; v0 and v1 are how fast it goes there and which way, in mm for the whole of it.
// steady is how far it has gone through the cloth, 0–1: it slips in slowly (IN) and leaves at an even pace (OUT)
export const IN = .55, OUT = 1.05, glide = (p, q, v0, v1, u) => { u = cl(u); const w = 1 - u; return p.map((a, i) => a * (1 + 2 * u) * w * w + q[i] * u * u * (3 - 2 * u) + v0[i] * u * w * w - v1[i] * u * u * w); }, steady = (u) => { u = cl(u); return IN * u * (1 - u) ** 2 + u * u * (3 - 2 * u) - OUT * u * u * (1 - u); }, swell = (u) => Math.sin(Math.PI * cl(u)) ** 2;
export const flat = (a, b, top = .28) => (u) => { const p = mx(a, b, u); p[2] += top + .5 * Math.sin(Math.PI * u) - (u < .02 || u > .98 ? 1.2 : 0); return p; };
// a thread of a given length between two places, in a soft bow to one side
export const bow = (a, b, L, [nx, ny] = [0, -1], n = 48) => { const d = len(sub(a, b)), dx = (b[0] - a[0]) / (d || 1), dy = (b[1] - a[1]) / (d || 1), w = Math.tanh(d / 6), at = (q) => { const c1 = [mix(a[0], b[0], .1) + nx * q - dx * w * q * .3, mix(a[1], b[1], .1) + ny * q - dy * w * q * .3, a[2]], c2 = [mix(a[0], b[0], .9) + nx * q * .9 + dx * w * q * .4, mix(a[1], b[1], .9) + ny * q * .9 + dy * w * q * .4, b[2]];
    return [...Array(n + 1)].map((_, i) => { const u = i / n, v = 1 - u, k = [v ** 3, 3 * v * v * u, 3 * v * u * u, u ** 3]; return [0, 1, 2].map((c) => a[c] * k[0] + c1[c] * k[1] + c2[c] * k[2] + b[c] * k[3]); }); }, long = (p) => p.reduce((s, e, i) => i ? s + len(sub(e, p[i - 1])) : 0, 0);
  if (L <= d) return at(0); let lo = 0, hi = 250; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; long(at(m)) < L ? lo = m : hi = m; } return at(lo); };
export const hand = (S, sts, t, { LEN = 34, R = .4, w = 1.25, far, F = 58, gap = 2.5, arc = 11, up = .4, tug = [0, 0, 0], cut = 0, bump = .7 } = {}) => {
  const N = sts.length, D = (s) => { const v = sub(s.out, s.into), l = len(v); return { l, d: v.map((q) => q / l), a: Math.atan2(v[1], v[0]), z: v[2] / l }; };
  const start = (s) => { const { d, a, z } = D(s); return { tip: add(add(s.into, d, -gap), [0, 0, up]), a, z }; }, thru = (s) => D(s).l + gap + LEN + 2;
  const end = (s) => { const { d, a } = D(s), p = s.pull || [-42, 26, 20]; return { tip: add(add(add(s.into, d, thru(s) - gap), [0, 0, up]), p), a: a + turnTo(a, Math.atan2(p[1], p[0])) * (s.turn ?? .6), z: 0 }; };
  const turnTo = (a, b) => { let q = b - a; while (q > Math.PI) q -= 2 * Math.PI; while (q < -Math.PI) q += 2 * Math.PI; return q; }, between = (p, q, u, h = 0) => ({ tip: add(mx(p.tip, q.tip, u), [0, 0, h]), a: p.a + turnTo(p.a, q.a) * u, z: mix(p.z || 0, q.z || 0, u) });
  // how fast the needle goes, mm a second: into the cloth, out of it, and round the bend between two stitches
  const vin = (s, k = IN) => D(s).d.map((v) => s.run ? 0 : v * k * thru(s) / (s.t[2] - s.t[1])), ten = (v, k) => v.map((q) => q * k), bendV = (k) => { const s = sts[k], n = sts[k + 1]; if (!n || n.t[0] - s.t[3] > .05) return [0, 0, 0]; const { d } = D(s), a = add(add(s.into, d, thru(s) - gap), [0, 0, up]); return ten(sub(start(n).tip, a), .8 / (n.t[1] - s.t[2])); };
  let b = sts.findIndex((s) => t < s.t[3]); const over = b < 0; if (over) b = N - 1; const s = sts[b], [a0, a1, a2, a3] = s.t, dd = D(s); let pose, on = false, run = 0, pull = 0;
  if (t < a1) { const u = seg(t, a0, a1), q = b ? end(sts[b - 1]) : far; pose = between(q, start(s), u); const v = (t - a0) / (a1 - a0); pose.tip = glide(q.tip, start(s).tip, ten(b ? bendV(b - 1) : far.v || [0, 0, 0], a1 - a0), ten(vin(s), a1 - a0), v); pose.tip[2] += arc * swell(v); if (s.via) pose.tip = add(pose.tip, s.via, swell(v)); }
  else { on = true; run = (s.run ? s.run(t) : steady((t - a1) / (a2 - a1))) * thru(s); pull = seg(t, a2, a3); const st = start(s), e = end(s), base = add(st.tip, dd.d, run), tip = t < a2 ? base : glide(add(st.tip, dd.d, thru(s)), e.tip, ten(vin(s, OUT), a3 - a2), ten(bendV(b), a3 - a2), (t - a2) / (a3 - a2)); pose = { tip, a: st.a + turnTo(st.a, e.a) * pull, z: st.z * (1 - pull) }; }
  // the thread is as long when a stitch begins as it was when the last one was drawn
  const eyeOf = (q) => { const c = Math.sqrt(1 - (q.z || 0) ** 2); return add(q.tip, [Math.cos(q.a) * c, Math.sin(q.a) * c, q.z || 0], EYE - LEN); }; if (b) F = len(sub(eyeOf(end(sts[b - 1])), s.from));
  pose.tip = add(pose.tip, tug); const c = Math.sqrt(1 - pose.z ** 2), dir = [Math.cos(pose.a) * c, Math.sin(pose.a) * c, pose.z], eye = add(pose.tip, dir, -LEN), hole = add(pose.tip, dir, EYE - LEN), si = on ? -(gap - run) : 0, so = si - dd.l, inn = on && si > LEN - EYE, through = on && so > LEN; // how far the point has gone past the way in and the way out
  const lay = (q) => q.lay || flat(q.from, q.into), tight = (q) => [...Array(49)].map((_, i) => lay(q)(i / 48)), long = (p) => p.reduce((r, e, i) => i ? r + len(sub(e, p[i - 1])) : 0, 0);
  return { pose, eye, hole, dir, b, on, run, pull, s, through, done: over ? N : b,
    // the cloth rises over the needle that lies under it, and is drawn in a little at every hole
    lift: (x, y, r = 2.4) => { if (!on || run <= gap || pull > .5) return 0; const k = (x - s.into[0]) * dd.d[0] + (y - s.into[1]) * dd.d[1], m = (x - s.into[0]) * dd.d[1] - (y - s.into[1]) * dd.d[0], l = Math.hypot(dd.d[0], dd.d[1]) * dd.l; return Math.exp(-((m / r) ** 2)) * ss(-.6, Math.min(1.6, l * .5), k) * ss(l + .6, Math.max(l - 1.6, l * .5), k) * ss(-1, 3, si - k) * ss(LEN + dd.l + 1, LEN - 2, si) * bump; },
    dents: () => [...sts.slice(0, b).flatMap((q) => [q.from, q.into]), s.from, ...(inn ? [s.into, s.out] : [])],
    threads: () => { for (let k = 0; k < b; k++) S.thread(tight(sts[k]), R); const side = s.side || [0, -1];
      if (!inn) { const d0 = len(sub(hole, s.from)), L = Math.max(d0, F); S.thread(bow(add(s.from, [0, 0, .25]), hole, L, side), R); }
      else { const past = si - (LEN - EYE) + len(sub(pose.tip, add(add(start(s).tip, dd.d, run), [0, 0, 0]))) * .9, T = tight(s), fl = long(T), L = Math.max(fl, mix(F - past, fl, ss(.45, .97, pull))), P = bow(add(s.from, [0, 0, .25]), add(s.into, [0, 0, .25]), L, side), k = 1 - ss(fl * 1.02, fl * 2.2, L); S.thread(P.map((p, i) => mx(p, T[i], k)), R);
        if (so > LEN - EYE) S.thread([...Array(13)].map((_, i) => { const u = i / 12, p = mx(cut ? add(mx(s.out, sub(hole, tug), cut), tug) : s.out, hole, u); p[2] += .25 - .9 * (u === 0 && !cut); return p; }), R); } },
    needle: () => { const show = on && !through ? [[-1, so], [Math.max(si, -1), LEN + 2]] : undefined; needle(S, pose.tip, eye, { show, w }); } }; };
// the little pits at the holes, for the cloth: pits(H.dents())(x, y)
export const pits = (P, r = 1.1, k = .4) => (x, y) => { let h = 0; for (const p of P) { const d = (x - p[0]) ** 2 + (y - p[1]) ** 2; if (d < 9 * r * r) h = Math.min(h, -k * Math.exp(-d / (r * r))); } return h; };
// even rounds: rounds(n, from, [comes, goes through, is drawn])
export const rounds = (n, T0, [a, c, d] = [.95, .8, 1.25]) => [...Array(n)].map((_, i) => { const q = T0 + i * (a + c + d); return [q, q + a, q + a + c, q + a + c + d]; });
