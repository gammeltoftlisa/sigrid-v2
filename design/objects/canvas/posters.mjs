// The still of each film, shown until it's played: a frame from the middle of the work. All in one file, posters.json, keyed by the film's id on the canvas.
// node canvas/posters.mjs <id>=<film.mp4>[@0.55] …   makes or replaces those stills (@ is how far into the film). Ids no longer on the canvas are dropped.
// Then upload posters.json as an asset and put its address in films() in Skiss.dc.html.
import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import sharp from 'sharp';
const run = promisify(execFile), H = new URL('.', import.meta.url).pathname, OUT = H + 'posters.json', canvas = readFileSync(H + 'Skiss.dc.html', 'utf8');
const all = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {}, jobs = process.argv.slice(2).map((a) => a.match(/^(\w+)=(.+?)(?:@([\d.]+))?$/).slice(1));
const one = async ([id, file, at = .55]) => { const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  const png = (await run('ffmpeg', ['-loglevel', 'error', '-ss', String(stdout * at), '-i', file, '-frames:v', '1', '-vf', 'scale=560:-1', '-f', 'image2pipe', '-c:v', 'png', '-'], { encoding: 'buffer', maxBuffer: 1e8 })).stdout;
  all[id] = 'data:image/webp;base64,' + (await sharp(png).webp({ quality: 74 }).toBuffer()).toString('base64'); };
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await one(jobs.shift()); }));
for (const id in all) if (!canvas.includes(id)) delete all[id];
writeFileSync(OUT, JSON.stringify(all)); console.log(Object.keys(all).length, 'stills,', Math.round(JSON.stringify(all).length / 1024), 'kB');
