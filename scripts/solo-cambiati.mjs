#!/usr/bin/env node
/**
 * Deploy incrementale: lascia in out/ SOLO i file nuovi o cambiati rispetto al sito online.
 *
 * Il sito online pubblica /deploy-manifest.json (percorso -> impronta sha1 di ogni file).
 * Qui si calcola l'impronta di ogni file della nuova build: quelli identici a quelli online
 * si tolgono da out/, cosi' lo zip della GitHub Action contiene solo le modifiche e
 * l'estrazione sul server dura secondi invece di minuti (prima: ~67.000 file a ogni
 * pubblicazione, anche per una virgola in un articolo).
 * Il manifest NUOVO (tutti i file) viaggia come _deploy-manifest.next.json: unzip.php lo
 * rinomina in deploy-manifest.json SOLO a estrazione completata.
 *
 * Gira solo nella GitHub Action (CI=true). Se il manifest online manca o non si legge,
 * non toglie nulla: deploy completo, come prima. Mai toccato: .htaccess (lo riscrive
 * genera-redirect.mjs dopo il build).
 *
 * Scrive anche da-eliminare.txt (fuori da out/): le pagine dell'archivio delle rubriche
 * (rubrica/<slug>/pagina/<n>) e le pagine dei concorsi (concorsi/<slug>…) online che la build non ha piu',
 * per esempio perche' una rubrica e' scesa sotto una soglia o perche' un concorso e' tornato in bozza o
 * e' stato archiviato (il pannello dice «sparisce dal sito»). unzip.php aggiunge e sovrascrive soltanto; le toglie
 * ftps_elimina.py dopo l'estrazione (rebuild-nuovo-sito.yml). Solo quelle, vedi
 * pagine-da-togliere.mjs: per il resto del sito non si cancella niente dal server.
 *
 * PARZIALE=1 (pubblica-articolo.yml, build di poche pagine): il manifest nuovo e' quello
 * online con sopra le impronte delle pagine appena costruite, e non si toglie nulla dal
 * server (la build non contiene il resto del sito). Senza manifest online si ferma.
 * Il manifest nuovo porta anche daTogliere: le pagine d'archivio date da togliere in questo giro,
 * che il deploy dopo riprova una volta se la cancellazione di adesso non fosse andata a buon fine.
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { pagineDaTogliere } from './pagine-da-togliere.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'out')
if (process.env.CI !== 'true' && !process.argv.includes('--forza')) { console.log('solo-cambiati: solo nella GitHub Action, salto'); process.exit(0) }
if (!fs.existsSync(OUT)) process.exit(0)

const nuovo = {}
const giro = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) giro(f); else nuovo[path.relative(OUT, f).split(path.sep).join('/')] = crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 16) } }
giro(OUT)
const totale = Object.keys(nuovo).length

let online = null
try {
  const r = await fetch('https://www.tuttoitalia.ch/deploy-manifest.json', { signal: AbortSignal.timeout(20000), headers: { 'Cache-Control': 'no-cache' } })
  if (r.ok) online = await r.json()
} catch { /* niente manifest: deploy completo */ }

const PARZIALE = process.env.PARZIALE === '1'
if (PARZIALE && !(online && typeof online === 'object' && online.file)) {
  console.error('solo-cambiati: build parziale senza manifest online, non si pubblica (serve la ricostruzione completa)')
  process.exit(1)
}
// Le build parziali non passano da genera-redirect.mjs: l'.htaccess in out/ e' il modello di public/ senza
// i 301 generati (articoli spostati, schede evento, rinvii manuali, tag di Webflow). Caricarlo cancellava
// online tutti quei 301 fino alla ricostruzione completa successiva, quindi a ogni articolo o evento
// pubblicato in fretta i vecchi indirizzi tornavano 404 (30.11.2026: .htaccess online identico al modello,
// spariti i rinvii del 27.11). Nelle build parziali l'.htaccess resta quello dell'ultima ricostruzione.
if (PARZIALE) {
  try { fs.unlinkSync(path.join(OUT, '.htaccess')) } catch { /* non c'era */ }
  delete nuovo['.htaccess']
}

const MAI = new Set(['.htaccess'])
let tolti = 0
let daEliminare = []
let riprova = []
if (online && typeof online === 'object' && online.file) {
  // Calcolato sul manifest completo (nuovo), quindi non dipende dai file tolti da out/ qui sotto.
  if (PARZIALE) {
    riprova = Array.isArray(online.daTogliere) ? online.daTogliere : []
  } else {
  const { elenco, sospese, limite, riprova: daRiprovare } = pagineDaTogliere(nuovo, online.file, Array.isArray(online.daTogliere) ? online.daTogliere : [])
  daEliminare = elenco
  riprova = daRiprovare
  if (sospese) console.log(`::warning::solo-cambiati: ${sospese} file dell'archivio rubriche o delle pagine dei concorsi non sono piu' nella build (limite ${limite}, oppure build senza nessun concorso): non se ne cancella nessuno`)
  }
  for (const [p, h] of Object.entries(nuovo)) {
    if (MAI.has(p)) continue
    if (online.file[p] === h) { fs.unlinkSync(path.join(OUT, p)); tolti++ }
  }
  // cartelle rimaste vuote: via (lo zip resta piccolo e ordinato)
  const pulisci = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) { const f = path.join(d, e.name); pulisci(f); if (!fs.readdirSync(f).length) fs.rmdirSync(f) } }
  pulisci(OUT)
}
const manifest = PARZIALE ? { ...online.file, ...nuovo } : nuovo
// fotoRimandate (genera-redirect.mjs): nelle build parziali, che non rigenerano i redirect, si tiene quello online
// Stessa cosa per eventiRimandati: senza, ogni pubblicazione veloce cancellava le coppie vecchio->nuovo
// delle schede evento e alla rebuild dopo quei 301 sparivano, tornando 404 (27.11.2026).
// Dal 30.11.2026 si copiano anche nelle ricostruzioni complete: genera-redirect.mjs le riscrive comunque, ma se li' il
// manifest online non si legge parte da queste invece che da un elenco vuoto (fotoRimandate online era vuoto e 300
// gallerie tolte dalla build rispondevano ancora 200 senza 301).
const fotoRimandate = Array.isArray(online?.fotoRimandate) ? online.fotoRimandate : []
const eventiRimandati = Array.isArray(online?.eventiRimandati) ? online.eventiRimandati : []
fs.writeFileSync(path.join(OUT, '_deploy-manifest.next.json'), JSON.stringify({ creato: new Date().toISOString(), file: manifest, daTogliere: riprova, fotoRimandate, eventiRimandati }))
fs.writeFileSync(path.join(ROOT, 'da-eliminare.txt'), daEliminare.join('\n'))
console.log(online ? `solo-cambiati: ${totale - tolti} file da caricare su ${totale} (${tolti} identici a quelli online), ${daEliminare.length} file di archivio rubriche o di concorsi da togliere` : `solo-cambiati: manifest online assente, deploy completo di ${totale} file`)
