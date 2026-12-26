// 131. The skirt hangs on the dress form, and its hem is uneven. The chalk is held at one height over the table while the form is turned once round. The cloth is cut along the line: now the hem is as far from the table everywhere.
import { Studio, INK, W, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { form, body, WAIST } from '../blocks/form.js'; import { chalk, stroke } from '../blocks/chalk.js'; import { snip } from '../blocks/snip.js'; import { scenes } from '../blocks/scenes.js';
export default async (kind = 'cotton') => {
  // the form's own millimetres; the room has it at half its size with 270 at h = 0
  const PI = Math.PI, TAU = 2 * PI, MM = 560, KY = .2, S = new Studio({ mm: MM, sh: 0, ky: KY, kz: .98, cx: 0, cy: -198, at: [0, 0, -190], reach: 330, soft: 40, light: [-.62, -.72, .62] }), F = form(S), c = cloths[kind](1280 / MM), put = await chalk(S), SN = await snip(S, { scale: 1.15 });
  const TABLE = -480, LINE = -335, HEM = (f) => -385 - 28 * Math.sin(f + .7) - 16 * Math.sin(2 * f + 2.2), N = 9, room = ([x, y, h]) => [x / 2, y / 2, (h - 270) / 2], R = 200;
  // the skirt: close at the waist, then falling freely in soft folds
  const skirt = (f, h) => { const d = cl((WAIST - h) / 590), [a, b] = body(f, Math.max(h, 5), 3), l = Math.hypot(a, b), hang = 1 + .62 * ss(0, 1, d) + .1 * ss(.05, .5, d), k = 1 + .085 * ss(.12, .9, d) * Math.cos(N * f + .5 * Math.sin(2 * f)), base = h > -20 ? l : l, C = Math.cos(f), Q = Math.sin(f), e = mix(1, base / Math.hypot(a, b), 1); return [mix(a, C * 190, .55 * ss(.1, .7, d)) * hang * k * e, mix(b, Q * 165, .55 * ss(.1, .7, d)) * hang * k * e]; };
  const turn = ([x, y], q) => [x * Math.cos(q) - y * Math.sin(q), x * Math.sin(q) + y * Math.cos(q)], uvx = (f) => f * R;
  const pr = S.print([0, -520, TAU * R, 220], 2, () => {}, 'both'), AT = -PI / 2 + .02, A0 = 1.45, A1 = 6.0, NX = 260;
  const spin = (t) => TAU * seg(t, A0, A1, (u) => { const s = .1; return u < s ? u * u / (2 * s * (1 - s)) : u > 1 - s ? 1 - (1 - u) ** 2 / (2 * s * (1 - s)) : (u - s / 2) / (1 - s); });
  let drawn = -1; const last = Object.assign(document.createElement('canvas'), { width: 1280, height: 960 });
  const all = (t, clean) => { S.begin(); const g = S.ctx; g.clearRect(0, 0, 1280, 960); const q = spin(t), on = q / TAU, cut = seg(t, 7.0, 8.7, (u) => u), front = mix(-1.25, 1.25, cut);
    if (on !== drawn) { drawn = on; pr.paint((x) => { if (on <= 0) return; const a = (((AT - q) % TAU) + TAU) % TAU, P = (x0, x1, s) => stroke(x, [...Array(60)].map((_, i) => [mix(x0, x1, i / 59), LINE]), 1, s, 5.5), s0 = ((AT % TAU) + TAU) % TAU; const from = a, to = a + on * TAU; P(uvx(from), uvx(Math.min(TAU, to)), 3); if (to > TAU) P(0, uvx(to - TAU), 4); }); }
    // the table under it, only as a line round the foot
    F.draw(q);
    const cutAt = (X) => t >= 7.0 && X / 2 < front * 190, wave = (f, h) => turn(skirt(f, h), q);
    const grid = (h0, h1, ny, fall) => S.cloth(NX, ny, (i, j) => { const f = i / NX * TAU, h = mix(h0(f), h1(f), j / ny), [x, y] = wave(f, h), z = fall ? fall(x, y, f, h) : 0; return room([x * (1 + .0 * z), y, h - z]); }, (i, j) => { const f = i / NX * TAU; return [f * R, mix(h0(f), h1(f), j / ny)]; }, { ...c, t: .9, seed: 5, print: pr });
    if (t < 7.0) grid(() => WAIST, HEM, 90); else { grid(() => WAIST, () => LINE, 80);
      const since = (x) => (t - 7.0) - cl((x / 380 + 1.25 * .5) / 1.25) * 1.7; if (!clean) grid(() => LINE, HEM, 10, (x, y, f, h) => { const s = Math.max(0, since(x) - .06), to = h - TABLE - 6; return Math.min(to, 620 * s * s); }); }
    // the waistband
    S.cloth(120, 4, (i, j) => { const f = i / 120 * TAU, [x, y] = turn(body(f, WAIST, 6), q); return room([x, y, WAIST - 12 + j * 7]); }, (i, j) => [i / 120 * 700, 300 + j * 7], { ...c, t: 1.2, seed: 9 });
    S.render({ table: 0 }); S.flush();
    // the ruler stands on the table, and the chalk is held against it
    const near = turn(skirt(AT - q, LINE), q), away = 260 * (1 - seg(t, .35, 1.25)) + 260 * seg(t, 6.1, 6.9), X = -4 + away, Y = -152;
    if (away < 259) { const P = (x, h) => S.at(x + X, Y, (h - 270) / 2), x0 = 10, x1 = 38, line = (...p) => { g.beginPath(); p.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](...v)); }; g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = g.fillStyle = INK; const top = LINE + 110, box = (a, b, h0, h1) => { line(P(a, h0), P(b, h0), P(b, h1), P(a, h1)); g.closePath(); };
      for (const [a, b, h0, h1] of [[x0, x1, TABLE, top], [x0 - 7, x1 + 7, TABLE - 6, TABLE + 24]]) { g.fillStyle = INK; g.lineWidth = 4.6; g.save(); g.translate(1.6, 2); box(a, b, h0, h1); g.stroke(); g.fill(); g.restore(); g.lineWidth = 4; box(a, b, h0, h1); g.stroke(); g.fillStyle = '#fff'; g.fill(); if (h1 === top) for (let m = 1, h = TABLE + 34; h < top - 4; h += 10, m++) { g.lineWidth = m % 5 ? 1.2 : 2; line(P(x0 + .8, h), P(x0 + (m % 5 ? 6 : 11), h)); g.stroke(); } }
      g.restore(); put([X + 1, Y, (LINE - 270) / 2], 0, 30, 34); }
    if (t > 6.7 && t < 9.4) { const x = front * 190, e = 200 * (1 - seg(t, 6.6, 7.0)) * -1 + 260 * seg(t, 8.7, 9.3); const o = .5 + .5 * Math.cos((t - 7) * TAU / .57); SN.put({ at: [x + e * .9, -Math.sqrt(Math.max(0, 1 - cl(Math.abs(x) / 215) ** 2)) * 150, (LINE - 270) / 2], a: 0, open: cut >= 1 ? .3 : o, d: 0 }); }
    S.fade(34); return S.out; };
  return { dur: 11, ...scenes([[(t) => all(Math.min(t, 9.9))], [(t) => { const o = last.getContext('2d'); o.clearRect(0, 0, 1280, 960); o.drawImage(all(10.5, true), 0, 0); return last; }, 9.55, 10.0]]) };
};
