// node check.mjs film.mp4 …   what can be measured of plan part 7: length, size, still at the start and the end, no jumps between two pictures
import { execFileSync } from 'child_process'; import fs from 'fs';
for (const f of process.argv.slice(2)) { const w = 160, h = 120, b = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-vf', `scale=${w}:${h}`, '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], { maxBuffer: 1e9 }), n = b.length / w / h, D = [];
  for (let i = 1; i < n; i++) { let s = 0; for (let k = 0; k < w * h; k++) s += Math.abs(b[i * w * h + k] - b[(i - 1) * w * h + k]); D.push(s / w / h); }
  const jump = D.map((v, i) => [v - Math.max(.35, 2.2 * Math.max(D[i - 1] ?? v, D[i + 1] ?? v)), i]).filter(([v]) => v > 0).map(([, i]) => (i / 30).toFixed(2)), dur = n / 30, kb = fs.statSync(f).size / 1024, still = (a) => Math.max(...a) < .05, ok = (v) => v ? 'ok' : 'NO';
  console.log(f.split('/').pop(), `length ${dur.toFixed(1)}s ${ok(dur >= 5 && dur <= 10)}`, `size ${kb | 0}kB ${ok(kb < 1024)}`, `start still ${ok(still(D.slice(0, 6)))}`, `rests at the end ${ok(still(D.slice(-24)))}`, `jumps ${jump.length ? jump.join(',') : 'none'}`, `largest ${Math.max(...D).toFixed(2)}`); }
