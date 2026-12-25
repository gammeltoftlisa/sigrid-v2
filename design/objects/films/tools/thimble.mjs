// The thimble from the canvas as a clear picture, standing still and without shadow: node thimble.mjs -> thimble.png (the tile's 160 × 120 units, 12 px each)
import fs from 'fs'; import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('../../../../node_modules/playwright');
const src = fs.readFileSync(new URL('../../canvas/Skiss.dc.html', import.meta.url), 'utf8'), code = src.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
const C = new Function('DCLogic', code + '; return Component;')(class { constructor(p) { this.props = p } setState() {} }), v = new C({}).renderVals();
let svg = src.match(/<svg[^>]*aria-label="Fingerborg"[\s\S]*?<\/svg>/)[0].replace(/<path class="sh[^>]*>/g, '').replace(/<path class="hl"[\s\S]*?<\/path>/g, '').replace(/\{\{(\w+)\}\}/g, (_, k) => v[k]).replace(/style="display[^"]*"/, 'width="1920" height="1440"');
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1920, height: 1440 } });
await p.setContent(`<style>body{margin:0;background:none}path{fill:none;stroke-linejoin:round;stroke-linecap:round}.sw{fill:#1C2026;stroke:#1C2026;stroke-width:1.7}.st{stroke:#1C2026;stroke-width:1.7}.fi{fill:#fff}.h{fill:#1C2026}.ln{stroke:#1C2026;stroke-width:.55}</style>${svg}`);
await p.screenshot({ path: new URL('./thimble.png', import.meta.url).pathname, omitBackground: true }); await b.close();
