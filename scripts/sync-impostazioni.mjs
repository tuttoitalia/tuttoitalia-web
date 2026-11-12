#!/usr/bin/env node
/**
 * Impostazioni del sito: gestionale -> sito statico.
 *
 * Scarica da Supabase (tabella sito_impostazioni) menu, home, speciali e pagine e li
 * scrive in content/impostazioni.json, che il sito importa a build time.
 * Nello stesso giro RIMANDA INDIETRO il catalogo delle rubriche esistenti, cosi'
 * il gestionale sa quali rubriche proporre senza doverle sapere a memoria.
 *
 *   node scripts/sync-impostazioni.mjs [--dry]
 *
 * Se il database non risponde o la tabella non c'e' ancora, lascia il file
 * com'e' ed esce senza errore: il sito si ricostruisce con le ultime
 * impostazioni conosciute invece di restare senza menu.
 */
import fs from 'node:fs'
import { senzaTrattinoDeep } from '../lib/senza-trattino.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT = path.join(ROOT, 'content')
const FILE = path.join(CONTENT, 'impostazioni.json')
const DRY = process.argv.includes('--dry')

function creds() {
  let url = process.env.NEXT_PUBLIC_SUPABASE_URL
  let key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    const p = process.env.PLATFORM_ENV || path.resolve(ROOT, '..', 'tuttoitalia-platform', '.env.local')
    if (fs.existsSync(p)) {
      for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
        const i = line.indexOf('=')
        if (i < 0) continue
        const k = line.slice(0, i).trim()
        const v = line.slice(i + 1).trim().replace(/^"|"$/g, '')
        if (k === 'NEXT_PUBLIC_SUPABASE_URL' && !url) url = v
        if (k === 'SUPABASE_SERVICE_ROLE_KEY' && !key) key = v
      }
    }
  }
  return url && key ? { url: url.replace(/\/$/, ''), key } : null
}

const leggiJson = f => JSON.parse(fs.readFileSync(path.join(CONTENT, f), 'utf8'))

async function main() {
  const c = creds()
  if (!c) {
    console.log('Impostazioni: nessuna credenziale Supabase, tengo content/impostazioni.json com’è.')
    return
  }

  const head = { apikey: c.key, Authorization: `Bearer ${c.key}`, 'Content-Type': 'application/json' }

  // ── 1. scarica le impostazioni ──────────────────────────────────────────
  let righe = []
  try {
    const r = await fetch(`${c.url}/rest/v1/sito_impostazioni?select=chiave,valore`, { headers: head })
    if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
    righe = await r.json()
  } catch (e) {
    console.log(`Impostazioni: non lette (${e.message}). Tengo il file attuale.`)
    return
  }

  const attuale = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {}
  const valore = k => righe.find(x => x.chiave === k)?.valore
  const nuovo = {
    menu: valore('menu') ?? attuale.menu ?? {},
    home: valore('home') ?? attuale.home ?? {},
    speciali: valore('speciali') ?? attuale.speciali ?? [],
    pagine: valore('pagine') ?? attuale.pagine ?? {},
    appuntamenti: valore('appuntamenti') ?? attuale.appuntamenti ?? [],
    // Regia del sito > Menu e pagine: scorciatoie sotto il menu, link del footer e pagine nuove
    scorciatoie: valore('scorciatoie') ?? attuale.scorciatoie ?? {},
    pagineSito: valore('pagine_sito') ?? attuale.pagineSito ?? {},
    // banner segnaposto (gestionale: Campagne > Banner segnaposto); null = elenco di lib/banner-placeholder.ts
    bannerSegnaposto: valore('banner_segnaposto') ?? attuale.bannerSegnaposto ?? null,
    // link di ogni segnaposto e nuova scheda si' o no (lib/banner-link.ts)
    bannerSegnapostoLink: valore('banner_segnaposto_link') ?? attuale.bannerSegnapostoLink ?? {},
    // banner verde Tuttoitalia «La tua pubblicita' qui» in pausa (Campagne > Banner segnaposto, 12.11.2026)
    bannerHousePausa: valore('banner_house_pausa') ?? attuale.bannerHousePausa ?? false,
    // Regia del sito > Box pagine: riquadri nascosti su telefono o computer (lib/impostazioni.ts classiBox)
    boxPagine: valore('box_pagine') ?? attuale.boxPagine ?? {},
    // Regia del sito > Dalla tua regione: notizie fisse o in rotazione per zona (lib/impostazioni.ts evidenzaRegione)
    regioneEvidenza: valore('regione_evidenza') ?? attuale.regioneEvidenza ?? {},
    // Regia del sito > Rubriche > A tutto schermo: notizia a tutta larghezza per rubrica (lib/impostazioni.ts schermoRubrica)
    rubricaSchermo: valore('rubrica_schermo') ?? attuale.rubricaSchermo ?? {},
    // Regia del sito > Eventi in prima pagina (06.11.2026): quanti e quali eventi sul telefono (lib/impostazioni.ts homeEventi)
    homeEventi: valore('home_eventi') ?? attuale.homeEventi ?? {},
  }

  const voci = Object.values(nuovo.menu).reduce((s, v) => s + (Array.isArray(v) ? v.length : 0), 0)
  console.log(`Impostazioni: ${voci} voci di menu, ${(nuovo.speciali || []).length} speciali.`)

  if (!DRY) fs.writeFileSync(FILE, JSON.stringify(senzaTrattinoDeep(nuovo), null, 1) + '\n')

  // ── 2. rimanda al gestionale il catalogo delle rubriche ─────────────────
  try {
    const cats = leggiJson('categorie.json')
      .map(x => ({ slug: x.slug, nome: x.name, lang: x.lang }))
      .sort((a, b) => a.lang.localeCompare(b.lang) || a.nome.localeCompare(b.nome))
    if (!DRY) {
      const r = await fetch(`${c.url}/rest/v1/sito_impostazioni?on_conflict=chiave`, {
        method: 'POST',
        headers: { ...head, Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify([{ chiave: 'rubriche-catalogo', valore: cats, aggiornato_il: new Date().toISOString() }]),
      })
      if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
    }
    console.log(`Catalogo rubriche rimandato al gestionale: ${cats.length} voci.`)
  } catch (e) {
    console.log(`Catalogo rubriche non aggiornato (${e.message}): non blocca la ricostruzione.`)
  }
}

main().catch(e => {
  console.log(`Impostazioni: errore non bloccante (${e.message}).`)
}).then(async () => {
  // Link brevi personalizzati (tuttoitalia.ch/e/laura-pausini), scelti nel gestionale e
  // salvati come righe `link_breve:<nome>` di `impostazioni` (chiave unica = niente doppioni).
  // scripts/link-brevi.mjs li aggiunge alla mappa. Se la lettura fallisce resta il file di prima.
  try {
    const c = creds()
    if (c) {
      const head = { apikey: c.key, Authorization: `Bearer ${c.key}` }
      const r = await fetch(`${c.url}/rest/v1/impostazioni?select=chiave,valore&chiave=like.link_breve:*`, { headers: head })
      if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
      const lista = (await r.json())
        .map(x => ({ alias: x.chiave.slice('link_breve:'.length), tipo: x.valore?.tipo, id: x.valore?.id }))
        .filter(x => x.alias && (x.tipo === 'e' || x.tipo === 'n') && x.id)
        .sort((a, b) => a.alias.localeCompare(b.alias))
      if (!DRY) fs.writeFileSync(path.join(CONTENT, 'link-brevi-personalizzati.json'), JSON.stringify(lista, null, 1) + '\n')
      console.log(`Link brevi personalizzati: ${lista.length}.`)
    }
  } catch (e) {
    console.log(`Link brevi personalizzati non letti (${e.message}): restano quelli di prima.`)
  }
}).then(async () => {
  // Offerte di lavoro (pagine /lavoro/<slug>): stesso passo della GitHub Action, così
  // non serve toccare il workflow. Vedi scripts/sync-lavoro.mjs.
  const { syncLavoro } = await import('./sync-lavoro.mjs')
  await syncLavoro()
}).then(async () => {
  // Testi tradotti delle schede eventi (/de/eventi...), salvati in Supabase da traduci-eventi.mjs:
  // qui solo si scaricano in content/eventi-traduzioni.json. Le nuove traduzioni le fa la build.
  if (DRY) return
  const { spawnSync } = await import('node:child_process')
  spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'traduci-eventi.mjs'), '--scarica'], { stdio: 'inherit' })
  // Lo stesso per i testi delle offerte di lavoro (/de/lavoro/<slug>...): scripts/traduci-lavoro.mjs.
  spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'traduci-lavoro.mjs'), '--scarica'], { stdio: 'inherit' })
})
