// Films an interaction in headless Chrome, so motion can be checked without a person watching.
// node scripts/film/film.mjs <story iframe url> <outdir> <width> <height> <card index>
// Waits for the cards' photos, presses + on that card, records ~3 s and keeps a frame every 60 ms.
// Then: scripts/film/sheet.sh <outdir> <columns> <crop width> <crop height>  ->  <outdir>/sheet.png, one image to read.
import { spawn } from 'node:child_process'
import { writeFileSync, mkdirSync } from 'node:fs'
const [url, out, w, h, idx = '0'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--hide-scrollbars', '--remote-debugging-port=9334', `--window-size=${w},${h}`, `--user-data-dir=${process.env.TMPDIR || '/tmp'}/sigrid-film-profile`, 'about:blank'])
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
await sleep(1500)
const targets = await (await fetch('http://127.0.0.1:9334/json')).json()
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0; const pending = {}
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (pending[d.id]) { pending[d.id](d.result); delete pending[d.id] } }
const send = (method, params = {}) => new Promise((r) => { pending[++id] = r; ws.send(JSON.stringify({ id, method, params })) })
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result.value
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: false })
await send('Page.navigate', { url })
for (let i = 0; i < 60; i++) { if (await ev(`document.querySelectorAll('[data-fly-source] img').length>0 && [...document.querySelectorAll('[data-fly-source] img')].every(i=>i.complete)`)) break; await sleep(500) }
await ev(`localStorage.clear()`)
await sleep(800)
const shot = async (n) => writeFileSync(`${out}/${String(n).padStart(2, '0')}.png`, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
await shot(0)
const frames = []
ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.method === 'Page.screencastFrame') { frames.push({ t: Date.now(), data: d.params.data }); send('Page.screencastFrameAck', { sessionId: d.params.sessionId }) } })
await send('Page.startScreencast', { format: 'jpeg', quality: 70, everyNthFrame: 1 })
await sleep(200)
const t0 = Date.now()
await ev(`(()=>{const c=document.querySelectorAll('[data-fly-source]')[${idx}].closest('[data-slot=card]');const b=[...c.querySelectorAll('button')].pop();b.click()})()`)
await sleep(2900)
await send('Page.stopScreencast')
// keep about one frame per 75ms
let last = -1e9, n = 1
for (const f of frames) { if (f.t - last >= 60) { writeFileSync(`${out}/${String(n++).padStart(2, '0')}.png`, Buffer.from(f.data, 'base64')); last = f.t } }
const n2 = n
console.log(frames.length, 'raw', n2 - 1, 'kept')
ws.close(); chrome.kill()
