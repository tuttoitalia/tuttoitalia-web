// Utility di lavoro: sovrappone una griglia di coordinate a un'immagine, per
// individuare al pixel le aree di testo da sostituire. Non serve in produzione.
//   node campagne-affiliate/_griglia.mjs <file> [passo]

import sharp from 'sharp'
import { basename, join, dirname } from 'node:path'

const file = process.argv[2]
const passo = Number(process.argv[3] || 50)
if (!file) { console.error('uso: node _griglia.mjs <file> [passo]'); process.exit(1) }

const img = sharp(file)
const { width: w, height: h } = await img.metadata()

let linee = ''
for (let x = 0; x <= w; x += passo) {
  const forte = x % (passo * 2) === 0
  linee += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="${forte ? '#ff0000' : '#ff8888'}" stroke-width="1" opacity="0.7"/>`
  if (forte) linee += `<text x="${x + 2}" y="12" font-family="Arial" font-size="11" fill="#ff0000">${x}</text>`
}
for (let y = 0; y <= h; y += passo) {
  const forte = y % (passo * 2) === 0
  linee += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${forte ? '#0000ff' : '#8888ff'}" stroke-width="1" opacity="0.7"/>`
  if (forte) linee += `<text x="2" y="${y - 2}" font-family="Arial" font-size="11" fill="#0000ff">${y}</text>`
}

const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${linee}</svg>`)
const out = join(dirname(file), '_griglia_' + basename(file).replace(/\.(jpg|jpeg|png)$/i, '.png'))
await img.composite([{ input: overlay, top: 0, left: 0 }]).png().toFile(out)
console.log(out, `${w}x${h}`)
