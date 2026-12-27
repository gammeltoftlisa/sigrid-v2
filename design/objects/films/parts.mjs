// The pictures of what you've made so far (the sewing guide's shelf): each part cut out of its own film's frames, on
// nothing, light and dark, with where it lies in the film so it can fly from the film to the shelf and back without a jump.
//   node parts.mjs            (from this folder; needs the finished films in public/films)
// Writes public/films/<guide>/parts/<film>-<part>(-dark).webp and lib/films/parts.json. Run it again when a film changes.
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const sharp = createRequire(import.meta.url)('sharp')
const root = new URL('../../../', import.meta.url).pathname, W = 1280, H = 960, SIZE = 800

// leaves: what the step's film leaves you with. true, or a place as below = cut from its last frame. Otherwise the film and second where the part is
// seen best; `lies` says where in the last frame it lies too. Every film ends with all the step made in the picture, so
// each part has its place there: `true` all of it, or the pieces whose middle is inside [left, top, right, bottom]. starts: the parts that lie in the first frame, [part, place] when something else lies there too.
const guides = {
  'toiletry-bag': {
    'cut-the-outer-pieces': { leaves: { outer: true } },
    'cut-the-lining': { leaves: { lining: true } },
    'cut-the-wadding': { leaves: { wadding: true } },
    'cut-the-tabs': { leaves: { tabs: true } },
    'cut-the-binding': { leaves: { binding: true } },
    'join-the-outer-pieces': { starts: ['outer'], leaves: { outer: true } },
    'press-the-seam-open': { leaves: { outer: true } },
    'cut-the-side-notches': { leaves: { outer: true } },
    'layer-the-sandwich': { starts: ['lining'], leaves: { bag: true } },
    'quilt-the-layers': { leaves: { bag: true } },
    'trim-the-edges': { leaves: { bag: true } },
    'sew-the-first-side-of-the-zip': { leaves: { bag: true } },
    'sew-the-other-side-of-the-zip': { leaves: { bag: true } },
    'turn-the-tube': { leaves: { bag: true } },
    'fold-the-tabs': { starts: ['tabs'], leaves: { tabs: true } },
    'sew-the-tabs': { leaves: { tabs: true } },
    'attach-the-tabs': { starts: [['bag', [200, 0, W - 200, H]]], leaves: { bag: true } },
    'turn-it-wrong-side-out': { leaves: { bag: true } },
    'press-the-binding': { starts: ['binding'], leaves: { binding: true } },
    'bind-the-short-sides': { starts: ['bag'], leaves: { bag: [0, 0, W, 680], binding: [0, 680, W, H] } },
    'stitch-the-binding-by-hand': { starts: ['bag'], leaves: { bag: true } },
    'box-the-corners': { leaves: { bag: true } },
    'bind-the-corners': { starts: ['bag'], leaves: { bag: true } },
    'stitch-the-corners-by-hand': { leaves: { bag: true } },
    'turn-and-press': { leaves: { bag: true } },
  },
}

const frames = new Map()
const frame = (file, at) => {
  const key = file + at
  if (!frames.has(key)) frames.set(key, execFileSync('ffmpeg', ['-nostdin', '-v', 'error', ...(at === 'end' ? ['-sseof', '-0.1'] : ['-ss', String(at)]), '-i', file, '-frames:v', '1', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], { maxBuffer: 1e8 }))
  return frames.get(key)
}
/** What isn't ground in the dark film, holes filled in and crumbs left out: the parts' own shape, and the box round it. `within`: only the pieces whose middle is there */
function shape(dark, within = [0, 0, W, H]) {
  const lum = (i) => (dark[i * 3] + dark[i * 3 + 1] + dark[i * 3 + 2]) / 3, ground = lum(5 * W + 5), n = W * H
  const cloth = new Uint8Array(n), out = new Uint8Array(n), found = []
  for (let i = 0; i < n; i++) cloth[i] = lum(i) > ground + 25 ? 1 : 0
  const flood = (start, seen, ok) => { const st = [start], all = []; seen[start] = 1; while (st.length) { const p = st.pop(), x = p % W; all.push(p); for (const q of [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (q >= 0 && q < n && !seen[q] && ok(q)) { seen[q] = 1; st.push(q) } } return all }
  const outside = new Uint8Array(n); flood(0, outside, (q) => !cloth[q])
  const middle = (all) => { let x = 0, y = 0; for (const p of all) { x += p % W; y += (p / W) | 0 } x /= all.length; y /= all.length; return x >= within[0] && y >= within[1] && x < within[2] && y < within[3] }
  const seen = new Uint8Array(n)
  for (let i = 0; i < n; i++) if (!outside[i] && !seen[i]) { const all = flood(i, seen, (q) => !outside[q]); if (all.length > 1200 && middle(all)) found.push(all) }
  const box = [W, H, 0, 0]
  for (const all of found) for (const p of all) { out[p] = 255; const x = p % W, y = (p / W) | 0; box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x + 1); box[3] = Math.max(box[3], y + 1) }
  // Separate pieces, left to right
  const pieces = found.map((all) => { let a = W, b = 0; for (const p of all) { const x = p % W; if (x < a) a = x; if (x + 1 > b) b = x + 1 } return [a, b] }).sort((a, b) => a[0] - b[0])
  return { mask: out, pieces, box: [box[0], box[1], box[2] - box[0], box[3] - box[1]] }
}

const parts = {}
for (const [guide, films] of Object.entries(guides)) {
  const dir = `${root}public/films/${guide}`, file = (film, dark) => `${dir}/${film}${dark ? '-dark' : ''}.mp4`
  rmSync(`${dir}/parts`, { recursive: true, force: true }); mkdirSync(`${dir}/parts`, { recursive: true })
  for (const [film, { starts = [], leaves }] of Object.entries(films)) {
    const entry = (parts[`${guide}/${film}`] = { starts: {}, leaves: {} })
    for (const start of starts) { const [part, within] = [start].flat(1); entry.starts[part] = shape(frame(file(film, true), 0), within).box }
    for (const [part, from] of Object.entries(leaves)) {
      const own = from === true || typeof from[0] === 'number', all = [0, 0, W, H], [source, at, { lies } = {}] = own ? [film, 'end'] : from
      const { mask, pieces, box: [left, top, width, height] } = shape(frame(file(source, true), at), from === true ? all : own ? from : undefined)
      // Something long and thin would be a hairline on the shelf: there it shows one of the pieces, or the strip's end
      const thin = width / height > 6, near = pieces.length > 1 ? { left: pieces[0][0], width: pieces[0][1] - pieces[0][0] } : { left: left + width - height * 4, width: height * 4 }
      // A hair inside the edge and softened, so no ground comes along
      const alpha = await sharp(mask, { raw: { width: W, height: H, channels: 1 } }).blur(1.2).linear(2, -255).toColourspace('b-w').raw().toBuffer()
      for (const dark of [false, true]) {
        const cut = await sharp(frame(file(source, dark), at), { raw: { width: W, height: H, channels: 3 } }).joinChannel(alpha, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer()
        await sharp(cut).extract({ left, top, width, height }).resize(SIZE, SIZE, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toFile(`${dir}/parts/${film}-${part}${dark ? '-dark' : ''}.webp`)
        if (thin) await sharp(cut).extract({ top, height, ...near }).resize(240, 240, { fit: 'inside' }).webp({ quality: 82 }).toFile(`${dir}/parts/${film}-${part}-near${dark ? '-dark' : ''}.webp`)
      }
      const lying = own ? [left, top, width, height] : shape(frame(file(film, true), 'end'), lies).box
      entry.leaves[part] = { size: [width, height], ...(thin && { near: true }), box: lying }
    }
  }
}
writeFileSync(`${root}lib/films/parts.json`, `{\n${Object.entries(parts).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`)
