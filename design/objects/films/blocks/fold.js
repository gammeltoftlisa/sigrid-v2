// T2: a cloth folded along lines, seen as a curve from its edge (s = 0) in to where it lies still (s = len). Its length never changes.
// folds: from the edge inwards, each { s: where, r: how round, a: how far it is turned (Math.PI = right over) }. The cloth goes up and over to the right.
export const samples = (len, at, n = 26, wide = 26) => { const o = new Set([0, len]); for (let s = 0; s < len; s += 5) o.add(s); for (const a of at) for (let i = 0; i <= n; i++) o.add(Math.max(0, a - wide * (i / n) ** 1.6)); return [...o].sort((a, b) => a - b); };
export const curve = (S, folds, x1, h1) => { const P = new Array(S.length); let x = x1, h = h1, A = Math.PI; P[S.length - 1] = [x, h];
  const ang = (s) => { let a = Math.PI; for (const f of folds) { const L = Math.PI * f.r, q = Math.min(1, Math.max(0, (f.s - s) / L)); a -= f.a * q; } return a; };
  for (let k = S.length - 1; k > 0; k--) { const d = S[k] - S[k - 1], m = Math.max(1, Math.ceil(d / .35)); for (let i = 0; i < m; i++) { A = ang(S[k] - (i + .5) / m * d); x += Math.cos(A) * d / m; h += Math.sin(A) * d / m; } P[k - 1] = [x, h]; }
  return P; };
// A flat piece bent up along a line: a the angle (0–π), r how round. (d past the line, n off its face) → [x, h]. It bends evenly and is straight again past the bend.
export const bend = (a, r) => (d, n = 0) => { const g = d <= 0 || a < 1e-5 ? 0 : Math.min(a, d / r), rest = d <= 0 || a < 1e-5 ? d : Math.max(0, d - r * a); return [r * Math.sin(g) + rest * Math.cos(g) - n * Math.sin(g), r * (1 - Math.cos(g)) + rest * Math.sin(g) + n * Math.cos(g)]; };
