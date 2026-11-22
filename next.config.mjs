import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

// Impronta del codice del sito: stessa finche' non cambia il codice (vedi generateBuildId).
function idCodice() {
  const h = crypto.createHash('sha1')
  const giro = d => {
    if (!fs.existsSync(d)) return
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const f = path.join(d, e.name)
      if (e.isDirectory()) giro(f)
      else if (/\.(tsx?|mjs|js|css)$/.test(e.name)) { h.update(f.split(path.sep).join('/')); h.update(fs.readFileSync(f)) }
    }
  }
  for (const d of ['app', 'components', 'lib']) giro(d)
  h.update(fs.readFileSync('package.json'))
  return 'c' + h.digest('hex').slice(0, 11)
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Cartella di build isolabile: se NEXT_DIST_DIR è impostata (es. build di deploy mentre
  // un dev server gira in parallelo) si usa quella, così non si tocca la cache .next del dev.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Sito statico: esporta HTML/CSS/JS caricabili su Hostpoint (nessun server Node richiesto)
  output: 'export',
  // URL SENZA slash finale, identici al vecchio Webflow (/news/slug) per non
  // perdere lo storico SEO. L'.htaccess su Hostpoint serve i file .html.
  trailingSlash: false,
  images: { unoptimized: true },
  // Pubblicazione rapida di un articolo (pubblica-articolo.yml): il controllo dei tipi lo fa gia'
  // la ricostruzione completa a ogni commit, qui si risparmiano 14 secondi.
  typescript: { ignoreBuildErrors: process.env.SALTA_CONTROLLO_TS === '1' },
  // Codice di build STABILE: dipende solo dal CODICE del sito (app, components, lib,
  // package.json), non dai contenuti ne' dal commit. Senza, ogni build metteva un id nuovo
  // in TUTTE le pagine e il deploy doveva ricaricarle tutte; legato al commit (prima
  // prova, 02.10.2026) cambiava a ogni commit, anche di soli contenuti. Cosi' una
  // pubblicazione cambia solo le pagine toccate (scripts/solo-cambiati.mjs carica solo quelle).
  generateBuildId: async () => idCodice(),
  // In export non c'è ottimizzazione immagini server-side: usiamo <img> normali con lazy loading
}
export default nextConfig
