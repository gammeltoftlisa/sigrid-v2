// The scissors from the canvas, as two halves in the drawing's own units, round the pivot (76, 64). node scissors.mjs -> scissors.json
import fs from 'fs';
const src = fs.readFileSync(new URL('../../canvas/Skiss.dc.html', import.meta.url), 'utf8');
const code = src.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
const C = new Function('DCLogic', code + '; return Component;')(class { constructor(p) { this.props = p } setState() {} });
const v = new C({}).renderVals(), o = {};
for (const k of ['sA', 'hA', 'lA', 'wA', 'gA', 'sB', 'hB', 'lB', 'wB', 'gB', 'screw']) o[k] = v[k];
fs.writeFileSync(new URL('./scissors.json', import.meta.url), JSON.stringify(o));
