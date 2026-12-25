// V4: the tailor's chalk of the tile "Skräddarkrita", its lower edge on the line, and the line it leaves: matt, a little uneven, never drawn before the chalk has been there.
import { W } from '../engine/engine.js'; import { rng } from '../engine/engine.js';
// chalk(S) gives a function: ([x, y, h over the cloth], thickness of the cloth, turn, size)
export const chalk = async (S) => { const im = new Image(); im.src = '/tools/chalk.png'; await im.decode();
  // the corner that draws, in the tile's 160 × 120 units, turned down to the left
  return ([X, Y, h], t = 1.6, turn = 0, size = 40) => { const x = S.ctx, [a, b] = S.at(X, Y, h + t), k = size / 86 * W / S.view.mm; if (a < -400 || a > 1680 || b > 1500 || b < -300) return; x.save(); x.translate(a, b); x.rotate((-28 - turn) * Math.PI / 180); x.scale(k, k); x.translate(-20, -90); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 160, 120); x.restore(); }; };
// a chalk line along points, drawn to the part u of its length, in millimetres on the cloth
export const stroke = (g, pts, u, seed = 1, w = 1.35) => { if (u <= .002) return; const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const T = L[L.length - 1], R = rng(seed * 97), n = Math.ceil(T / .28), on = u * T; let k = 0;
  g.save(); g.fillStyle = '#1C2026'; for (let i = 0; i <= n; i++) { const s = i / n * T, r = R(), q = R(), z = R(); if (s > on) break; while (k < L.length - 2 && L[k + 1] < s) k++; const f = (s - L[k]) / (L[k + 1] - L[k] || 1), a = pts[k], b = pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, o = (q - .5) * w * .28;
    g.globalAlpha = .26 + .2 * z; g.beginPath(); g.arc(a[0] + dx * f - dy / l * o, a[1] + dy * f + dx / l * o, w * (.36 + .16 * r), 0, 7); g.fill(); } g.restore(); };
