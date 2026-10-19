#!/usr/bin/env node
/**
 * Offerte di lavoro: gestionale -> sito statico.
 *
 * Scarica da Supabase le offerte online (community_annunci, tipo 'lavoro') e le scrive
 * in content/lavoro.json nella forma PUBBLICA (niente email private). Da qui nascono le
 * pagine /lavoro/<slug> con i dati strutturati JobPosting per Google for Jobs.
 * La bacheca poi si aggiorna comunque dal vivo dall'API, quindi un'offerta nuova è
 * visibile subito anche prima del prossimo build.
 *
 *   node scripts/sync-lavoro.mjs
 *
 * Lo lancia sync-impostazioni.mjs (passo "Sincronizza dal gestionale" della GitHub Action).
 * Se il database non risponde lascia il file com'è: mai bloccare il build.
 */
import fs from 'node:fs'
import { senzaTrattinoDeep } from '../lib/senza-trattino.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const FILE = path.join(ROOT, 'content', 'lavoro.json')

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

const ZONA = c => (c === 'TI' ? 'italiana' : ['GE', 'VD', 'NE', 'JU', 'VS', 'FR'].includes(c) ? 'francese' : c ? 'tedesca' : null)

export async function syncLavoro() {
  const c = creds()
  if (!c) { console.log('Lavoro: nessuna credenziale Supabase, tengo content/lavoro.json com’è.'); return }
  const head = { apikey: c.key, Authorization: `Bearer ${c.key}` }
  try {
    const ora = new Date().toISOString()
    const q = `${c.url}/rest/v1/community_annunci?select=id,membro_id,titolo,descrizione,categoria,regione,localita,dettagli,lang,pubblicato_at,scade_at`
      + `&tipo=eq.lavoro&stato=eq.pubblicato&or=(scade_at.is.null,scade_at.gt.${ora})&order=pubblicato_at.desc&limit=1000`
      // fuori gli annunci "cerco lavoro" dei membri (stesso tipo, stanno in /lavoro/cerco)
      + `&dettagli=not.cs.${encodeURIComponent('{"offro_cerco":"cerco"}')}`
    const r = await fetch(q, { headers: head })
    if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
    const righe = await r.json()
    const s = await fetch(`${c.url}/rest/v1/impostazioni?select=valore&chiave=eq.lavoro`, { headers: head }).then(x => x.ok ? x.json() : []).catch(() => [])
    const verificate = new Set(s?.[0]?.valore?.verificate || [])
    const offerte = righe.filter(x => x.dettagli?.slug).map(x => {
      const d = x.dettagli || {}, k = d.candidatura || { modo: 'tuttoitalia' }
      return {
        id: x.id, slug: d.slug, titolo: x.titolo, azienda: d.azienda || '', azienda_sito: d.azienda_sito || null, logo: d.logo || null,
        settore: x.categoria, cantone: x.regione, zona: ZONA(x.regione), localita: x.localita, contratto: d.contratto || null,
        perc_min: d.perc_min ?? null, perc_max: d.perc_max ?? null, lingue: d.lingue || [], stip_min: d.stip_min ?? null, stip_max: d.stip_max ?? null,
        stip_unita: d.stip_unita || 'mese', inizio: d.inizio || null, lang: x.lang, pubblicato_at: x.pubblicato_at, scade_at: x.scade_at,
        verificata: verificate.has(x.membro_id),
        candidatura: {
          modo: k.modo, link: k.modo === 'link' ? k.link || null : null, email: k.modo === 'email' ? k.email || null : null,
          telefono: k.modo === 'telefono' ? k.telefono || null : null, whatsapp: k.modo === 'telefono' ? !!k.whatsapp : false,
        },
        descrizione: x.descrizione,
      }
    })
    fs.writeFileSync(FILE, JSON.stringify(senzaTrattinoDeep(offerte), null, 1) + '\n')
    console.log(`Lavoro: ${offerte.length} offerte online scritte in content/lavoro.json.`)
  } catch (e) {
    console.log(`Lavoro: errore non bloccante (${e.message}), tengo il file com’è.`)
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) syncLavoro()
