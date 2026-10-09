#!/usr/bin/env node
/**
 * Deploy incrementale del sottosito eventi.tuttoitalia.ch (deploy-eventi.yml): stesso
 * principio di solo-cambiati.mjs per il sito principale.
 *
 * Lascia in dist-eventi/ SOLO i file nuovi o cambiati rispetto a quelli online, cosi' lo
 * zip caricato con ftps_put.py + unzip.php resta piccolo. Il sottosito online pubblica
 * /deploy-manifest.json (percorso -> impronta sha1); il manifest NUOVO viaggia come
 * _deploy-manifest.next.json e unzip.php lo rinomina SOLO a estrazione completata.
 *
 * Al primo giro il manifest non c'e' ancora: si confronta con .ftp-deploy-sync-state.json,
 * l'elenco lasciato dalla vecchia azione FTP (impronte sha256). Se non si legge nemmeno
 * quello: deploy completo.
 *
 * Scrive anche da-eliminare.txt (fuori da dist-eventi/): i file online che non fanno piu'
 * parte del sottosito, per esempio le pagine di un evento cancellato. Li toglie
 * ftps_elimina.py dopo l'estrazione: la vecchia azione FTP lo faceva da sola, unzip.php
 * invece aggiunge e sovrascrive soltanto.
 * Mai toccati: .htaccess (si carica sempre) e _next/ (asset con hash: le pagine gia'
 * aperte nei browser possono chiederli ancora, come sul sito principale).
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist-eventi')
const LISTA = path.join(ROOT, 'da-eliminare.txt')
const SITO = 'https://eventi.tuttoitalia.ch'
if (!fs.existsSync(DIST)) { console.error('eventi-solo-cambiati: manca dist-eventi/, prima va lanciato package-eventi.mjs'); process.exit(1) }

const impronta = (f, algo) => crypto.createHash(algo).update(fs.readFileSync(f)).digest('hex')
const nuovo = {}
const giro = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) giro(f); else nuovo[path.relative(DIST, f).split(path.sep).join('/')] = impronta(f, 'sha1').slice(0, 16) } }
giro(DIST)
const totale = Object.keys(nuovo).length

const leggi = async (url) => {
  try {
    const r = await fetch(`${url}?v=${Date.now()}`, { signal: AbortSignal.timeout(30000), headers: { 'Cache-Control': 'no-cache' } })
    return r.ok ? await r.json() : null
  } catch { return null }
}

// Elenco online: percorso -> { h: impronta, algo }
let online = null
let fonte = ''
const manifest = await leggi(`${SITO}/deploy-manifest.json`)
if (manifest?.file && typeof manifest.file === 'object') {
  online = Object.fromEntries(Object.entries(manifest.file).map(([p, h]) => [p, { h, algo: 'sha1' }]))
  fonte = 'deploy-manifest.json'
} else {
  const stato = await leggi(`${SITO}/.ftp-deploy-sync-state.json`)
  if (Array.isArray(stato?.data)) {
    online = Object.fromEntries(stato.data.filter(x => x.type === 'file' && x.name).map(x => [x.name, { h: x.hash, algo: 'sha256' }]))
    fonte = 'elenco della vecchia azione FTP'
  }
}

const MAI = new Set(['.htaccess'])
const PROTETTI = new Set(['.htaccess', 'unzip.php', 'site.zip', 'deploy-manifest.json', '_deploy-manifest.next.json', '.ftp-deploy-sync-state.json'])
let tolti = 0
let daEliminare = []
if (online) {
  for (const [p, h] of Object.entries(nuovo)) {
    const o = online[p]
    if (!o || MAI.has(p)) continue
    const uguale = o.algo === 'sha1' ? o.h === h : o.h === impronta(path.join(DIST, p), 'sha256')
    if (uguale) { fs.unlinkSync(path.join(DIST, p)); tolti++ }
  }
  // cartelle rimaste vuote: via (lo zip resta piccolo e ordinato)
  const pulisci = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) { const f = path.join(d, e.name); pulisci(f); if (!fs.readdirSync(f).length) fs.rmdirSync(f) } }
  pulisci(DIST)

  for (const p of Object.keys(online)) {
    if (Object.hasOwn(nuovo, p) || PROTETTI.has(p) || p.startsWith('_next/')) continue
    if (p.startsWith('/') || p.split('/').includes('..')) continue
    daEliminare.push(p)
  }
  // Rete di sicurezza: se una build venuta male togliesse mezzo sottosito, meglio non
  // cancellare niente (al massimo resta online qualche pagina vecchia).
  const limite = Math.max(300, Math.round(Object.keys(online).length * 0.1))
  if (daEliminare.length > limite) {
    console.log(`::warning::eventi-solo-cambiati: ${daEliminare.length} file online non sono piu' nella build (limite ${limite}): non se ne cancella nessuno`)
    daEliminare = []
  }
}
fs.writeFileSync(path.join(DIST, '_deploy-manifest.next.json'), JSON.stringify({ creato: new Date().toISOString(), file: nuovo }))
fs.writeFileSync(LISTA, daEliminare.join('\n'))
console.log(online
  ? `eventi-solo-cambiati (confronto con ${fonte}): ${totale - tolti} file da caricare su ${totale} (${tolti} identici a quelli online), ${daEliminare.length} da togliere`
  : `eventi-solo-cambiati: nessun elenco online, deploy completo di ${totale} file`)
