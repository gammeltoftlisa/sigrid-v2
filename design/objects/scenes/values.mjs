// node values.mjs key1,key2 : the canvas's rendered values for those keys, as JSON (so scenes can measure a tool's shape)
import fs from 'fs'
const src = fs.readFileSync(new URL('../canvas/Skiss.dc.html', import.meta.url), 'utf8')
const code = src.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1]
const Comp = new Function('DCLogic', code + '; return Component;')(class { constructor(p) { this.props = p } setState() {} })
const v = new Comp({}).renderVals()
console.log(JSON.stringify(Object.fromEntries(process.argv[2].split(',').map((k) => [k, v[k]]))))
