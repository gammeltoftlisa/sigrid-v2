// node glue-nozzle.cjs   gives the glue tube its open nozzle. First: node tile-png.cjs <runtime> "Fabric glue in a tube@glue@#one > g:last-of-type, #one > path:nth-last-of-type(-n+3)", the tube without its cap.
// The nozzle's mouth is at (14.4, 36.3) in the tile's units and points left, a little up (167 degrees)
const sharp = require(require('path').join(__dirname, '../../../../node_modules/sharp')), f = __dirname + '/glue.png';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1440" viewBox="0 0 160 120"><g transform="translate(27.2 39.2) rotate(12.8)"><path d="M.6 -3.6 L-12.4 -1.25 Q-13.2 0 -12.4 1.25 L.6 3.6 Z" fill="#fff" stroke="#1C2026" stroke-width="1.5" stroke-linejoin="round"/><path d="M-.4 2.4 L-11 .75 L-.4 1.7 Z M-.4 1.2 L-7 .5 L-.4 .8 Z" fill="#1C2026"/></g></svg>`;
sharp(f).composite([{ input: Buffer.from(svg) }]).png().toBuffer().then((b) => require('fs').writeFileSync(f, b));
