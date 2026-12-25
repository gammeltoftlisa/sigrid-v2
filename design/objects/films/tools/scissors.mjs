// The scissors from the canvas, as two halves in the drawing's own units, round the pivot (76, 64). node scissors.mjs -> scissors.json, and the pinking shears -> pinking.json
import fs from 'fs';
const src = fs.readFileSync(new URL('../../canvas/Skiss.dc.html', import.meta.url), 'utf8');
const code = src.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
const C = new Function('DCLogic', code + '; return Component;')(class { constructor(p) { this.props = p } setState() {} });
const v = new C({}).renderVals();
for (const [file, name] of [['scissors', (k) => k], ['pinking', (k) => (k === 'screw' ? k : 'pk' + k[0].toUpperCase() + k.slice(1))]]) { const o = {};
  for (const k of ['sA', 'hA', 'lA', 'wA', 'gA', 'sB', 'hB', 'lB', 'wB', 'gB', 'screw']) o[k] = v[name(k)];
  fs.writeFileSync(new URL(`./${file}.json`, import.meta.url), JSON.stringify(o)); }
