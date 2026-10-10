#!/usr/bin/env node
/**
 * IndexNow: dopo ogni build avvisa Bing (e Yandex, Seznam, Naver…) delle pagine nuove,
 * cosi' le indicizzano in minuti invece che in giorni. Da Bing dipendono anche Copilot e
 * la ricerca di ChatGPT. Google non usa IndexNow (per Google: sitemap + news-sitemap).
 *
 * Gira solo nella GitHub Action (CI=true), mai dalle build locali. Invia: home e indici,
 * gli articoli degli ultimi 3 giorni e le pagine tag di quegli articoli.
 * NON invia le pagine d'archivio delle rubriche (/rubrica/<slug>/pagina/<n>): a ogni notizia nuova
 * della rubrica tutto l'archivio scorre di un posto, quindi sarebbero decine di URL da segnalare a
 * ogni build per un contenuto che non e' una novita'. Le trova Google dalla sitemap. Con --tutto
 * (invio completo a mano) ci sono, perche' arrivano dalla sitemap.
 * La chiave e' il file public/<chiave>.txt (deve essere online su www.tuttoitalia.ch).
 * Mai bloccante: se l'invio fallisce, il sito si pubblica lo stesso.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const B = 'https://www.tuttoitalia.ch'
if (process.env.CI !== 'true' && !process.argv.includes('--forza')) { console.log('indexnow: solo nella GitHub Action, salto'); process.exit(0) }

const chiave = (fs.readdirSync(path.join(ROOT, 'public')).find(f => /^[0-9a-f]{32}\.txt$/.test(f)) || '').replace('.txt', '')
if (!chiave) { console.log('indexnow: chiave assente, salto'); process.exit(0) }

const arts = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'articoli.json'), 'utf8'))
const limite = Date.now() - 3 * 864e5
const nuovi = arts.filter(a => a.date && new Date(a.date).getTime() >= limite && new Date(a.date).getTime() <= Date.now() + 36e5)
const urls = new Set([`${B}/`, `${B}/de`, `${B}/fr`, `${B}/en`, `${B}/ultime-news`, `${B}/eventi`])
for (const a of nuovi) {
  urls.add(`${B}/news/${a.slug}`)
  for (const t of a.tags || []) if (t?.slug) urls.add(`${B}/tags/${t.slug}`)
}
// per un invio completo (es. la prima volta): node scripts/indexnow.mjs --forza --tutto
if (process.argv.includes('--tutto')) {
  const sm = fs.readFileSync(path.join(ROOT, 'out', 'sitemap.xml'), 'utf8')
  for (const m of sm.matchAll(/<loc>([^<]+)<\/loc>/g)) urls.add(m[1])
}

const lista = [...urls]
let inviati = 0
for (let i = 0; i < lista.length; i += 9000) {
  try {
    const r = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: 'www.tuttoitalia.ch', key: chiave, keyLocation: `${B}/${chiave}.txt`, urlList: lista.slice(i, i + 9000) }),
      signal: AbortSignal.timeout(20000),
    })
    console.log(`indexnow: ${Math.min(9000, lista.length - i)} url -> ${r.status}`)
    if (r.ok) inviati += Math.min(9000, lista.length - i)
  } catch (e) { console.log(`indexnow: invio non riuscito (${e.message}), non blocca`) }
}
console.log(`indexnow: ${inviati}/${lista.length} url segnalati (${nuovi.length} articoli recenti)`)
