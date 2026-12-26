// rates: how fast the clip runs, ten values a second of clip time (1 = as written). paced(dur, rates) → { dur, at(film time) → clip time }
export const paced = (dur, rates) => { if (!rates) return { dur, at: (t) => t };
  const n = Math.round(dur * 120), h = dur / n, r = (t) => { const x = Math.min(rates.length - 1.001, t * 10), i = Math.floor(x); return rates[i] + (rates[i + 1] - rates[i]) * (x - i); }, q = [0];
  for (let i = 0; i < n; i++) q.push(q[i] + h / r((i + .5) * h));
  return { dur: q[n], at: (t) => { if (t >= q[n]) return dur; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; q[m] <= t ? a = m : b = m; } return (a + (t - q[a]) / (q[b] - q[a])) * h; } }; };
