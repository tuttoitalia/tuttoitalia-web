#!/usr/bin/env node
/**
 * Pulizia una tantum di web-media su Supabase Storage (ottobre 2026), autorizzata
 * dall'utente il 10.10.2026: l'organizzazione Supabase aveva superato 1 GB di spazio
 * file del piano gratuito.
 *
 * Toglie le foto elencate in pulizia-storage-2026-10.json: nessun articolo, versione,
 * cestino, impostazione o bozza le usava (calcolo del 09.10.2026), nessun file dei repo
 * e nessuna pagina pubblicata sul server le citava. Sono soprattutto gli originali
 * rimasti dopo "ottimizza". Prima di togliere si ricontrollano gli articoli di oggi:
 * un file tornato in uso viene saltato.
 *
 * Senza CONFERMA=ELIMINA fa solo la prova: elenca e somma, non cancella nulla.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const URL_SB = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '')
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!URL_SB || !KEY) { console.error('Mancano NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY'); process.exit(1) }
const ELIMINA = process.env.CONFERMA === 'ELIMINA'
const H = { apikey: KEY, Authorization: `Bearer ${KEY}` }
const BUCKET = 'web-media'
const elenco = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'pulizia-storage-2026-10.json'), 'utf8')).web_media

async function rest(q) {
  const r = await fetch(`${URL_SB}/rest/v1/${q}`, { headers: H })
  if (!r.ok) throw new Error(`${r.status} ${q.slice(0, 80)}: ${(await r.text()).slice(0, 200)}`)
  return r.json()
}

console.log(ELIMINA ? 'ELIMINA: le foto verranno tolte.' : 'PROVA: nessun file viene tolto.')

// Riferimenti di oggi negli articoli: colonne foto di tutte le righe + i testi che citano web-media.
let usati = ''
for (let offset = 0; ; offset += 1000) {
  const d = await rest(`web_articoli?select=foto_piccola,foto_grande,foto_cinema,foto_gallery,foto_meta&order=id&limit=1000&offset=${offset}`)
  usati += JSON.stringify(d)
  if (d.length < 1000) break
}
usati += JSON.stringify(await rest('web_articoli?select=articolo&articolo=like.*web-media*'))

// Dimensioni attuali dei file, cartella per cartella.
const esistenti = new Map()
for (const cartella of new Set(elenco.map(n => n.split('/').slice(0, -1).join('/')))) {
  for (let offset = 0; ; offset += 1000) {
    const r = await fetch(`${URL_SB}/storage/v1/object/list/${BUCKET}`, {
      method: 'POST', headers: { ...H, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefix: cartella, limit: 1000, offset }),
    })
    if (!r.ok) throw new Error(`list ${cartella}: ${r.status} ${(await r.text()).slice(0, 200)}`)
    const d = await r.json()
    for (const x of d) if (x.id) esistenti.set(`${cartella}/${x.name}`, x.metadata?.size || 0)
    if (d.length < 1000) break
  }
}

const daTogliere = [], inUso = []
let byte = 0
for (const n of elenco) {
  if (!esistenti.has(n)) continue
  if (usati.includes(n)) { inUso.push(n); continue }
  daTogliere.push(n); byte += esistenti.get(n)
}
console.log(`Da togliere: ${daTogliere.length} foto, ${(byte / 1e6).toFixed(1)} MB | tornate in uso (saltate): ${inUso.length} | gia' assenti: ${elenco.length - daTogliere.length - inUso.length}`)
for (const n of inUso) console.log(`  in uso, resta: ${n}`)
if (!ELIMINA) process.exit(0)

let tolti = 0
for (let i = 0; i < daTogliere.length; i += 100) {
  const r = await fetch(`${URL_SB}/storage/v1/object/${BUCKET}`, {
    method: 'DELETE', headers: { ...H, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefixes: daTogliere.slice(i, i + 100) }),
  })
  if (!r.ok) throw new Error(`delete: ${r.status} ${(await r.text()).slice(0, 200)}`)
  tolti += (await r.json()).length
}
console.log(`Fatto: ${tolti} foto tolte da ${BUCKET}.`)
