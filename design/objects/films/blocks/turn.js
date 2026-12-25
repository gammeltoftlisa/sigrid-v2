// T1: a whole cloth, with everything on it, turned over like a page. n is the way it goes, f where the axis is along n, r how round the roll is.
// Heights are kept from the cloth's own surface, so what lies on top ends up underneath
export const over = ([x, y, h], [a, b], f, r) => { const d = f - (x * a + y * b); if (d <= 0) return [x, y, h]; const L = Math.PI * r, th = Math.min(Math.PI, d / r), rest = Math.max(0, d - L), m = f - (r - h) * Math.sin(th) + rest, k = m - (x * a + y * b); return [x + a * k, y + b * k, r - (r - h) * Math.cos(th)]; };
