// node pace.mjs clip …   measures the movement in public/films/<clip>.mp4 and writes to pace.json how the clip slows down where it is fast. Render again afterwards.
// Measured in the clip's own time, so it can be run again on a film that already has its pace.
import fs from 'fs'; import { execFile } from 'child_process'; import { promisify } from 'util'; import { paced } from './pace.js';
const run = promisify(execFile), P = new URL('pace.json', import.meta.url), J = fs.existsSync(P) ? JSON.parse(fs.readFileSync(P)) : {}, CAP = +(process.env.CAP || 4.5), LOW = +(process.env.LOW || .4), q = process.argv.slice(2);
const one = async (c) => { const w = 160, h = 120, { stdout: b } = await run('ffmpeg', ['-loglevel', 'error', '-threads', '1', '-i', new URL(`../../../public/films/${c}.mp4`, import.meta.url).pathname, '-vf', `scale=${w}:${h}`, '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], { maxBuffer: 1e9, encoding: 'buffer' }), n = Math.round(b.length / w / h), old = J[c], dur = old ? old.dur : n / 30, W = paced(dur, old?.rates), S = [];
  for (let i = 1; i < n; i++) { let s = 0; for (let k = 0; k < w * h; k++) s += Math.abs(b[i * w * h + k] - b[(i - 1) * w * h + k]); const a = W.at((i - 1) / 30), z = W.at(i / 30); S.push([(a + z) / 2, s / w / h / Math.max(.05, (z - a) * 30)]); }
  const m = Math.ceil(dur * 10) + 1, want = [...Array(m)].map((_, i) => { const v = Math.max(0, ...S.filter(([t]) => Math.abs(t - i / 10) < .11).map(([, v]) => v)); return Math.max(LOW, Math.min(1, CAP / (v || 1e-9))); });
  const low = want.map((_, i) => Math.min(...want.slice(Math.max(0, i - 4), i + 5))), G = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => [k, Math.exp(-k * k / 8)]);
  const rates = low.map((_, i) => { let a = 0, s = 0; for (const [k, g] of G) { a += g * low[Math.max(0, Math.min(m - 1, i + k))]; s += g; } return +(a / s).toFixed(3); });
  if (Math.min(...rates) > .97) return console.log(c, 'calm already'); J[c] = { dur: +dur.toFixed(4), rates }; console.log(c, dur.toFixed(1), '→', paced(dur, rates).dur.toFixed(1) + ' s', 'slowest', Math.min(...rates)); };
await Promise.all([...Array(6)].map(async () => { while (q.length) await one(q.shift()); }));
fs.writeFileSync(P, '{\n' + Object.keys(J).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(J[k])}`).join(',\n') + '\n}\n');
