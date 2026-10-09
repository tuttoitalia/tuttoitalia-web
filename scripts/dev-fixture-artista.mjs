// Fixture SOLO LOCALE per provare la scheda evento "stile Base44" (artista, tappa, tour,
// tabella "Prossime date") senza aspettare il gestionale. NON va mai committata.
//
//   node scripts/dev-fixture-artista.mjs            applica la fixture
//   node scripts/dev-fixture-artista.mjs --restore  rimette tutto com'era (git checkout dei soli file toccati,
//                                                   cancellazione dei file di prova nuovi), ma solo dei file
//                                                   che sono ancora quelli scritti dalla fixture
//
// Cosa fa:
//  a) content/eventi.json: Afterhours (afterhours-zurigo-2027-01-26) riceve headerImage (la foto d'artista
//     di Base44, a ritaglio 2:1) e ogni evento senza `locandina` la riceve uguale a `image`, cosi' si vedono
//     insieme foto d'artista e locandina. Lo stesso per le locandine in content/eventi-archivio.json.
//  b) content/artisti.json e content/artisti-date.json con dati FINTI (tour, venue e biglietti "di PROVA",
//     domini .test), pensati per far vedere ogni caso grafico:
//       Afterhours      tour con descrizione, unica data svizzera (Zurigo, la scheda del sito: la riga del
//                       gestionale si fonde con lei), 3 date in Italia, una sold out, una annullata,
//                       una data di un ALTRO tour, una senza paese, date nel resto del mondo, una gia' passata
//       Eros Ramazzotti la tabella lunga (30 date del calendario + righe finte in Italia e nel mondo)
//
// Il guard: rifiuta di partire se i file da modificare hanno gia' modifiche non committate (potrebbero
// essere lavoro di un'altra chat) o se artisti*.json esistono e non sono una fixture.
// Il --restore tocca un file solo se e' identico a quello scritto dalla fixture (impronta salvata in
// .git/fixture-artista.json al momento dell'applicazione): se nel frattempo c'e' stato un export vero
// (node scripts/export-eventi.mjs) o qualcuno ha modificato il file, lo salta e lo dice.
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'
import { execFileSync } from 'child_process'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const C = f => path.join(ROOT, 'content', f)
const REL = f => `content/${f}`
const MARCA = 'fixture.test' // dominio .test: segna i dati finti nei file artisti*.json

const FILE_TOCCATI = ['eventi.json', 'eventi-archivio.json']
const FILE_NUOVI = ['artisti.json', 'artisti-date.json']

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' })
const modificato = f => git('status', '--porcelain', '--', REL(f)).trim() !== ''
const tracciato = f => git('ls-files', '--', REL(f)).trim() !== ''
const impronta = f => crypto.createHash('sha256').update(fs.readFileSync(C(f))).digest('hex')
// nella cartella git: mai tracciato, mai committato
const REGISTRO = path.resolve(ROOT, git('rev-parse', '--git-dir').trim(), 'fixture-artista.json')
const leggiRegistro = () => { try { return JSON.parse(fs.readFileSync(REGISTRO, 'utf8')) } catch { return {} } }

// ── --restore ────────────────────────────────────────────────────────────────
if (process.argv.includes('--restore')) {
  const registro = leggiRegistro()
  const saltati = []
  // e' ancora il file scritto dalla fixture? Senza registro (fixture applicata da una versione
  // precedente dello script) si riconoscono solo i dati finti di artisti*.json, dal dominio .test.
  const eDellaFixture = f => {
    if (registro[f]) return impronta(f) === registro[f]
    return FILE_NUOVI.includes(f) && !tracciato(f) && fs.readFileSync(C(f), 'utf8').includes(MARCA)
  }
  for (const f of [...FILE_TOCCATI, ...FILE_NUOVI]) {
    if (!fs.existsSync(C(f))) { delete registro[f]; continue }
    if (FILE_TOCCATI.includes(f) && !modificato(f)) { delete registro[f]; continue }
    if (FILE_NUOVI.includes(f) && tracciato(f) && !modificato(f)) { delete registro[f]; continue }
    if (!eDellaFixture(f)) { saltati.push(f); continue }
    if (tracciato(f)) { git('checkout', '--', REL(f)); console.log(`ripristinato  ${REL(f)}`) }
    else { fs.unlinkSync(C(f)); console.log(`cancellato    ${REL(f)} (era solo di prova)`) }
    delete registro[f]
  }
  for (const f of saltati) console.warn(`SALTATO       ${REL(f)}: non e' piu' quello scritto dalla fixture (export vero o modifica a mano?), non lo tocco`)
  if (Object.keys(registro).length) fs.writeFileSync(REGISTRO, JSON.stringify(registro))
  else fs.rmSync(REGISTRO, { force: true })
  console.log(saltati.length ? 'Fixture rimossa, tranne i file saltati.' : 'Fixture rimossa.')
  process.exit(saltati.length ? 2 : 0)
}

// ── guard ────────────────────────────────────────────────────────────────────
for (const f of FILE_TOCCATI) {
  if (modificato(f)) { console.error(`${REL(f)} ha gia' modifiche non committate: non lo tocco. Fai prima --restore se sono della fixture.`); process.exit(1) }
}
for (const f of FILE_NUOVI) {
  if (fs.existsSync(C(f))) {
    const txt = fs.readFileSync(C(f), 'utf8').trim()
    if (txt && txt !== '[]' && !txt.includes(MARCA)) { console.error(`${REL(f)} esiste e non e' una fixture (dati veri dal gestionale?): non lo sovrascrivo.`); process.exit(1) }
  }
}

// ── a) eventi ─────────────────────────────────────────────────────────────────
const HEADER_AFTERHOURS = 'https://base44.app/api/apps/68a9ba7aca1c41671ec956fb/files/mp/public/68a9ba7aca1c41671ec956fb/7c01a3540_Afterhours-eventi-zurigo.jpg'
const scrivi = (f, dati) => fs.writeFileSync(C(f), JSON.stringify(dati, null, 0), 'utf-8') // stesso formato di export-eventi.mjs
let conHeader = 0, conLocandina = 0
for (const f of FILE_TOCCATI) {
  const lista = JSON.parse(fs.readFileSync(C(f), 'utf8'))
  for (const e of lista) {
    if (!e.locandina && e.image) { e.locandina = e.image; conLocandina++ }
    if (e.slug === 'afterhours-zurigo-2027-01-26') { e.headerImage = HEADER_AFTERHOURS; conHeader++ }
  }
  scrivi(f, lista)
}
console.log(`eventi: headerImage a ${conHeader} evento (Afterhours), locandina impostata su ${conLocandina} eventi`)

// ── b) artisti e date finti ───────────────────────────────────────────────────
const artisti = [
  {
    slug: 'afterhours', nome: 'Afterhours', alias: ['After Hours'],
    sitoWeb: `https://${MARCA}/afterhours`,
    tourCorrente: 'Quello che non c\'è - Tour 2027 [DATI DI PROVA]',
    tourDescrizione: 'TESTO DI PROVA: quarant\'anni di carriera e venticinque dall\'album che li ha consacrati. Questo paragrafo e\' finto e serve solo a provare l\'impaginazione del box tour.',
  },
  {
    slug: 'eros-ramazzotti', nome: 'Eros Ramazzotti', alias: ['Eros'],
    sitoWeb: `https://${MARCA}/eros`,
    tourCorrente: 'Una Storia Importante World Tour [DATI DI PROVA]',
    tourDescrizione: null,
  },
]

const T = 'Quello che non c\'è - Tour 2027 [DATI DI PROVA]'
const riga = (artista, data, citta, paese, extra = {}) => ({
  artista, data, ora: '21:00', citta, venue: 'Sala di PROVA', paese, tour: T,
  ticketUrl: `https://${MARCA}/biglietti/${data}-${citta.toLowerCase().replace(/[^a-z]+/g, '-')}`,
  stato: 'confermata', fonte: 'auto', ...extra,
})
const date = [
  // Afterhours
  riga('afterhours', '2020-01-01', 'Data Passata', 'Italia'),                                                  // gia' passata: la libreria la scarta
  riga('afterhours', '2027-01-20', 'Milano', 'Italia', { venue: 'Alcatraz (PROVA)' }),
  riga('afterhours', '2027-01-22', 'Roma', 'Italia', { fonte: 'manuale' }),
  riga('afterhours', '2027-01-24', 'Torino', 'Italia', { stato: 'sold_out' }),                                 // sold out
  riga('afterhours', '2027-01-26', 'Zürich', 'Svizzera', { venue: 'Volkshaus', fonte: 'manuale' }),            // stessa data+citta' della scheda del sito: si fonde (arricchisce tour e biglietti)
  riga('afterhours', '2027-01-30', 'Bologna', 'Italia', { stato: 'annullata' }),                               // annullata
  riga('afterhours', '2027-02-04', 'Parigi', null),                                                            // senza paese: la libreria lo ricava dalla citta'
  riga('afterhours', '2027-02-08', 'Berlin', 'Germania'),
  riga('afterhours', '2027-02-10', 'London', 'Regno Unito', { tour: 'Altro Tour [DATI DI PROVA]' }),           // un altro tour: non conta nella tappa
  riga('afterhours', '2027-03-01', 'New York', 'USA', { ora: null }),                                          // paese scritto "USA", senza ora
  // Eros Ramazzotti: righe finte che si aggiungono alle 30 del calendario
  riga('eros-ramazzotti', '2026-11-03', 'Roma', 'Italia', { tour: 'Una Storia Importante World Tour [DATI DI PROVA]' }),
  riga('eros-ramazzotti', '2026-12-05', 'Milano', 'Italia', { tour: null, stato: 'sold_out' }),
  riga('eros-ramazzotti', '2027-03-20', 'Tokyo', 'Giappone', { tour: null }),
  riga('eros-ramazzotti', '2028-03-04', 'Zurich', 'Svizzera', { venue: 'Hallenstadion', tour: 'Una Storia Importante World Tour [DATI DI PROVA]' }), // fusa con la data del sito
]
scrivi('artisti.json', artisti)
scrivi('artisti-date.json', date)
fs.writeFileSync(REGISTRO, JSON.stringify(Object.fromEntries([...FILE_TOCCATI, ...FILE_NUOVI].map(f => [f, impronta(f)]))))
console.log(`artisti: ${artisti.length} artisti finti, ${date.length} date finte (dati di PROVA, domini .test)`)
console.log('\nFixture attiva. NON COMMITTARE: prima del commit lancia  node scripts/dev-fixture-artista.mjs --restore')
