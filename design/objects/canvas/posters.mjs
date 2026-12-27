// The still of each film, shown until it's played: a frame from the middle of the work. The app's is public/films/<id>.webp; the canvas has them all in one file, posters.json, keyed by asset.
// node canvas/posters.mjs <id>[@0.55] …   makes those stills from public/films/<id>.mp4 and <id>-dark.mp4 (id as in lib/films/catalogue.json; @ is how far into the film). Stills whose film left the canvas are dropped.
// For the canvas: then upload posters.json as an asset and put its address in films() in Skiss.dc.html.
import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import sharp from 'sharp';
const run = promisify(execFile), H = new URL('.', import.meta.url).pathname, OUT = H + 'posters.json', canvas = readFileSync(H + 'Skiss.dc.html', 'utf8');
const all = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {}, APP = H + '../../../', films = JSON.parse(readFileSync(APP + 'lib/films/catalogue.json', 'utf8')), jobs = process.argv.slice(2).map((a) => a.split('@'));
const one = async ([name, at = .55]) => { const film = films.find((f) => f.id === name); if (!film) throw new Error('Not in the catalogue: ' + name); const id = film.asset, file = `${APP}public/films/${name}.mp4`; const dark = `${APP}public/films/${name}-dark.mp4`; const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  const still = async (file) => sharp((await run('ffmpeg', ['-loglevel', 'error', '-ss', String(stdout * at), '-i', file, '-frames:v', '1', '-vf', 'scale=560:-1', '-f', 'image2pipe', '-c:v', 'png', '-'], { encoding: 'buffer', maxBuffer: 1e8 })).stdout).webp({ quality: 74 }).toBuffer();
  if (existsSync(dark)) writeFileSync(`${APP}public/films/${name}-dark.webp`, await still(dark)); const webp = await still(file); writeFileSync(`${APP}public/films/${name}.webp`, webp); if (id) all[id] = 'data:image/webp;base64,' + webp.toString('base64'); };
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await one(jobs.shift()); }));
for (const id in all) if (!canvas.includes(id)) delete all[id];
writeFileSync(OUT, JSON.stringify(all)); console.log(Object.keys(all).length, 'stills,', Math.round(JSON.stringify(all).length / 1024), 'kB');
