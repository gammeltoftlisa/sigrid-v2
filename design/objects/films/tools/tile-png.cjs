// node tile-png.cjs <the canvas runtime, support.js> "aria-label@name[@selectors to leave out]" …   takes whole tools out of their tiles as clear pictures, 12 px a unit, without
// shadow and standing still, for the films to place as boards: writes name.png (the tile's 160 × 120 units)
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(path.join(__dirname, '../../../../node_modules/playwright'));
const page = path.join(__dirname, '../../canvas/Skiss.dc.html');
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = u.endsWith('support.js') ? process.argv[2] : u.endsWith('.dc.html') ? page : 0; r.writeHead(f ? 200 : 404, { 'content-type': u.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(f ? fs.readFileSync(f) : ''); }).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1920, height: 1440 } }); await p.goto(`http://127.0.0.1:${srv.address().port}/project/Skiss.dc.html`); await p.waitForSelector('figure'); await p.waitForTimeout(600);
  for (const a of process.argv.slice(3)) { const [label, name, hide = 'none'] = a.split('@');
    await p.evaluate(([label, hide]) => { document.getElementById('one')?.remove(); const s = document.querySelector(`svg[aria-label="${label}"]`).cloneNode(true); s.id = 'one'; s.querySelectorAll('animate,animateTransform,animateMotion,.shA,.shC').forEach((e) => e.remove()); s.querySelectorAll(hide).forEach((e) => e.remove()); s.querySelectorAll('.a').forEach((e) => { e.style.animation = 'none'; });
      for (const e of [document.documentElement, document.body]) e.style.background = 'transparent'; [...document.body.children].forEach((e) => { e.style.opacity = 0; }); s.style.cssText = 'position:fixed;left:0;top:0;width:1920px;height:1440px;z-index:999;opacity:1;background:none'; document.body.append(s); }, [label, hide]);
    await p.locator('#one').screenshot({ path: path.join(__dirname, name + '.png'), omitBackground: true }); console.log(name); }
  process.exit(); });
