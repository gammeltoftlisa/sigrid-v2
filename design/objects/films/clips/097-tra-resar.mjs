// 97. A safety pin takes the elastic through the casing: the cloth is pushed over the pin bit by bit and smoothed back behind it. A pin across the other end stops it at the opening.
import { Studio, seg, mix, cl, ss } from '../engine/engine.js'; import { cloths } from '../engine/cloths.js'; import { pin } from '../blocks/pin.js';
// cord: a round cord goes through instead, for clip 100, with nothing to stop its end; quick: how much faster
export default async (kind = 'cotton', { cord = false } = {}) => {
  const MM = 138, S = new Studio({ mm: MM, sh: .12, ky: .78, kz: 1, cx: 0, cy: -14, at: [8, -10, 0], reach: 130, soft: 40 }), c = { ...cloths[kind](1280 / MM), wrong: .88 }, T = c.t * .55, n = 420, DUR = 10, LEN = 92, X0 = -36, HI = 15, PIN = 33, M = 460;
  const img = new Image(); img.src = '/tools/safety.png'; await img.decode(); const k = 1280 / MM, LAM = 11, TWO = Math.PI * 2;
  const G0 = cord ? .8 : .9, STEP = cord ? 1.0 : 1.08, NS = cord ? 4 : 5, END = G0 + STEP * NS, OUT = LEN + PIN + 5;
  const state = (t) => { let sf = -2; for (let i = 0; i < NS; i++) sf += (OUT + 2) / NS * seg(t, G0 + i * STEP, G0 + (i + .78) * STEP); const q = (t - G0) / STEP, on = q > 0 && q < NS ? Math.sin(Math.PI * cl(q - Math.floor(q))) ** 2 : 0, behind = .15 + .17 * seg(t, END - .35, END + .9);
    // how much the cloth is drawn together, along its own length, and where that puts it
    const x = [X0], g = []; for (let i = 0; i <= M; i++) { const s = i / M * LEN, back = ss(0, 14, sf - PIN * .7 - s) , over = ss(sf + 1, sf - 7, s) * ss(sf - PIN - 6, sf - PIN + 8, s); g.push(behind * back + .24 * on * over); x.push(x[i] + LEN / M * (1 - g[i])); }
    const end = x[M]; return { sf, end, pr: sf <= LEN ? x[Math.max(0, Math.round(sf / LEN * M))] + Math.min(0, sf) : end + sf - LEN, X: (s) => x[Math.round(s / LEN * M)], g: (s) => g[Math.round(s / LEN * M)] }; };
  const last = state(DUR), TAIL = last.pr - PIN * .62 - (X0 - 11);
  return { dur: DUR, out: S.out, draw(t) { S.begin(); const x = S.ctx; x.clearRect(0, 0, 1280, 960); const q = state(t); S.view.cx = mix(-14, 12, seg(t, 1.2, 5.8));
    const wave = (s, y) => { const a = LAM / Math.PI * Math.sqrt(q.g(s)) * (.8 + .2 * Math.sin(s * .31 + 1)) * mix(1, .4, ss(4, -75, y)) * (1 - .55 * ss(-4, 1, y) * ss(-2, 5, q.pr - q.X(s)) * ss(PIN + 6, PIN - 5, q.pr - q.X(s))); return a * (1 + Math.sin(TWO * s / LAM + 1.3 * Math.sin(s * .13) + .5 * Math.sin(y * .05 + s * .07))); };
    const tun = (y) => Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs((y - HI / 2) / (HI / 2)), 3))), lift = (s, y) => { const X = q.X(s), d = q.pr - X, on = ss(-3, 4, d) * ss(PIN + 5, PIN - 6, d), e = Math.exp(-Math.pow(Math.abs(y - HI / 2) / 6, 4)); return e * (Math.max(on * 4.4, ss(PIN - 12, PIN + 2, d) * 1.3) + 1.1 * (ss(7, 0, s) + ss(LEN - 7, LEN, s))) + tun(y) * .5; };
    const Y = (j, m, a, b, p) => mix(a, b, (j / m) ** p);
    S.cloth(n, 90, (i, j) => { const s = i / n * LEN, y = Y(j, 90, HI, -92, 1.3); return [q.X(s), y, T / 2 + wave(s, y)]; }, (i, j) => [i / n * LEN, Y(j, 90, HI, -92, 1.3)], { ...c, t: T, seed: 21, flip: false });
    S.cloth(n, 70, (i, j) => { const s = i / n * LEN, y = mix(-2.4, HI + .6, j / 70), r = Math.sqrt(1 - (1 - cl((HI + .7 - y) / 1.6)) ** 2); return [q.X(s), y, T / 2 + wave(s, y) + r * (T * 1.05 + lift(s, y))]; }, (i, j) => [i / n * LEN, mix(-2.4, HI + .6, j / 70)], { ...c, t: T, seed: 5, flip: !cord });
    // the seam that makes the casing
    const N = 28; for (let i = 0; i < N; i++) { const pt = []; for (let u = 0; u <= 6; u++) { const s = LEN * (i + .08 + .84 * u / 6) / N; pt.push([q.X(s), -.6, T * 2.05 + wave(s, 0) + tun(.4) * .5 - .25 + .6 * Math.sin(Math.PI * u / 6) ** .5]); } S.thread(pt, .4); }
    // the elastic, where it can be seen: before the opening and after the other end
    const tip = q.pr - PIN * .62, from = cord ? -200 : Math.min(tip - TAIL, X0 - 11), band = (a, b) => { if (cord) { if (b - a > .4) S.thread([...Array(Math.max(4, Math.round(b - a)))].map((_, i, q) => [mix(a, b, i / (q.length - 1)), HI / 2, T + 2]), 1.7, { grey: 1.9, twist: .16 }); } else if (b - a > .4) S.cloth(Math.max(8, Math.round((b - a) * 3)), 60, (i, j) => { const n1 = Math.max(8, Math.round((b - a) * 3)), v = j / 60, X = mix(a, b, i / n1); return [X, HI / 2 - 4.6 + 9.2 * v, T + 1.1 + .26 * Math.cos(v * TWO * 6)]; }, (i, j) => [mix(a, b, i / Math.max(8, Math.round((b - a) * 3))) - from, j / 60 * 9.2], { ...c, t: 1, seed: 9, flip: false }); };
    band(Math.max(from, -110), Math.min(tip, X0 + 2)); band(q.end - 2, tip); S.render(); S.flush();
    const edge = (s, right) => { x.beginPath(); x.moveTo(right ? 1280 : 0, 0); for (let i = 0; i <= 40; i++) { const y = mix(HI + 8, -8, i / 40), y1 = cl(y, 0, HI), p = S.at(q.X(s), y, y > HI || y < 0 ? 0 : T * 1.55 + wave(s, y) + lift(s, y) + T / 2); x.lineTo(...p); } x.lineTo(right ? 1280 : 0, 960); x.closePath(); x.clip(); };
    const safety = () => { const [a, b] = S.at(q.pr, HI / 2, T + 2.2), z = PIN / 117 * k / 12; x.translate(a, b); x.rotate(14.2 * Math.PI / 180); x.scale(z, z); x.shadowColor = 'rgba(28,32,38,.22)'; x.shadowBlur = 10; x.shadowOffsetX = 4; x.shadowOffsetY = 7; x.drawImage(img, -139 * 12, -39 * 12); };
    if (q.pr - PIN < X0 + 1) { x.save(); edge(0, false); safety(); x.restore(); } if (q.pr > q.end - 1) { x.save(); edge(LEN, true); safety(); x.restore(); }
    if (from > -110 && !cord) { const [a, b] = S.at(from + 6, HI / 2, T + 1.6); x.save(); x.translate(a, b); x.rotate(-Math.PI / 2); pin(x, (X, y, h) => [X * k * .66, -h], k * .66, { at: -15, y: 0, into: 5, up: -5, h: 0 }); x.restore(); } S.fade(50); } };
};
