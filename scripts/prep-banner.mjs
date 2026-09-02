// Converte i creativi banner in WebP per formato -> media-staging/banner/
// e genera lib/banner-placeholder.ts con gli URL su media.tuttoitalia.ch/banner/.
import fs from 'fs'
import path from 'path'
const sharp = (await import('sharp')).default

const SRC = 'C:/Users/User/Desktop/Banner per tuttoitalia'
const STAGE = 'media-staging/banner'
fs.mkdirSync(STAGE, { recursive: true })

const POOL = {
  leaderboard: [
    ['Brignano-Banner-TOP-1000x220.jpg', 1200],
    ['Brignano BannerLEADERBOARD 1400x160.jpg', 1400],
    ['261014_Jack-Savoretti_TuttoItalia_1400x160px.jpg', 1400],
    ['GNP_Afterhours_TuttoItalia_1400x160.jpg', 1400],
    ['GNP_Afterhours_TuttoItalia_1000x220.jpg', 1200],
  ],
  square: [
    ['261014_Jack-Savoretti_TuttoItalia_1000x1000px.jpg', 1000],
    ['EnnioMorricone2027_Banner_674x674.jpg', 800],
    ['GNP_Afterhours_TuttoItalia_1000x1000.jpg', 1000],
    ['EnnioMorricone2027_KeyVisual_Quad_tour.jpg', 1000],
    ['GVG2026_Instagramm_small.jpg', 1000],
    ['Gadget_ErosRamazotti_SoMe_Feed_Zurich_2027_small.jpg', 1000],
    ['Gadget_LauraPausini_SoMe_Feed_2026_Tour.jpg', 1000],
  ],
  background: [
    ['IL VOLO SLIDE 3840x2160.jpg', 1920],
    ['Verdi_3840_2160_SLIDE.jpg', 1920],
    ['GNP_Afterhours_TuttoItalia_1920x1080.jpg', 1920],
    ['EnnioMorricone2027_eBoard_HD.jpg', 1920],
    ['GVG2026_eBoard_HD_tour.jpg', 1920],
  ],
  vertical: [
    ['261014_Jack-Savoretti_TuttoItalia_230x740px.jpg', 500],
    ['261014_Jack-Savoretti_TuttoItalia_450x800px.jpg', 500],
    ['GNP_Afterhours_TuttoItalia_230x740.jpg', 500],
    ['EnnioMorricone2027_Banner_1080x1920.jpg', 600],
    ['Gadget_ErosRamazotti_SoMe_Story_Zurich_2027.jpg', 600],
    ['Gadget_LauraPausini_SoMe_Story_2026_Tour.jpg', 600],
    ['Eros-Ramazott-flyer-Lausanne-2027-Zurigo.jpg', 600],
  ],
}

const out = {}
for (const [variant, files] of Object.entries(POOL)) {
  out[variant] = []
  for (const [file, w] of files) {
    const src = path.join(SRC, file)
    if (!fs.existsSync(src)) { console.log('MANCA', file); continue }
    const name = file.toLowerCase().replace(/\.[a-z]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') + '.webp'
    const buf = await sharp(src).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer()
    fs.writeFileSync(path.join(STAGE, name), buf)
    out[variant].push(`https://media.tuttoitalia.ch/banner/${name}`)
    console.log('OK', variant, name, Math.round(buf.length / 1024) + 'KB')
  }
}

const ts = `// Generato da scripts/prep-banner.mjs: creativi segnaposto per gli spazi banner.
// Da sostituire con le campagne reali servite dal gestionale (my.tuttoitalia.ch).
export const BANNER_SEGNAPOSTO: Record<string, string[]> = ${JSON.stringify(out, null, 2)}
`
fs.writeFileSync('lib/banner-placeholder.ts', ts)
console.log('\nScritto lib/banner-placeholder.ts')
