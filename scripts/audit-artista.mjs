// Audit del collegamento evento -> artista (lib/artista-evento.ts).
//
// Stampa, per TUTTI gli eventi (futuri e archivio), il nome dell'artista dedotto dal titolo,
// l'anagrafica collegata (content/artisti.json), quanti articoli e gallerie ha, quante date
// del tour. Serve a guardare con occhio critico i falsi positivi (nomi corti o comuni, titoli
// che non sono un artista) e gli artisti che dovrebbero avere articoli e non li hanno.
// Rilanciarlo dopo ogni ritocco alle regole di lib/artista-nome.ts e lib/artista-evento.ts.
//
//   node scripts/audit-artista.mjs                 elenco per evento + riepilogo + casi da guardare
//   node scripts/audit-artista.mjs --artista=zucchero   dettaglio di un artista (articoli, gallerie, date)
//   node scripts/audit-artista.mjs --articoli      per ogni artista stampa anche i titoli trovati
//
// Il codice del sito e' TypeScript con alias: lo script si rilancia da solo con `npx --yes tsx`
// (nessuna dipendenza aggiunta al progetto). Node 24 su questo PC e' fuori dal PATH:
//   export PATH="/c/Program Files/nodejs:$PATH"
import path from 'path'
import { fileURLToPath } from 'url'
import { spawnSync } from 'child_process'
import fs from 'fs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

if (!process.env.AUDIT_VIA_TSX) {
  const cliWin = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npx-cli.js')
  const [cmd, args] = fs.existsSync(cliWin)
    ? [process.execPath, [cliWin, '--yes', 'tsx', fileURLToPath(import.meta.url), ...process.argv.slice(2)]]
    : ['npx', ['--yes', 'tsx', fileURLToPath(import.meta.url), ...process.argv.slice(2)]]
  const r = spawnSync(cmd, args, { stdio: 'inherit', cwd: ROOT, env: { ...process.env, AUDIT_VIA_TSX: '1' } })
  process.exit(r.status ?? 1)
}

process.chdir(ROOT) // lib/content.ts e lib/eventi.ts leggono content/ da process.cwd()
const { eventiConArchivio } = await import('../lib/eventi.ts')
const { datiArtista, identitaArtista } = await import('../lib/artista-evento.ts')

const argomenti = process.argv.slice(2)
const soloArtista = argomenti.find(a => a.startsWith('--artista='))?.slice(10)
const conTitoli = argomenti.includes('--articoli')

const leggi = f => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8')) } catch { return [] } }
const anagrafe = leggi('artisti.json')
const righe = leggi('artisti-date.json')
const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })
const tutti = eventiConArchivio()
console.log(`AUDIT artista, oggi ${oggi}: ${tutti.filter(e => !e.passato).length} eventi futuri + ${tutti.filter(e => e.passato).length} d'archivio`)
console.log(`Anagrafica (artisti.json): ${anagrafe.length} righe, date del gestionale (artisti-date.json): ${righe.length}\n`)

const pad = (s, n) => String(s).length > n ? String(s).slice(0, n - 1) + '…' : String(s).padEnd(n)
const perArtista = new Map()
const MOLTI = 12 // articoli: oltre questa soglia si guarda a occhio che non sia un nome troppo generico

for (const e of tutti) {
  const id = identitaArtista(e.title)
  const d = datiArtista(e, { maxArticoli: 5, maxGallerie: 999 })
  const k = id.chiave
  if (!perArtista.has(k)) perArtista.set(k, { id, d, eventi: [], titoli: new Set() })
  const x = perArtista.get(k)
  x.eventi.push(e); x.titoli.add(e.title)
  x.passato = (x.passato ?? true) && !!e.passato
  if (!soloArtista) {
    const marca = e.passato ? 'A' : 'F'
    console.log(`${e.date} ${marca} ${pad(e.title, 44)} -> ${pad(id.nome, 26)} anag:${pad(id.anagrafica || '-', 14)} art:${String(d.articoliTotale).padStart(3)} gal:${String(d.gallerie.length).padStart(2)} date:${String(d.date.length).padStart(2)} tag:${d.tagSlug || '-'}${d.tappa ? ` tappa:${d.tappa.numero}/${d.tappa.totale}` : ''}`)
  }
}

if (soloArtista) {
  const x = [...perArtista.values()].find(v => v.id.slug === soloArtista || v.id.chiave === soloArtista)
  if (!x) { console.log(`Nessun artista con slug "${soloArtista}". Disponibili: ${[...perArtista.values()].map(v => v.id.slug).join(', ')}`); process.exit(1) }
  const e = x.eventi.find(ev => !ev.passato) ?? x.eventi[0]
  const d = datiArtista(e, { maxArticoli: 9999, maxGallerie: 9999 })
  console.log(`\n=== ${d.nome} (slug ${d.slug}, pagina tag: ${d.tagSlug || 'nessuna'}) — scheda di riferimento: ${e.slug}`)
  console.log(`Titoli degli eventi: ${[...x.titoli].join(' | ')}`)
  console.log(`Tour: ${d.tour ? JSON.stringify(d.tour) : '-'}   Tappa: ${d.tappa ? `${d.tappa.numero}/${d.tappa.totale}, in Svizzera ${d.tappa.inSvizzera}, unica CH ${d.tappa.unicaInSvizzera}, prec ${d.tappa.precedente?.citta || '-'}, succ ${d.tappa.successiva?.citta || '-'}` : '-'}`)
  console.log(`\nArticoli (${d.articoliTotale}):`)
  for (const a of d.articoli) console.log(`  ${a.date?.slice(0, 10)}  ${a.title}   [${(a.tags || []).slice(0, 4).map(t => t.name).join(', ')}]`)
  console.log(`\nGallerie (${d.gallerie.length}):`)
  for (const g of d.gallerie) console.log(`  ${g.date?.slice(0, 10)}  ${g.count} foto  ${g.title}`)
  console.log(`\nDate (${d.date.length}):`)
  for (const r of d.date) console.log(`  ${r.data} ${r.ora || '     '} ${r.corrente ? '>' : ' '} ${pad(r.citta, 18)} ${pad(r.venue || '-', 22)} ${pad(r.paese || '?', 14)} ${r.stato.padEnd(10)} ${r.fonte.padEnd(11)} ${r.tour || ''}`)
  process.exit(0)
}

// ── Riepilogo per artista ─────────────────────────────────────────────────────
const elenco = [...perArtista.values()].sort((a, b) => b.d.articoliTotale - a.d.articoliTotale || a.id.nome.localeCompare(b.id.nome))
console.log(`\n=== ${elenco.length} artisti distinti (per nome ricavato) ===`)
console.log(`${pad('nome', 34)} ev  art  gal  date  titoli diversi nel calendario`)
for (const x of elenco) {
  console.log(`${pad(x.id.nome, 34)} ${String(x.eventi.length).padStart(2)} ${String(x.d.articoliTotale).padStart(4)} ${String(x.d.gallerie.length).padStart(4)} ${String(x.d.date.length).padStart(5)}  ${[...x.titoli].length > 1 ? [...x.titoli].join(' | ') : ''}`)
  if (conTitoli) for (const a of datiArtista(x.eventi[0], { maxArticoli: 9999 }).articoli) console.log(`      ${a.date?.slice(0, 10)}  ${a.title}`)
}

// ── Da guardare con occhio critico ────────────────────────────────────────────
const unaParola = n => n.trim().split(/\s+/).length === 1
console.log('\n=== DA GUARDARE ===')
console.log('\n1) Nome di una parola con articoli collegati (rischio omonimi): titoli trovati')
for (const x of elenco.filter(v => unaParola(v.id.nome) && v.d.articoliTotale > 0)) {
  const d = datiArtista(x.eventi[0], { maxArticoli: 6 })
  console.log(`  ${x.id.nome} (${d.articoliTotale})`)
  for (const a of d.articoli) console.log(`      - ${a.title}`)
}
console.log(`\n2) Troppi articoli (> ${MOLTI}): controllare che il nome non sia troppo generico`)
for (const x of elenco.filter(v => v.d.articoliTotale > MOLTI)) console.log(`  ${x.id.nome}: ${x.d.articoliTotale}`)
console.log('\n3) Nessun articolo (eventi futuri, con almeno un concerto/spettacolo): normale per i debutti, sospetto per nomi noti')
for (const x of elenco.filter(v => v.d.articoliTotale === 0 && v.eventi.some(e => !e.passato))) console.log(`  ${x.id.nome}  [${[...new Set(x.eventi.map(e => e.category || '-'))].join(', ')}]`)
console.log('\n4) Titoli che non sono un artista (categorie non musicali/spettacolo): nome ricavato')
const NON_ARTISTA = /degust|party|festa|conferenz|festival/i
for (const x of elenco.filter(v => v.eventi.some(e => NON_ARTISTA.test(e.category || '')))) console.log(`  ${pad(x.id.nome, 40)} [${[...new Set(x.eventi.map(e => e.category || '-'))].join(', ')}] art:${x.d.articoliTotale}`)
console.log('\n5) Nome ricavato diverso dal titolo (controllare i tagli)')
for (const x of elenco) for (const t of x.titoli) if (t !== x.id.nome) console.log(`  ${pad(t, 62)} -> ${x.id.nome}`)
console.log('\n6) Artisti con piu\' di una data in calendario (tabella "Prossime date" non banale)')
for (const x of elenco.filter(v => v.d.date.length > 1)) {
  const paesi = [...new Set(x.d.date.map(r => r.paese || '?'))]
  console.log(`  ${pad(x.id.nome, 34)} ${String(x.d.date.length).padStart(2)} date, paesi: ${paesi.join(', ')}`)
}
