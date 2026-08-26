#!/usr/bin/env node
/**
 * Rehost dei media dal CDN Webflow → media.tuttoitalia.ch (Hostpoint).
 *
 * Legge web_articoli da Supabase, trova tutte le immagini che puntano al CDN Webflow
 * (cdn.prod.website-files.com, uploads-ssl.webflow.com) nei campi foto e inline nel corpo,
 * le scarica, (opz.) le converte in WebP, le carica sul ricevitore PHP e riscrive gli URL
 * nel DB. Idempotente: gli URL già su media.tuttoitalia.ch vengono ignorati.
 *
 * Uso:
 *   node scripts/rehost-media.mjs            # DRY-RUN: solo scansione + conteggi (default)
 *   node scripts/rehost-media.mjs --go       # esegue davvero (serve MEDIA_TOKEN + ricevitore live)
 *   node scripts/rehost-media.mjs --go --limit 20   # prova su 20 immagini
 *   node scripts/rehost-media.mjs --go --no-convert  # carica gli originali senza WebP
 *
 * Env necessari (in D:\Claude Code\tuttoitalia-platform\.env.local per Supabase):
 *   NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 * Env per l'upload (solo con --go):
 *   MEDIA_RECEIVER=https://media.tuttoitalia.ch/receiver.php
 *   MEDIA_TOKEN=<il token del ricevitore>
 */
import fs from 'node:fs'
import crypto from 'node:crypto'

const DRY = !process.argv.includes('--go')
const NO_CONVERT = process.argv.includes('--no-convert')
const LIMIT = (() => { const i = process.argv.indexOf('--limit'); return i > -1 ? parseInt(process.argv[i + 1], 10) : 0 })()

// ── env Supabase dal gestionale ───────────────────────────────────────────────
function loadEnv(p) { const e = {}; try { for (const l of fs.readFileSync(p, 'utf8').split('\n')) { const m = l.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/); if (m) e[m[1]] = m[2].trim().replace(/^["']|["']$/g, '') } } catch {} return e }
const env = { ...loadEnv('D:/Claude Code/tuttoitalia-platform/.env.local'), ...process.env }
const SB_URL = env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL
const SB_KEY = env.SUPABASE_SERVICE_ROLE_KEY
const RECEIVER = env.MEDIA_RECEIVER || 'https://media.tuttoitalia.ch/receiver.php'
const MEDIA_TOKEN = env.MEDIA_TOKEN || ''
if (!SB_URL || !SB_KEY) { console.error('Mancano NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY'); process.exit(1) }
const H = { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` }

const isWebflow = u => typeof u === 'string' && /(cdn\.prod\.website-files\.com|uploads-ssl\.webflow\.com|website-files\.com)/i.test(u)
const CAMPI_SINGOLI = ['foto_piccola', 'foto_grande', 'foto_cinema']

// nome file di destinazione: preserva il nome Webflow (già unico per hash), estensione .webp se converto
function targetPath(url, convert) {
  let name = decodeURIComponent((url.split('?')[0].split('/').pop() || 'img'))
  name = name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/-+/g, '-').slice(0, 120)
  const base = name.replace(/\.[a-z0-9]{2,5}$/i, '') || crypto.createHash('md5').update(url).digest('hex').slice(0, 16)
  const ext = convert ? 'webp' : (name.match(/\.([a-z0-9]{2,5})$/i)?.[1] || 'jpg')
  return `articoli/${base}.${ext}`
}

async function sbGet(path) { const r = await fetch(`${SB_URL}/rest/v1/${path}`, { headers: H }); if (!r.ok) throw new Error(`${r.status} ${await r.text()}`); return r.json() }
async function sbPatch(id, patch) {
  const r = await fetch(`${SB_URL}/rest/v1/web_articoli?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH', headers: { ...H, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(patch),
  })
  if (!r.ok) throw new Error(`patch ${id}: ${r.status} ${await r.text()}`)
}

// sharp opzionale per la conversione WebP
let sharp = null
if (!NO_CONVERT) { try { sharp = (await import('sharp')).default } catch { console.warn('⚠ sharp non installato: caricherò gli originali (usa --no-convert per silenziare o `npm i sharp`)') } }

async function scaricaEcarica(url, convert) {
  const resp = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })
  if (!resp.ok) throw new Error(`download ${resp.status}`)
  let buf = Buffer.from(await resp.arrayBuffer())
  let doConvert = convert && sharp && /\.(jpe?g|png)$/i.test(url.split('?')[0])
  if (doConvert) { try { buf = await sharp(buf).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer() } catch { doConvert = false } }
  const path = targetPath(url, doConvert)
  const r = await fetch(RECEIVER, { method: 'POST', headers: { Authorization: `Bearer ${MEDIA_TOKEN}`, 'X-Media-Path': path, 'Content-Type': 'application/octet-stream' }, body: buf })
  const d = await r.json().catch(() => ({}))
  if (!r.ok || !d.ok) throw new Error(`upload ${r.status} ${d.error || ''}`)
  return d.url
}

// ── 1. carica tutti gli articoli (paginati) ───────────────────────────────────
console.log(DRY ? '— DRY-RUN (nessuna scrittura) —' : '— MODALITÀ REALE —')
let articoli = [], from = 0
for (;;) {
  const page = await sbGet(`web_articoli?select=id,foto_piccola,foto_grande,foto_cinema,foto_gallery,articolo&order=id&limit=1000&offset=${from}`)
  articoli.push(...page); if (page.length < 1000) break; from += 1000
}
console.log(`Articoli letti: ${articoli.length}`)

// ── 2. raccogli tutte le URL Webflow distinte ─────────────────────────────────
const distinte = new Set()
let usiCampi = 0, usiInline = 0
const RE_IMG = /https?:\/\/[^\s"'()<>]+?\.(?:jpe?g|png|gif|webp|avif|svg)/gi
for (const a of articoli) {
  for (const c of CAMPI_SINGOLI) if (isWebflow(a[c])) { distinte.add(a[c]); usiCampi++ }
  for (const u of (a.foto_gallery || [])) if (isWebflow(u)) { distinte.add(u); usiCampi++ }
  for (const m of String(a.articolo || '').matchAll(RE_IMG)) if (isWebflow(m[0])) { distinte.add(m[0]); usiInline++ }
}
console.log(`Riferimenti Webflow: ${usiCampi} nei campi foto + ${usiInline} inline = ${usiCampi + usiInline}`)
console.log(`Immagini DISTINTE da riospitare: ${distinte.size}`)

if (DRY) {
  console.log('\nEsempi di mapping (primi 5):')
  ;[...distinte].slice(0, 5).forEach(u => console.log(`  ${u}\n    → https://media.tuttoitalia.ch/${targetPath(u, !NO_CONVERT && !!sharp)}`))
  console.log('\nDry-run completo. Per eseguire: node scripts/rehost-media.mjs --go  (dopo aver deployato il ricevitore e impostato MEDIA_TOKEN)')
  process.exit(0)
}

// ── 3. (solo --go) scarica/converti/carica ogni immagine distinta ─────────────
if (!MEDIA_TOKEN) { console.error('MEDIA_TOKEN mancante: impostalo per l\'upload'); process.exit(1) }
const mapping = new Map()
let done = 0, err = 0
const lista = [...distinte].slice(0, LIMIT || undefined)
for (const url of lista) {
  try { mapping.set(url, await scaricaEcarica(url, !NO_CONVERT)); done++; if (done % 25 === 0) console.log(`  …${done}/${lista.length}`) }
  catch (e) { err++; console.warn(`  ✗ ${url.slice(-60)} — ${e.message}`) }
}
console.log(`Caricate: ${done}, errori: ${err}`)

// ── 4. (solo --go, senza --limit) riscrivi gli URL nel DB ─────────────────────
if (LIMIT) { console.log('--limit attivo: salto la riscrittura DB (prova).'); process.exit(0) }
let patched = 0
for (const a of articoli) {
  const patch = {}
  for (const c of CAMPI_SINGOLI) if (isWebflow(a[c]) && mapping.has(a[c])) patch[c] = mapping.get(a[c])
  if (Array.isArray(a.foto_gallery) && a.foto_gallery.some(isWebflow)) {
    const nuova = a.foto_gallery.map(u => mapping.get(u) || u)
    if (JSON.stringify(nuova) !== JSON.stringify(a.foto_gallery)) patch.foto_gallery = nuova
  }
  if (a.articolo && isWebflow(a.articolo)) {
    let body = a.articolo; for (const [o, n] of mapping) if (body.includes(o)) body = body.split(o).join(n)
    if (body !== a.articolo) patch.articolo = body
  }
  if (Object.keys(patch).length) { try { await sbPatch(a.id, patch); patched++ } catch (e) { console.warn(`  ✗ patch ${a.id}: ${e.message}`) } }
}
console.log(`Articoli aggiornati nel DB: ${patched}`)
console.log('Fatto. Ricontrolla che le immagini carichino da media.tuttoitalia.ch.')
