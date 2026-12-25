// M1: the machine's parts drawn as the tools are: white, with an ink line that is heavier to the lower right, and shaded with tapered strokes. In picture units, 1280 × 960.
import { INK, W, H, mix, cl, ss, rng } from '../engine/engine.js';
export const LINE = 9, FINE = 3, THREAD = 5.4, GREY = '#8E949B';
// curves: a smooth line through points, a part of it by length, the same number of points along it, and one line turning into another
export const curve = (P, n = 16) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } o.push(P[P.length - 1]); return o; };
const lens = (Q) => { const l = [0]; for (let i = 1; i < Q.length; i++) l.push(l[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); return l; };
export const even = (Q, n = 90, to = 1) => { const l = lens(Q), L = l[l.length - 1] * to, o = []; let j = 0; for (let i = 0; i <= n; i++) { const s = L * i / n; while (j < Q.length - 2 && l[j + 1] < s) j++; const k = (s - l[j]) / (l[j + 1] - l[j] || 1); o.push([mix(Q[j][0], Q[j + 1][0], cl(k)), mix(Q[j][1], Q[j + 1][1], cl(k))]); } return o; };
export const upTo = (Q, k) => even(Q, Math.max(2, Math.round(160 * k)), k);
export const into = (A, B, k, n = 90) => { const a = even(A, n), b = even(B, n); return a.map((p, i) => [mix(p[0], b[i][0], k), mix(p[1], b[i][1], k)]); };
export const ell = (cx, cy, rx, ry, a0 = 0, a1 = 360, n = 40) => [...Array(n + 1)].map((_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
export const poly = (P, close = true) => { const p = new Path2D(); P.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (close) p.closePath(); return p; };
export const box = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export class Ink {
  constructor() { this.out = Object.assign(document.createElement('canvas'), { width: W, height: H }); this.x = this.out.getContext('2d', { willReadFrequently: true }); }
  begin() { const x = this.x; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = x.fillStyle = INK; return x; }
  at(dx, dy, part, sc = 1) { const x = this.x; x.save(); x.translate(dx, dy); x.scale(sc, sc); part(); x.restore(); }
  within(p, part, rule = 'nonzero') { this.x.save(); this.x.clip(p, rule); part(); this.x.restore(); }
  shape(p, { w = LINE, fill = '#fff', drop = 1, rule = 'nonzero' } = {}) { const x = this.x; x.save(); x.lineWidth = w; x.strokeStyle = INK; x.fillStyle = INK; if (drop) { x.save(); x.translate(3.2 * drop, 4 * drop); x.fill(p, rule); x.stroke(p); x.restore(); } x.stroke(p); x.fillStyle = fill; x.fill(p, rule); x.restore(); }
  line(P, w = FINE, col = INK) { const x = this.x; x.save(); x.lineWidth = w; x.strokeStyle = col; x.stroke(P instanceof Path2D ? P : poly(P, false)); x.restore(); }
  fill(p, col = INK, a = 1) { const x = this.x; x.save(); x.globalAlpha = a; x.fillStyle = col; x.fill(p); x.restore(); }
  // a stroke that swells in the middle, along any line of points
  swell(P, w) { const n = P.length - 1, A = [], B = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = w * Math.sin(Math.PI * i / n) / 2 + .35, nx = -(b[1] - a[1]) / l * k, ny = (b[0] - a[0]) / l * k; A.push([p[0] + nx, p[1] + ny]); B.unshift([p[0] - nx, p[1] - ny]); }); this.fill(poly([...A, ...B])); }
  dash(x0, y0, x1, y1, w) { this.swell([...Array(9)].map((_, i) => [mix(x0, x1, i / 8), mix(y0, y1, i / 8)]), w); }
  // thread: always the same; soft shadow only where it lies on something
  thread(P, { col = INK, w = THREAD, shade = 0 } = {}) { const x = this.x, p = poly(P, false); if (shade) { x.save(); x.filter = 'blur(5px)'; x.globalAlpha = .3 * shade; x.translate(5, 8); this.line(p, w); x.restore(); } this.line(p, w, col); }
  shadow(p, a = .2, b = 18, dx = 12, dy = 16) { const x = this.x; x.save(); x.filter = `blur(${b}px)`; x.globalAlpha = a; x.translate(dx, dy); x.fillStyle = INK; x.fill(p); x.restore(); }
  // an upright turned rod: x, half width, from–to, its ends bowed by e
  rod(cx, r, y0, y1, { e = r * .16, w = LINE, shade = 1, top = false, seed = 3 } = {}) { const p = poly([...ell(cx, y0, r, top ? e : 0, 180, 360, 20), ...ell(cx, y1, r, e, 0, 180, 24)]); this.shape(p, { w }); const R = rng(seed);
    this.within(p, () => { for (const [u, k] of [[-.8, .16], [.2, .12], [.42, .2], [.58, .32], [.71, .48], [.82, .7], [.91, .9]]) { const X = cx + u * r, B = e * Math.sqrt(1 - u * u), L = y1 - y0; let a = y0 + 6; const n = L > 260 ? 2 : 1; for (let i = 0; i < n; i++) { const b = i === n - 1 ? y1 + B - 7 : y0 + L * (.4 + .2 * R()); this.dash(X, a, X, b, r * .15 * k * shade + 1); a = b - 14 * R(); } } });
    if (top) this.line(ell(cx, y0, r, e)); return p; }
  // a flat round thing seen from a little above: its upper face and its edge
  disc(cx, cy, r, k, h, { w = LINE, ridges = 0, ang = 0 } = {}) { const e = r * k, p = poly([...ell(cx, cy, r, e, 180, 360), ...ell(cx, cy + h, r, e, 0, 180)]); this.shape(p, { w });
    this.within(p, () => { if (ridges) for (let i = 0; i < ridges; i++) { const a = i / ridges * 2 * Math.PI + ang, s = Math.sin(a); if (s > 0) this.dash(cx + r * Math.cos(a), cy + e * s + 3, cx + r * Math.cos(a), cy + h + e * s - 1, 2 + 5 * cl(Math.cos(a) + .2)); } else for (const [a, q] of [[24, 6], [33, 4.6], [44, 3.4], [58, 2.4], [150, 2]]) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); this.dash(cx + r * c, cy + e * s + 3, cx + r * c, cy + h + e * s - 1, q); } });
    this.line(ell(cx, cy, r, e, 0, 180)); return p; }
  // the picture's edges melt away where something runs out of it
  fade(l = 46, t = l, r = l, b = l) { const x = this.x; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in'; for (const [px, a, c, d, e] of [[l, 0, 0, l, 0], [r, W, 0, W - r, 0], [t, 0, 0, 0, t], [b, 0, H, 0, H - b]]) if (px) { const g = x.createLinearGradient(a, c, d, e); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(0,0,0,${ss(0, 1, i / 8)})`); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.restore(); }
}
