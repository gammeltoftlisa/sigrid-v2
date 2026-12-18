// One screenshot at an exact viewport, which headless Chrome's --window-size can't go below (~500px):
// node scripts/film/shot.mjs <url> <out.png> <width> <height> [clickX clickY]  (click first, e.g. to focus a field)
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const [url, out, w = '375', h = '1400', cx, cy] = process.argv.slice(2)
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--hide-scrollbars', '--remote-debugging-port=9335', `--user-data-dir=${process.env.TMPDIR || '/tmp'}/sigrid-shot-profile`, 'about:blank'])
await new Promise((r) => setTimeout(r, 1500))
const targets = await (await fetch('http://127.0.0.1:9335/json')).json()
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r))
let n = 0
const waiting = new Map()
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data)
  if (m.id && waiting.has(m.id)) waiting.get(m.id)(m.result)
  // Errors in the page, so a blank shot says why
  if (m.method === 'Runtime.exceptionThrown') console.log('page error:', m.params.exceptionDetails.exception?.description?.split('\n').slice(0, 3).join(' | '))
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') console.log('console error:', m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300))
})
const send = (method, params = {}) => new Promise((r) => { const id = ++n; waiting.set(id, r); ws.send(JSON.stringify({ id, method, params })) })
await send('Runtime.enable')
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 600 })
await send('Page.navigate', { url })
await new Promise((r) => setTimeout(r, 7000))
if (cx) {
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: +cx, y: +cy, button: 'left', clickCount: 1 })
  await new Promise((r) => setTimeout(r, 800))
}
const { data } = await send('Page.captureScreenshot', { format: 'png' })
writeFileSync(out, Buffer.from(data, 'base64'))
const { result } = await send('Runtime.evaluate', { expression: 'document.documentElement.scrollWidth' })
console.log('scrollWidth', result.value)
chrome.kill()
process.exit(0)
