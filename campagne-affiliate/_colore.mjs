// Utility di lavoro: legge il colore di alcuni pixel di un'immagine.
//   node campagne-affiliate/_colore.mjs <file> x,y x,y ...
import sharp from 'sharp'

const file = process.argv[2]
const punti = process.argv.slice(3).map(s => s.split(',').map(Number))
const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
for (const [x, y] of punti) {
  const i = (y * info.width + x) * info.channels
  const hex = '#' + [data[i], data[i + 1], data[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('')
  console.log(`${x},${y} -> ${hex}  rgb(${data[i]},${data[i + 1]},${data[i + 2]})`)
}
