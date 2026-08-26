#!/usr/bin/env node
/**
 * Fase A del rehost media: scarica dal CDN Webflow tutte le immagini distinte
 * referenziate dal sito, le converte in WebP e le mette in locale in media-staging/,
 * costruendo la mappa Webflow-URL -> URL media.tuttoitalia.ch (scripts/media-map.json).
 * Poi la Fase B (ftps-upload-media.py) le carica su Hostpoint.
 *
 * Idempotente e ripartibile: salta ciò che è già in media-staging/ + già in mappa.
 *   node scripts/rehost-download.mjs            # tutte
 *   node scripts/rehost-download.mjs --limit 30 # prova
 */
import fs from 'node:fs'
import path from 'node:path'

let sharp = null
try { sharp = (await import('sharp')).default } catch { console.warn('⚠ sharp assente: carico gli originali senza conversione WebP') }

const LIMIT = (() => { const i = process.argv.indexOf('--limit'); return i > -1 ? parseInt(process.argv[i + 1], 10) : 0 })()
const BASE_URL = 'https://media.tuttoitalia.ch'
const STAGE = 'media-staging/articoli'
const MAPFILE = 'scripts/media-map.json'
fs.mkdirSync(STAGE, { recursive: true })
const map = fs.existsSync(MAPFILE) ? JSON.parse(fs.readFileSync(MAPFILE, 'utf8')) : {}

// nome file di destinazione: preserva il nome Webflow (già unico per hash), ext .webp se converto
function targetName(url, convert) {
  let name = decodeURIComponent((url.split('?')[0].split('/').pop() || 'img'))
  name = name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/-+/g, '-')
  const ext = name.match(/\.([a-z0-9]{2,5})$/i)?.[1] || 'jpg'
  const base = name.replace(/\.[a-z0-9]{2,5}$/i, '').slice(0, 120) || 'img'
  const canConvert = convert && /^(jpe?g|png)$/i.test(ext)
  return `${base}.${canConvert ? 'webp' : ext}`
}

// ── raccogli le URL Webflow distinte dallo snapshot del sito ───────────────────
const text = fs.readFileSync('content/articoli.json', 'utf8')
const RE = /https?:\/\/(?:cdn\.prod\.website-files\.com|uploads-ssl\.webflow\.com|[a-z0-9-]+\.website-files\.com)\/[^\s"'()<>\\]+?\.(?:jpe?g|png|gif|webp|avif|svg)/gi
const urls = [...new Set([...text.matchAll(RE)].map(m => m[0]))]
console.log(`Immagini Webflow distinte in content/articoli.json: ${urls.length}`)
console.log(`Già in mappa: ${Object.keys(map).length}`)

const lista = urls.filter(u => !map[u]).slice(0, LIMIT || undefined)
console.log(`Da scaricare ora: ${lista.length}${LIMIT ? ' (limit)' : ''}\n`)

let ok = 0, err = 0, i = 0
const CONC = 6
async function worker() {
  while (i < lista.length) {
    const url = lista[i++]
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })
      if (!r.ok) throw new Error('HTTP ' + r.status)
      let buf = Buffer.from(await r.arrayBuffer())
      let name = targetName(url, !!sharp)
      if (sharp && /\.(jpe?g|png)$/i.test(url.split('?')[0])) {
        try { buf = await sharp(buf).rotate().resize({ width: 1920, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer() }
        catch { name = targetName(url, false) } // se sharp fallisce, tieni l'originale
      }
      fs.writeFileSync(path.join(STAGE, name), buf)
      map[url] = `${BASE_URL}/articoli/${name}`
      ok++
      if (ok % 50 === 0) { fs.writeFileSync(MAPFILE, JSON.stringify(map, null, 0)); console.log(`  …${ok} scaricate`) }
    } catch (e) { err++; if (err <= 20) console.warn(`  ✗ ${url.slice(-70)} — ${e.message}`) }
  }
}
await Promise.all(Array.from({ length: CONC }, worker))
fs.writeFileSync(MAPFILE, JSON.stringify(map, null, 0))
console.log(`\nScaricate/convertite: ${ok}, errori: ${err}. Mappa: ${Object.keys(map).length} voci in ${MAPFILE}`)
