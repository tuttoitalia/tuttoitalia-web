#!/usr/bin/env node
/**
 * Trova i tag quasi-gemelli negli articoli del sito e propone il tag canonico di
 * ogni gruppo. Non scrive nulla nel gestionale: produce una proposta da rivedere.
 *
 *   node scripts/tag-gemelli.mjs [uscita.json]
 *
 * Stessa logica del gestionale (lib/tag-norm.ts: chiaveTag). I gruppi sono per
 * LINGUA: "Volkshaus in Zürich" (de) e "Volkshaus Zurich" (en) non sono gemelli,
 * sono due pagine in lingue diverse con articoli diversi.
 * Il canonico e' il tag "pulito" (senza ue/oe/ae al posto delle dieresi, senza hash
 * Webflow, senza biglietti/Konzert davanti) con piu' articoli; se un tag sporco ne ha
 * piu' del triplo, vince lui. Gli alias gia' in content/tag-alias.json sono esclusi.
 * Richiede Node 22.18+ (importa direttamente il .ts).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chiaveTag } from '../lib/tag-norm.ts'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const arts = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'articoli.json'), 'utf8'))
let giaAlias = new Set()
try { giaAlias = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'tag-alias.json'), 'utf8')).map(a => a.alias_slug)) } catch {}

const tag = new Map()
for (const a of arts) for (const g of a.tags || []) {
  if (!g?.slug || giaAlias.has(g.slug)) continue
  const e = tag.get(g.slug) || { slug: g.slug, nomi: {}, ids: new Set(), lang: {} }
  e.ids.add(a.id); e.nomi[g.name] = (e.nomi[g.name] || 0) + 1; e.lang[a.lang] = (e.lang[a.lang] || 0) + 1
  tag.set(g.slug, e)
}
const lingua = e => Object.entries(e.lang).sort((a, b) => b[1] - a[1])[0][0]
const nome = e => Object.entries(e.nomi).sort((a, b) => b[1] - a[1])[0][0]
const sporco = s => (/(ae|oe|ue)/.test(s.replace(/ue(?=r?(-|$))/g, '')) ? 1 : 0)
  + (/-(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{5}$/.test(s) ? 2 : 0)
  + (/(^|-)(biglietti|tickets?|billets?|concert[io]|concerts?|konzerte?|eventi|events?|evenements?|veranstaltung(en)?)(-|$)/.test(s) ? 1 : 0)

const gruppi = new Map()
for (const e of tag.values()) {
  const k = chiaveTag(e.slug)
  if (!k) continue
  const kk = k + '|' + lingua(e)
  if (!gruppi.has(kk)) gruppi.set(kk, [])
  gruppi.get(kk).push(e)
}

const out = []
for (const [k, g] of gruppi) {
  if (g.length < 2) continue
  g.sort((a, b) => (sporco(a.slug) - sporco(b.slug)) || (b.ids.size - a.ids.size) || (a.slug.length - b.slug.length))
  const max = Math.max(...g.map(x => x.ids.size))
  const c = g[0].ids.size * 3 >= max ? g[0] : [...g].sort((a, b) => b.ids.size - a.ids.size)[0]
  const unione = new Set(g.flatMap(x => [...x.ids])).size
  out.push({
    lingua: k.split('|')[1], canonico_slug: c.slug, canonico_nome: nome(c), articoli_canonico: c.ids.size, articoli_dopo: unione,
    alias: g.filter(x => x !== c).sort((a, b) => b.ids.size - a.ids.size).map(x => ({ slug: x.slug, nome: nome(x), articoli: x.ids.size })),
  })
}
out.sort((a, b) => b.articoli_dopo - a.articoli_dopo || a.canonico_slug.localeCompare(b.canonico_slug))

const dest = process.argv[2]
if (dest) fs.writeFileSync(dest, JSON.stringify(out, null, 1))
const nAlias = out.reduce((s, x) => s + x.alias.length, 0)
console.log(`Tag distinti: ${tag.size}. Gruppi di gemelli: ${out.length}, varianti da unire: ${nAlias}.`)
if (!dest) for (const x of out) console.log(x.lingua, x.articoli_dopo, `${x.canonico_slug} (${x.articoli_canonico})  <=  ${x.alias.map(a => `${a.slug} (${a.articoli})`).join(', ')}`)
