#!/usr/bin/env node
/**
 * Pipeline "gestionale -> nuovo sito".
 * Prende dal gestionale (Supabase, tabella web_articoli) gli articoli marcati
 * "Nuovo sito" (pubblica_nuovo_sito = true) e pubblicati, li converte nel formato
 * del sito statico e li fonde in content/articoli.json (upsert per slug) +
 * content/categorie.json. Dopo, si ricostruisce e si carica come al solito
 * (build + deploy). Idempotente: rilanciarlo riallinea senza doppioni.
 *
 *   node scripts/sync_nuovo_sito.mjs [--dry]
 *
 * Credenziali: legge NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY da
 * env, oppure (default) dal .env.local del gestionale accanto a questo repo
 * (../tuttoitalia-platform/.env.local). Sovrascrivibile con PLATFORM_ENV=<path>.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT = path.join(ROOT, 'content')
const DRY = process.argv.includes('--dry')

function loadCreds() {
  let url = process.env.NEXT_PUBLIC_SUPABASE_URL
  let key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    const p = process.env.PLATFORM_ENV || path.resolve(ROOT, '..', 'tuttoitalia-platform', '.env.local')
    if (fs.existsSync(p)) {
      for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
        const i = line.indexOf('='); if (i < 0) continue
        const k = line.slice(0, i).trim(); const v = line.slice(i + 1).trim().replace(/^"|"$/g, '')
        if (k === 'NEXT_PUBLIC_SUPABASE_URL' && !url) url = v
        if (k === 'SUPABASE_SERVICE_ROLE_KEY' && !key) key = v
      }
    }
  }
  if (!url || !key) { console.error('Mancano NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (env o platform .env.local).'); process.exit(1) }
  return { url: url.replace(/\/$/, ''), key }
}

const slugify = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
function embedUrl(u) {
  if (!u) return null
  const y = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{6,})/)
  if (y) return `https://www.youtube.com/embed/${y[1]}`
  const v = u.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (v) return `https://player.vimeo.com/video/${v[1]}`
  return u
}
// web_articoli (gestionale) -> Articolo (content/articoli.json). Stesso ordine di
// chiavi del file esistente, così le voci invariate restano byte-identiche.
function convert(r) {
  return {
    id: r.id,
    slug: r.slug,
    lang: r.lang,
    title: r.titolo || '',
    subtitle: r.sottotitolo || null,
    body: r.articolo || null,
    date: r.data || null,
    category_slug: r.categoria_slug || null,
    category_name: r.categoria_nome || null,
    author: r.autore || null,
    thumb: r.foto_piccola || null,
    image: r.foto_grande || null,
    video: r.video_link ? embedUrl(r.video_link) : null,
    // La galleria si mostra quando ci sono foto in foto_gallery, come su Webflow:
    // il flag booleano `fotogallery` è solo un toggle e spesso non è impostato, quindi
    // NON deve far sparire le foto (prima gate-ava e 24 gallerie su 28 non uscivano).
    gallery: Array.isArray(r.foto_gallery) ? r.foto_gallery.filter(u => typeof u === 'string' && u) : [],
    featured: !!r.prima_pagina,
    featured_mobile: !!r.prima_pagina_mobile,
    evidenza_pos: Number.isFinite(Number(r.evidenza_pos)) && Number(r.evidenza_pos) > 0 ? Number(r.evidenza_pos) : null,
    cinema_cover: r.foto_cinema || null,
    tags: Array.isArray(r.tags) ? r.tags.map(n => ({ name: n, slug: slugify(n) })) : [],
  }
}

// scrittura nello stesso stile del file esistente: indent 1 spazio, CRLF
const readJson = f => JSON.parse(fs.readFileSync(path.join(CONTENT, f), 'utf8'))
const writeJson = (f, data) => fs.writeFileSync(path.join(CONTENT, f), JSON.stringify(data, null, 1).replace(/\n/g, '\r\n'))

const { url, key } = loadCreds()
const q = `${url}/rest/v1/web_articoli?pubblica_nuovo_sito=eq.true&stato=eq.pubblicato&select=*`
const res = await fetch(q, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
if (!res.ok) { console.error('Supabase', res.status, await res.text()); process.exit(1) }
const righe = await res.json()
console.log(`Articoli marcati "nuovo sito" e pubblicati: ${righe.length}`)
if (righe.length === 0) { console.log('Niente da sincronizzare.'); process.exit(0) }

const articoli = readJson('articoli.json')
const categorie = readJson('categorie.json')
const bySlug = new Map(articoli.map((a, i) => [a.slug, i]))
const catSet = new Set(categorie.map(c => `${c.slug}__${c.lang}`))

let nuovi = 0, aggiornati = 0, catNuove = 0
for (const r of righe) {
  if (!r.slug || !r.lang) { console.log(`   ! saltato (slug/lang mancante): ${r.id}`); continue }
  const a = convert(r)
  if (bySlug.has(a.slug)) { articoli[bySlug.get(a.slug)] = a; aggiornati++ } else { articoli.push(a); bySlug.set(a.slug, articoli.length - 1); nuovi++ }
  const ck = `${a.category_slug}__${a.lang}`
  if (a.category_slug && !catSet.has(ck)) {
    categorie.push({ id: 'gest-' + slugify(a.category_slug) + '-' + a.lang, name: a.category_name || a.category_slug, slug: a.category_slug, lang: a.lang })
    catSet.add(ck); catNuove++
    console.log(`   + categoria nuova: ${a.category_slug} (${a.lang})`)
  }
  console.log(`   - [${a.lang}] ${a.slug} ${bySlug.has(a.slug) ? '' : ''}`)
}
console.log(`Riepilogo: nuovi ${nuovi}, aggiornati ${aggiornati}, categorie nuove ${catNuove}`)

if (DRY) { console.log('DRY: nessuna scrittura.'); process.exit(0) }
writeJson('articoli.json', articoli)
if (catNuove) writeJson('categorie.json', categorie)
console.log('Scritto content/articoli.json' + (catNuove ? ' + content/categorie.json' : '') + '. Ora: build + deploy.')
