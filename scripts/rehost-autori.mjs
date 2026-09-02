// Scarica le foto autore da Webflow, le converte in WebP e le carica su
// media.tuttoitalia.ch/autori/, poi riscrive content/autori-profili.json.
import fs from 'fs'
import path from 'path'

const PROFILI = 'content/autori-profili.json'
const STAGE = 'media-staging/autori'
let sharp = null
try { sharp = (await import('sharp')).default } catch { console.warn('sharp assente') }

fs.mkdirSync(STAGE, { recursive: true })
const profili = JSON.parse(fs.readFileSync(PROFILI, 'utf8'))

for (const p of profili) {
  if (!p.picture || /media\.tuttoitalia\.ch/.test(p.picture)) continue
  try {
    const r = await fetch(p.picture)
    if (!r.ok) { console.log('✗', p.slug, r.status); continue }
    let buf = Buffer.from(await r.arrayBuffer())
    let name = `${p.slug}.webp`
    if (sharp) buf = await sharp(buf).rotate().resize({ width: 480, height: 480, fit: 'cover' }).webp({ quality: 85 }).toBuffer()
    else name = `${p.slug}${path.extname(p.picture.split('?')[0]) || '.jpg'}`
    fs.writeFileSync(path.join(STAGE, name), buf)
    p.picture = `https://media.tuttoitalia.ch/autori/${name}`
    console.log('✓', p.slug, '->', p.picture)
  } catch (e) { console.log('✗', p.slug, String(e).slice(0, 60)) }
}
fs.writeFileSync(PROFILI, JSON.stringify(profili, null, 1))
console.log('Fatto. media-staging/autori pronto per l\'upload.')
