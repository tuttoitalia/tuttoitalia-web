// Prove delle parti PURE dei concorsi lato sito, senza browser e senza build:
//   node scripts/test-concorsi-sito.mjs
// Controlla: la lista delle colonne pubbliche (export, tipi del gestionale e GRANT del SQL devono coincidere), l'archivio
// storico di Base44 (lettura difensiva, unione senza doppioni, nessun dato personale), le funzioni di orario del modulo e
// lib/concorsi.ts (normalizzazione, fasi, concorsi datati, totale dei concorsi svolti, ordinamento).
//
// Node 24 legge i file .ts togliendo i tipi; un piccolo "resolve hook" qui sotto risolve gli import con l'alias @/ e senza
// estensione come fa Next. Per provare le prove stesse (mutazioni): CONCORSI_RADICE=<copia del sito> node scripts/test-concorsi-sito.mjs
// fa girare tutto su una copia dei sorgenti in cui si e' rotto di proposito qualcosa: le prove devono fallire.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'

const QUI = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(process.env.CONCORSI_RADICE || path.join(QUI, '..'))
const PLATFORM = process.env.CONCORSI_PLATFORM || 'C:/Claude Code/repos/tuttoitalia-platform'

const hooks = `
import path from 'node:path'
import fs from 'node:fs'
import { pathToFileURL, fileURLToPath } from 'node:url'
const ROOT = ${JSON.stringify(ROOT)}
const prova = f => { for (const e of ['', '.ts', '.tsx', '/index.ts']) { const p = f + e; if (fs.existsSync(p) && fs.statSync(p).isFile()) return p } return null }
export async function resolve(specifier, context, next) {
  let file = null
  if (specifier.startsWith('@/')) file = prova(path.join(ROOT, specifier.slice(2)))
  else if (/^\\.{1,2}\\//.test(specifier) && context.parentURL && context.parentURL.startsWith('file:')) file = prova(path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier))
  return next(file ? pathToFileURL(file).href : specifier, context)
}`
register('data:text/javascript,' + encodeURIComponent(hooks))

let prove = 0
const prova = (nome, f) => {
  try { f(); prove++ } catch (e) { console.error(`FALLITA  ${nome}\n         ${String(e.message).split('\n').join('\n         ')}`); process.exitCode = 1 }
}
const importa = (rel, v = '') => import(pathToFileURL(path.join(ROOT, rel)).href + v)

// ── 1. le colonne pubbliche: export del sito = tipi del gestionale = GRANT del SQL ──────────────────────────────
const elencoDa = (testo, inizio, fine) => {
  const i = testo.indexOf(inizio)
  if (i < 0) throw new Error(`non trovo "${inizio}"`)
  const j = testo.indexOf(fine, i + inizio.length)
  return [...testo.slice(i + inizio.length, j).matchAll(/'?\b([a-z_0-9]+)\b'?\s*,?/g)].map(m => m[1]).filter(x => x)
}
const exportJs = fs.readFileSync(path.join(ROOT, 'scripts/export-concorsi.mjs'), 'utf8')
const colExport = elencoDa(exportJs, 'const COLONNE_CONCORSI = [', ']')
const tipiPlat = path.join(PLATFORM, 'src/lib/concorsi/tipi.ts')
const sqlPlat = path.join(PLATFORM, 'supabase/migrations/create_concorsi.sql')
if (fs.existsSync(tipiPlat) && fs.existsSync(sqlPlat)) {
  const colTipi = elencoDa(fs.readFileSync(tipiPlat, 'utf8'), 'COLONNE_PUBBLICHE_CONCORSI = [', '] as const')
  const sql = fs.readFileSync(sqlPlat, 'utf8')
  const colSql = elencoDa(sql, 'grant select (', ')\n  on public.concorsi to anon')
  prova('colonne: export = COLONNE_PUBBLICHE_CONCORSI (nomi e ordine)', () => assert.deepEqual(colExport, colTipi))
  prova('colonne: export = GRANT select del SQL (nomi e ordine)', () => assert.deepEqual(colExport, colSql))
  prova('colonne: quiz_a_passi e datato ci sono', () => { assert.ok(colExport.includes('quiz_a_passi')); assert.ok(colExport.includes('datato')) })
  prova('colonne: nessuna colonna privata', () => { for (const k of ['risposte_corrette', 'base44_id', 'creato_da', 'sondaggio_ids']) assert.ok(!colExport.includes(k), k) })
} else console.warn('(salto il confronto con il gestionale: repo non trovato in ' + PLATFORM + ')')

// ── 2. archivio storico: funzioni pure ───────────────────────────────────────────────────────────────────────────
const S = await importa('components/concorsi/storico.ts')

prova('normalizzaTitolo', () => {
  assert.equal(S.normalizzaTitolo('Film: La Grazia'), 'film la grazia')
  assert.equal(S.normalizzaTitolo('  FILM   la grazia! '), 'film la grazia')
  assert.equal(S.normalizzaTitolo("Vinci biglietti per l'Italiana in Algeri"), 'vinci biglietti per l italiana in algeri')
  assert.equal(S.normalizzaTitolo('Café Zürich & Co.'), 'cafe zurich e co')
  assert.equal(S.normalizzaTitolo(null), '')
  assert.notEqual(S.normalizzaTitolo('Nek'), S.normalizzaTitolo('Nek Berna'))
})

const voce = (o = {}) => ({ slug: 'ligabue', titolo: 'Ligabue', dataEvento: '2026-05-16', venue: 'The Hall', citta: 'Zurigo', paese: 'Svizzera', premi: [{ ordine: 1, descrizione: '3x2 biglietti' }], vincitori: ['Monika P.'], immagine: '/concorsi/storico/ligabue.jpg', larghezza: 819, altezza: 390, ...o })

prova('leggiVociStorico: scarta il rotto, ripulisce il resto', () => {
  const v = S.leggiVociStorico([
    voce(), voce(),                                            // duplicato per slug
    { slug: 'senza-titolo' }, { titolo: 'Senza slug' }, null, 'x', 5,
    voce({ slug: 'Slug Strano' }),                              // slug non valido
    voce({ slug: 'img-esterna', immagine: 'https://evil.test/x.jpg' }),
    voce({ slug: 'img-doppio-slash', immagine: '//evil.test/x.jpg' }),
    voce({ slug: 'img-su', immagine: '/concorsi/../../segreto.jpg' }),
    voce({ slug: 'data-rotta', dataEvento: '16/05/2026' }),
    voce({ slug: 'vincitori-vuoti', vincitori: ['', '  ', 'Anna B.', 3] }),
  ])
  assert.deepEqual(v.map(x => x.slug), ['ligabue', 'img-esterna', 'img-doppio-slash', 'img-su', 'data-rotta', 'vincitori-vuoti'])
  assert.equal(v[1].immagine, null); assert.equal(v[2].immagine, null); assert.equal(v[3].immagine, null)
  assert.equal(v[0].immagine, '/concorsi/storico/ligabue.jpg')
  assert.equal(v[4].dataEvento, null)
  assert.deepEqual(v[5].vincitori, ['Anna B.'])
  assert.deepEqual(S.leggiVociStorico(null), []); assert.deepEqual(S.leggiVociStorico({}), [])
})

prova('voceComeConcorso: concorso concluso, datato, senza dati personali', () => {
  const c = S.voceComeConcorso(voce())
  assert.equal(c.stato, 'estratto'); assert.equal(c.datato, true); assert.equal(c.storico, true)
  assert.equal(c.usa_quiz, false); assert.equal(c.quiz_a_passi, false)
  assert.equal(c.id, 'storico-ligabue'); assert.equal(c.tipo, 'Concerto'); assert.equal(c.luogo, 'Zurigo')
  assert.deepEqual(c.vincitori_pubblici, [{ nome: 'Monika P.', premio: '' }])
  assert.equal(c.immagine_larghezza, 819)
  assert.equal(c.premi[0].vincitori, 1, 'il numero di vincitori per premio non e noto: non si inventa')
  assert.equal(S.voceComeConcorso(voce({ titolo: 'Film: La Grazia', venue: null })).tipo, 'Cinema')
  assert.equal(S.voceComeConcorso(voce({ titolo: 'Marco Mengoni Nuovo CD Atlantico', venue: null })).tipo, 'CD')
  assert.equal(S.voceComeConcorso(voce({ titolo: 'Del Piero al Charity', venue: null })).tipo, 'Altro')
  assert.equal(S.voceComeConcorso(voce(), 'altro-slug').slug, 'altro-slug')
})

const gest = (o = {}) => ({ ...S.voceComeConcorso(voce()), id: 'g1', slug: 'ligabue', datato: false, storico: undefined, ...o })
const slugs = l => l.map(c => c.slug)

prova('unisciStorico: stesso titolo e stessa data = vince il gestionale', () => {
  const r = S.unisciStorico([gest({ data_evento: '2026-05-16' })], [voce()])
  assert.deepEqual(slugs(r), ['ligabue']); assert.equal(r[0].id, 'g1')
})
prova('unisciStorico: titolo con altre maiuscole, accenti o punteggiatura = lo stesso', () => {
  const r = S.unisciStorico([gest({ titolo: 'LIGABUE!', data_evento: '2026-05-16' })], [voce()])
  assert.deepEqual(slugs(r), ['ligabue'])
})
prova('unisciStorico: titolo uguale e date diverse = due concorsi', () => {
  const r = S.unisciStorico([gest({ slug: 'ligabue-2027', data_evento: '2027-05-16' })], [voce()])
  assert.deepEqual(slugs(r).sort(), ['ligabue', 'ligabue-2027'])
})
prova('unisciStorico: titolo diverso = due concorsi', () => {
  const r = S.unisciStorico([gest({ slug: 'altro', titolo: 'Ligabue Roma', data_evento: '2026-05-16' })], [voce()])
  assert.deepEqual(slugs(r).sort(), ['altro', 'ligabue'])
})
prova('unisciStorico: la voce senza data si abbina per solo titolo', () => {
  const r = S.unisciStorico([gest({ data_evento: '2026-05-16' })], [voce({ dataEvento: null })])
  assert.deepEqual(slugs(r), ['ligabue'])
})
prova('unisciStorico: il gestionale senza data si abbina per solo titolo', () => {
  const r = S.unisciStorico([gest({ data_evento: null })], [voce()])
  assert.deepEqual(slugs(r), ['ligabue'])
})
prova('unisciStorico: un concorso del gestionale assorbe UNA sola voce', () => {
  // due serate dello stesso artista nell'archivio, una sola importata (senza data): l'altra deve restare
  const v1 = voce({ slug: 'pucci-15', titolo: 'Andrea Pucci', dataEvento: '2025-09-15' })
  const v2 = voce({ slug: 'pucci-16', titolo: 'Andrea Pucci', dataEvento: '2025-09-16' })
  const r = S.unisciStorico([gest({ slug: 'andrea-pucci', titolo: 'Andrea Pucci', data_evento: null })], [v1, v2])
  assert.equal(r.length, 2)
  assert.deepEqual(slugs(r).filter(x => x.startsWith('pucci')).length, 1)
})
prova('unisciStorico: con le date uguali si toglie la serata giusta, non la prima', () => {
  const v1 = voce({ slug: 'pucci-15', titolo: 'Andrea Pucci', dataEvento: '2025-09-15' })
  const v2 = voce({ slug: 'pucci-16', titolo: 'Andrea Pucci', dataEvento: '2025-09-16' })
  const r = S.unisciStorico([gest({ slug: 'andrea-pucci-16', titolo: 'Andrea Pucci', data_evento: '2025-09-16' })], [v1, v2])
  assert.deepEqual(slugs(r).sort(), ['andrea-pucci-16', 'pucci-15'])
})
prova('unisciStorico: stesso indirizzo di un altro concorso = la voce prende -storico, mai due pagine uguali', () => {
  const r = S.unisciStorico([gest({ slug: 'ligabue', titolo: 'Ligabue Roma', data_evento: '2027-01-01' })], [voce()])
  assert.deepEqual(slugs(r), ['ligabue', 'ligabue-storico'])
  const r2 = S.unisciStorico([gest({ slug: 'ligabue', titolo: 'X', data_evento: null }), gest({ id: 'g2', slug: 'ligabue-storico', titolo: 'Y', data_evento: null })], [voce()])
  assert.deepEqual(slugs(r2), ['ligabue', 'ligabue-storico'], 'se anche -storico e occupato la voce cade')
  assert.equal(new Set(slugs(r2)).size, r2.length)
})
prova('unisciStorico: senza gestionale tutto l archivio, con il gestionale prima', () => {
  const r = S.unisciStorico([], [voce(), voce({ slug: 'nek', titolo: 'Nek' })])
  assert.deepEqual(slugs(r), ['ligabue', 'nek'])
  const g = gest({ slug: 'nuovo', titolo: 'Nuovo', data_evento: null })
  assert.deepEqual(slugs(S.unisciStorico([g], [voce()])), ['nuovo', 'ligabue'])
  assert.deepEqual(S.unisciStorico([g], []), [g])
})

// ── 3. l'archivio vero (content/concorsi-storico.json) ───────────────────────────────────────────────────────────
const F = await importa('components/concorsi/formato.ts')
const grezzo = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/concorsi-storico.json'), 'utf8'))
const archivio = S.leggiVociStorico(grezzo)
prova('archivio vero: 28 concorsi, 104 vincitori, nessuna voce persa nella lettura', () => {
  assert.equal(grezzo.length, 28); assert.equal(archivio.length, 28)
  assert.equal(archivio.reduce((n, v) => n + v.vincitori.length, 0), 104)
})
prova('archivio vero: nessuna email e nessun telefono, nomi gia abbreviati', () => {
  const testo = JSON.stringify(grezzo)
  assert.ok(!/@/.test(testo), 'una @ nel file')
  assert.ok(!/\d{5,}/.test(testo.replace(/"(larghezza|altezza)":\s*\d+/g, '').replace(/\d{4}-\d{2}-\d{2}/g, '')), 'una sequenza di cifre lunga come un telefono')
  for (const v of archivio) for (const nome of v.vincitori) assert.ok(F.nomeVincitoreSicuro(nome), `nome non mostrabile: ${nome}`)
})
prova('archivio vero: una parola sola solo se e un nome di battesimo noto, mai un cognome intero', () => {
  // la pagina promette "solo il nome e l'iniziale del cognome": una parola sola non si puo' abbreviare, quindi ogni voce fatta cosi'
  // deve essere elencata qui a mano (e controllata da una persona)
  const soloNome = new Set(['Alice', 'Partecipante'])
  const tutti = archivio.flatMap(v => v.vincitori)
  for (const n of tutti.filter(x => x.trim().split(/\s+/).length === 1)) assert.ok(soloNome.has(n), `vincitore di una parola sola non riconosciuto come nome: "${n}" (un cognome intero? correggi il JSON)`)
  assert.ok(!tutti.includes('Genovese'), 'il cognome intero "Genovese" non deve comparire')
  assert.equal(tutti.length, 104, 'il numero dei vincitori non cambia')
})
prova('archivio vero: ogni immagine esiste in public/ ed e locale', () => {
  for (const v of archivio) {
    if (!v.immagine) continue
    assert.ok(v.immagine.startsWith('/concorsi/storico/'), v.immagine)
    assert.ok(fs.existsSync(path.join(ROOT, 'public', v.immagine)), `manca il file ${v.immagine}`)
  }
})
prova('archivio vero: quattro senza data, quattro con immagine piccola', () => {
  assert.equal(archivio.filter(v => !v.dataEvento).length, 4)
  assert.equal(archivio.filter(v => v.larghezza != null && v.larghezza < F.LARGHEZZA_IMMAGINE_PICCOLA).length, 4)
  assert.equal(new Set(archivio.map(v => v.slug)).size, 28, 'indirizzi tutti diversi')
})

// ── 3b. nomi dei vincitori: il sito non si fida e non mostra mai un cognome intero, un'email o un telefono ──────────
prova('nomeVincitoreSicuro: abbreviato resta, nome intero si riduce, email e telefoni cadono', () => {
  assert.equal(F.nomeVincitoreSicuro('Laura F.'), 'Laura F.')
  assert.equal(F.nomeVincitoreSicuro('Maria Camilla R.'), 'Maria Camilla R.', 'due nomi e iniziale: gia abbreviato')
  assert.equal(F.nomeVincitoreSicuro('  Laura   Ferrari '), 'Laura F.', 'cognome intero: ridotto all iniziale')
  assert.equal(F.nomeVincitoreSicuro('Maria Camilla Rossi'), 'Maria R.')
  assert.equal(F.nomeVincitoreSicuro('laura.ferrari@example.com'), null, 'email')
  assert.equal(F.nomeVincitoreSicuro('0791234567'), null, 'telefono senza spazi')
  assert.equal(F.nomeVincitoreSicuro('079 123 45 67'), null, 'telefono con spazi')
  assert.equal(F.nomeVincitoreSicuro('Alice'), 'Alice', 'una parola sola, come nell archivio di Base44')
  assert.equal(F.nomeVincitoreSicuro('   '), null); assert.equal(F.nomeVincitoreSicuro(null), null); assert.equal(F.nomeVincitoreSicuro(undefined), null)
})
prova('vincitoriMostrabili: toglie le righe non mostrabili e ripulisce il premio', () => {
  const r = F.vincitoriMostrabili([{ nome: 'Laura Ferrari', premio: ' 1x biglietti ' }, { nome: 'a@b.ch', premio: 'x' }, { nome: '', premio: 'y' }, null, { nome: 'Test C.' }])
  assert.deepEqual(r, [{ nome: 'Laura F.', premio: '1x biglietti' }, { nome: 'Test C.', premio: '' }])
  assert.deepEqual(F.vincitoriMostrabili(null), []); assert.deepEqual(F.vincitoriMostrabili(undefined), [])
})

// ── 4. orari del modulo (pausa di 6 ore, quiz fermo) ─────────────────────────────────────────────────────────────
prova('fmtOraSempre: ora di Zurigo, anche a mezzanotte', () => {
  assert.equal(F.fmtOraSempre('2026-10-22T10:30:00.000Z'), '12:30')           // ora legale
  assert.equal(F.fmtOraSempre('2026-11-10T11:00:00.000Z'), '12:00')           // ora solare
  assert.equal(F.fmtOraSempre('2026-10-21T22:00:00.000Z'), '00:00')           // mezzanotte di Zurigo: fmtOra la tace, qui no
  assert.equal(F.fmtOra('2026-10-21T22:00:00.000Z'), '')
  assert.equal(F.fmtOraSempre('2026-10-25T01:30:00.000Z'), '02:30')           // dopo il cambio all'ora solare (25.10.2026)
  assert.equal(F.fmtOraSempre('boh'), ''); assert.equal(F.fmtOraSempre(null), '')
})
prova('eFuturo', () => {
  const ora = new Date('2026-10-22T10:00:00Z')
  assert.equal(F.eFuturo('2026-10-22T10:00:01Z', ora), true)
  assert.equal(F.eFuturo('2026-10-22T10:00:00Z', ora), false, 'adesso non e futuro')
  assert.equal(F.eFuturo('2026-10-22T09:59:59Z', ora), false)
  assert.equal(F.eFuturo('', ora), false); assert.equal(F.eFuturo(undefined, ora), false); assert.equal(F.eFuturo('boh', ora), false)
})
prova('fmtQuando: oggi, domani, altro giorno (giorno di Zurigo, non di UTC)', () => {
  const adesso = new Date('2026-10-22T08:00:00Z') // 10:00 a Zurigo
  assert.equal(F.fmtQuando('2026-10-22T16:45:00Z', 'it', adesso), 'oggi alle 18:45')
  assert.equal(F.fmtQuando('2026-10-23T00:10:00Z', 'it', adesso), 'domani alle 02:10')
  assert.equal(F.fmtQuando('2026-10-24T10:30:00Z', 'it', adesso), 'sabato 24 ottobre 2026 alle 12:30')
  // le 23:30 di Zurigo del 22: mezz'ora dopo e gia il 23 a Zurigo anche se in UTC e ancora il 22
  const tardi = new Date('2026-10-22T21:30:00Z')
  assert.equal(F.fmtQuando('2026-10-22T22:30:00Z', 'it', tardi), 'domani alle 00:30')
  assert.equal(F.fmtQuando('2026-10-22T21:45:00Z', 'it', tardi), 'oggi alle 23:45')
  // a cavallo del mese e dell'anno
  assert.equal(F.fmtQuando('2027-01-01T08:00:00Z', 'it', new Date('2026-12-31T20:00:00Z')), 'domani alle 09:00')
  assert.equal(F.fmtQuando('2026-10-22T16:45:00Z', 'de', adesso), 'heute um 18:45 Uhr')
  assert.equal(F.fmtQuando('2026-10-23T00:10:00Z', 'fr', adesso), 'demain à 02:10')
  assert.equal(F.fmtQuando('2026-10-22T16:45:00Z', 'en', adesso), 'today at 18:45')
  assert.equal(F.fmtQuando('boh', 'it', adesso), '')
})

// ── 5. lib/concorsi.ts su un contenuto costruito qui ─────────────────────────────────────────────────────────────
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'concorsi-sito-'))
fs.mkdirSync(path.join(tmp, 'content'))
const adesso = new Date('2026-10-11T10:00:00Z')
const ISO = (g, h = 12) => new Date(Date.UTC(2026, 9, 11 + g, h)).toISOString()
const riga = (o) => ({
  id: 'id-' + o.slug, titolo: 'T ' + o.slug, sottotitolo: null, tipo: 'Concerto', descrizione: null, immagine_url: null, galleria_urls: [],
  evento_id: null, luogo: 'Zurigo', venue: null, paese: 'Svizzera', data_evento: null, data_inizio: ISO(-3), data_fine: ISO(5), data_estrazione: ISO(6),
  premi: [], usa_quiz: false, domande: [], sondaggio: [], termini_id: null, eta_minima: 18, paesi_ammessi: [], stato: 'pubblicato',
  seo_title: null, seo_description: null, seo_keywords: [], traduzioni: {}, vincitori_pubblici: [], pubblicato_at: null, updated_at: null, ...o,
})
const dom = (id, extra = {}) => ({ id, testo: 'D ' + id, opzioni: ['a', 'b'], ...extra })
const contenuto = [
  riga({ slug: 'attivo', usa_quiz: true, quiz_a_passi: true, domande: [dom('q1'), dom('q2', { obbligatoria: false })], tipo: '', sondaggio: [
    { id: 's1', testo: 'S1', tipo: 'scelta', opzioni: ['x'], obbligatoria: true, introduzione: '  Descrizione del sondaggio  ' }, { id: 's2', testo: 'S2', tipo: 'testo', opzioni: [], introduzione: '   ' },
    { id: 's3', testo: 'S3', tipo: 'multipla', opzioni: ['x', 'y'], obbligatoria: 'si' }, { id: 's4', testo: 'S4', tipo: 'scelta', opzioni: [] },
  ] }),
  riga({ slug: 'quiz-senza-domande', usa_quiz: true, quiz_a_passi: true, domande: [] }),
  riga({ slug: 'quiz-a-passi-senza-quiz', usa_quiz: false, quiz_a_passi: true, domande: [dom('q1')] }),
  riga({ slug: 'datato-pubblicato', datato: true, stato: 'pubblicato', data_fine: ISO(-399), data_estrazione: ISO(-60), data_evento: '2026-08-12', vincitori_pubblici: [{ nome: 'Test C.', premio: '' }, { nome: 'a@b.ch', premio: '' }, { nome: 'Prova Pippo', premio: '' }] }),
  riga({ slug: 'estratto', stato: 'estratto', data_estrazione: ISO(-7), vincitori_pubblici: [{ nome: 'Esempio E.', premio: '' }] }),
  riga({ slug: 'chiuso-da-estrarre', stato: 'chiuso', data_fine: ISO(-2), data_estrazione: ISO(3), vincitori_pubblici: [{ nome: 'Non Contare', premio: '' }] }),
  riga({ slug: 'scaduto', stato: 'pubblicato', data_fine: ISO(-1), data_estrazione: ISO(1) }),
  riga({ slug: 'futuro', data_inizio: ISO(20), data_fine: ISO(30), data_estrazione: ISO(31) }),
  riga({ slug: 'senza-data-term', stato: 'estratto', data_inizio: null, data_fine: null, data_estrazione: null }),
  // opzioni del quiz con spazi ai bordi (come in un concorso importato da Base44): devono restare identiche, quelle vuote cadono
  riga({ slug: 'opzioni-con-spazi', stato: 'chiuso', data_fine: ISO(-2), data_estrazione: ISO(3), usa_quiz: true, domande: [dom('q1', { opzioni: ['Sette ', ' Otto', '', '   ', 7, null, 'Nove'] })] }),
  riga({ slug: 'bozza', stato: 'bozza' }), riga({ slug: 'attivo' }), { slug: 'rotto' },
  // lo stesso concorso dell'archivio ("Nek", 2026-04-11): deve far sparire la voce storica
  riga({ slug: 'nek', titolo: 'Nek', stato: 'estratto', data_evento: '2026-04-11', data_estrazione: ISO(-170), vincitori_pubblici: [{ nome: 'Laura C.', premio: '' }] }),
]
fs.writeFileSync(path.join(tmp, 'content/concorsi.json'), JSON.stringify(contenuto))
fs.writeFileSync(path.join(tmp, 'content/concorsi-termini.json'), JSON.stringify([
  { id: 't-vecchio', titolo: 'Vecchi', contenuto: '<p>v1</p>', lingua: 'it', versione: 1 }, { id: 't-nuovo', titolo: 'Nuovi', contenuto: '<p>v2</p><script>x</script>', lingua: 'it', versione: 2 },
]))
fs.copyFileSync(path.join(ROOT, 'content/concorsi-storico.json'), path.join(tmp, 'content/concorsi-storico.json'))
const cwdPrima = process.cwd()
process.chdir(tmp)   // lib/concorsi.ts legge content/ dalla cartella corrente
const L = await importa('lib/concorsi.ts', '?v=1')
process.chdir(cwdPrima)

const per = slug => L.concorsoBySlug(slug)
prova('lib/concorsi: scarta bozze, righe rotte e indirizzi doppi', () => {
  assert.equal(per('bozza'), undefined); assert.equal(per('rotto'), undefined)
  assert.equal(L.tuttiConcorsi().filter(c => c.slug === 'attivo').length, 1)
})
prova('lib/concorsi: tipo predefinito Concerto', () => assert.equal(per('attivo').tipo, 'Concerto'))
prova('lib/concorsi: il quiz a passi esiste solo con quiz e domande', () => {
  const a = per('attivo')
  assert.equal(a.usa_quiz, true); assert.equal(a.quiz_a_passi, true)
  assert.equal(per('quiz-senza-domande').usa_quiz, false); assert.equal(per('quiz-senza-domande').quiz_a_passi, false)
  assert.equal(per('quiz-a-passi-senza-quiz').quiz_a_passi, false)
  assert.equal(per('nek').quiz_a_passi, false)
})
prova('lib/concorsi: obbligatoria del quiz (predefinita si) e del sondaggio (solo se vero)', () => {
  const a = per('attivo')
  assert.deepEqual(a.domande.map(d => d.obbligatoria), [true, false])
  assert.deepEqual(a.sondaggio.map(d => d.obbligatoria), [true, false, false], 'solo il vero boolean conta; la domanda senza opzioni cade')
  assert.equal(a.sondaggio[0].introduzione, 'Descrizione del sondaggio', 'la descrizione del sondaggio resta, ripulita')
  assert.equal('introduzione' in a.sondaggio[1], false, 'una descrizione vuota non diventa un campo')
})
prova('lib/concorsi: le opzioni del quiz restano identiche al JSON (niente trim), solo le vuote cadono', () => {
  // il gestionale confronta la risposta sul testo ESATTO: se il sito tagliasse gli spazi, "Sette " non si potrebbe mai scegliere
  assert.deepEqual(per('opzioni-con-spazi').domande[0].opzioni, ['Sette ', ' Otto', 'Nove'])
  assert.deepEqual(per('attivo').domande[0].opzioni, ['a', 'b'])
})
prova('lib/concorsi: faseConcorso', () => {
  assert.equal(L.faseConcorso(per('attivo'), adesso), 'aperto')
  assert.equal(L.faseConcorso(per('futuro'), adesso), 'non_ancora')
  assert.equal(L.faseConcorso(per('scaduto'), adesso), 'scaduto')
  assert.equal(L.faseConcorso(per('chiuso-da-estrarre'), adesso), 'chiuso')
  assert.equal(L.faseConcorso(per('estratto'), adesso), 'estratto')
  assert.equal(L.faseConcorso(per('datato-pubblicato'), adesso), 'estratto', 'datato = concluso anche se il gestionale lo lascia pubblicato')
  assert.equal(L.faseConcorso({ ...per('datato-pubblicato'), data_fine: ISO(5) }, adesso), 'estratto', 'e anche con le date nel futuro')
  assert.equal(L.eAttivo(per('datato-pubblicato'), adesso), false)
})
prova('lib/concorsi: concorsiAttivi e concorsiTerminati', () => {
  assert.deepEqual(L.concorsiAttivi(adesso).map(c => c.slug), ['attivo', 'quiz-a-passi-senza-quiz', 'quiz-senza-domande', 'futuro'])
  const term = L.concorsiTerminati(adesso).map(c => c.slug)
  assert.ok(term.includes('datato-pubblicato') && term.includes('scaduto') && term.includes('chiuso-da-estrarre'))
  assert.ok(!term.includes('attivo'))
  // senza nessuna data in fondo; il resto dal piu' recente
  const ultimi = term.slice(-6)
  assert.equal(term.indexOf('senza-data-term') > term.indexOf('nek'), true)
  assert.ok(term.indexOf('estratto') < term.indexOf('datato-pubblicato'), 'estratto (7 giorni fa) prima del datato (60 giorni fa)')
  void ultimi
})
prova('lib/concorsi: titoloPagina distingue le serate omonime con la data, il resto resta com e', () => {
  // le due serate di Andrea Pucci dell'archivio: stesso titolo, date diverse
  const p15 = L.concorsoBySlug('andrea-pucci-2025-09-15'), p16 = L.concorsoBySlug('andrea-pucci-2025-09-16')
  assert.ok(p15 && p16, 'le due serate esistono nell archivio')
  assert.equal(L.titoloPagina(p15), 'Andrea Pucci (15 settembre 2025)')
  assert.equal(L.titoloPagina(p16), 'Andrea Pucci (16 settembre 2025)')
  assert.notEqual(L.titoloPagina(p15), L.titoloPagina(p16))
  // un titolo unico non cambia
  assert.equal(L.titoloPagina(L.concorsoBySlug('ligabue')), 'Ligabue')
  assert.equal(L.titoloPagina(L.concorsoBySlug('ligabue-zurigo')), 'Ligabue Zurigo')
  // il titolo SEO scritto a mano vince sempre
  assert.equal(L.titoloPagina({ ...p15, seo_title: 'Titolo scritto a mano' }), 'Titolo scritto a mano')
  // senza data non si inventa niente
  assert.equal(L.titoloPagina({ ...p15, data_evento: null }), 'Andrea Pucci')
  // ogni pagina dell'archivio ha un titolo diverso dalle altre
  const titoli = L.tuttiConcorsi().filter(c => c.storico).map(c => L.titoloPagina(c))
  assert.equal(new Set(titoli).size, titoli.length, 'nessun titolo ripetuto fra le pagine dell archivio')
})
prova('lib/concorsi: archivio storico unito, senza doppioni', () => {
  const tutti = L.tuttiConcorsi()
  const nek = tutti.filter(c => c.titolo === 'Nek')
  assert.equal(nek.length, 1, 'Nek: una sola voce'); assert.equal(nek[0].storico, undefined, 'vince il gestionale')
  assert.equal(tutti.filter(c => c.storico).length, 27, 'le altre 27 voci dell archivio restano')
  assert.equal(new Set(tutti.map(c => c.slug)).size, tutti.length, 'indirizzi tutti diversi')
  const voceStorica = tutti.find(c => c.slug === 'ligabue')
  assert.ok(voceStorica && voceStorica.datato && L.faseConcorso(voceStorica, adesso) === 'estratto')
})
prova('lib/concorsi: riepilogoSvolti conta i soli conclusi e i soli nomi mostrabili', () => {
  const r = L.riepilogoSvolti(adesso)
  // gestionale: datato-pubblicato (Test C. + Prova P. = 2; l'email non conta), estratto (1), senza-data-term (0), nek (1) = 4 concorsi, 4 vincitori
  // archivio: 27 voci. Nek e' dentro entrambi: 27 + 4 = 31 concorsi; vincitori archivio 104 - 3 (Nek) = 101, piu' 4 = 105
  assert.equal(r.concorsi, 31)
  assert.equal(r.vincitori, 105)
  // non conta: chiuso da estrarre, scaduto, attivo, futuro
  const senzaArchivio = L.tuttiConcorsi().filter(c => !c.storico && L.faseConcorso(c, adesso) === 'estratto').map(c => c.slug).sort()
  assert.deepEqual(senzaArchivio, ['datato-pubblicato', 'estratto', 'nek', 'senza-data-term'])
})
// Il totale che si legge in /concorsi nel giorno dello spegnimento di Base44: solo l'archivio, nessun concorso del gestionale
fs.mkdirSync(path.join(tmp, 'solo-archivio/content'), { recursive: true })
fs.writeFileSync(path.join(tmp, 'solo-archivio/content/concorsi.json'), '[]')
fs.writeFileSync(path.join(tmp, 'solo-archivio/content/concorsi-termini.json'), '[]')
fs.copyFileSync(path.join(ROOT, 'content/concorsi-storico.json'), path.join(tmp, 'solo-archivio/content/concorsi-storico.json'))
process.chdir(path.join(tmp, 'solo-archivio'))
const L2 = await importa('lib/concorsi.ts', '?v=2')
process.chdir(cwdPrima)
prova('lib/concorsi: con il solo archivio il totale e 28 concorsi svolti e 104 vincitori, nessun concorso in corso', () => {
  assert.deepEqual(L2.riepilogoSvolti(adesso), { concorsi: 28, vincitori: 104 })
  assert.equal(L2.concorsiAttivi(adesso).length, 0)
  assert.equal(L2.concorsiTerminati(adesso).length, 28)
})
prova('lib/concorsi: termini con id, scelti e ripuliti', () => {
  const t = L.terminiDelConcorso(per('attivo'))
  assert.equal(t.id, 't-nuovo'); assert.ok(!t.contenuto.includes('<script'))
  assert.equal(L.terminiDelConcorso({ ...per('attivo'), termini_id: 't-vecchio' }).id, 't-vecchio')
})
prova('lib/concorsi: nessuna voce dell archivio mostra email o telefono', () => {
  const testo = JSON.stringify(L.tuttiConcorsi().filter(c => c.storico))
  assert.ok(!/@/.test(testo))
})

// ── 6. quiz a passi e modulo: gli errori del gestionale che cambiano la schermata ───────────────────────────────────
prova('quiz a passi: i codici che il quiz passa al modulo sono tutti e soli quelli che daServer sa gestire', () => {
  // un codice che il modulo non sa tradurre in una schermata non deve mai finire li' (resterebbe muto): il quiz lo mostra da se'
  const modulo = fs.readFileSync(path.join(ROOT, 'components/concorsi/FormPartecipazione.tsx'), 'utf8')
  const quiz = fs.readFileSync(path.join(ROOT, 'components/concorsi/QuizAPassi.tsx'), 'utf8')
  const inizio = modulo.indexOf('const daServer = useCallback'), fine = modulo.indexOf('default: carica()', inizio)
  assert.ok(inizio > 0 && fine > inizio, 'non trovo daServer')
  const gestiti = [...modulo.slice(inizio, fine).matchAll(/case '([a-z_]+)'/g)].map(m => m[1]).sort()
  const elenco = /const CODICI_SCHERMATA = \[([^\]]*)\]/.exec(quiz)
  assert.ok(elenco, 'non trovo CODICI_SCHERMATA')
  const passati = [...elenco[1].matchAll(/'([a-z_]+)'/g)].map(x => x[1]).sort()
  assert.deepEqual(passati, gestiti)
  assert.ok(!passati.includes('risposte_mancanti'), 'risposte_mancanti si mostra nel quiz, non va al modulo')
  assert.match(quiz, /errore === 'risposte_mancanti'\) setErrore\(T\.qzNonDisponibile\)/, 'risposte_mancanti ha un messaggio')
})

// ── 7. pagine dei concorsi da togliere dal server (concorso tornato in bozza o archiviato) ────────────────────────────────
{
  const { pagineDaTogliere, PAGINE_CONCORSI } = await import(pathToFileURL(path.join(ROOT, 'scripts/pagine-da-togliere.mjs')).href)
  const fileDi = slug => [`concorsi/${slug}.html`, `concorsi/${slug}.txt`, `concorsi/${slug}/__next._full.txt`, `concorsi/${slug}/__next._head.txt`, `concorsi/${slug}/__next.concorsi/${slug}/__PAGE__.txt`]
  const ELENCO = ['concorsi.html', 'concorsi.txt', 'concorsi/__next._full.txt', 'concorsi/__next._index.txt', 'concorsi/__next.concorsi.txt', 'concorsi/__next.concorsi/__PAGE__.txt']
  const manifest = (...liste) => Object.fromEntries(liste.flat().map(p => [p, 'h']))
  const ALTRI = ['index.html', 'eventi.html', 'news/un-articolo.html', 'rubrica/cultura/pagina/2.html', 'rubrica/cultura/pagina/2.txt', 'rubrica/cultura/pagina/2/__next._full.txt']

  prova('pagine-da-togliere: quali percorsi sono pagine di concorso', () => {
    for (const p of fileDi('del-piero-contro-ronaldinho')) assert.ok(PAGINE_CONCORSI.test(p), p)
    for (const p of [...ELENCO, ...ALTRI, 'concorsi-extra.html', 'evento/concorsi/x.html', 'news/concorsi/x.html']) assert.ok(!PAGINE_CONCORSI.test(p), `${p} non e' una pagina di concorso`)
  })
  prova('pagine-da-togliere: un concorso riportato in bozza o archiviato perde la pagina dal server', () => {
    const online = manifest(ELENCO, ALTRI, fileDi('concorso-vivo'), fileDi('concorso-in-bozza'))
    const nuovo = manifest(ELENCO, ALTRI, fileDi('concorso-vivo'))
    const r = pagineDaTogliere(nuovo, online)
    assert.deepEqual([...r.elenco].sort(), fileDi('concorso-in-bozza').sort(), 'tutti e solo i file di quel concorso')
    assert.equal(r.sospese, 0)
    assert.deepEqual([...r.riprova].sort(), fileDi('concorso-in-bozza').sort(), 'e si riprova una volta al deploy dopo')
    // al deploy dopo (tolti dal manifest online) le pendenti vengono riprovate una volta e poi dimenticate
    const dopo = pagineDaTogliere(nuovo, manifest(ELENCO, ALTRI, fileDi('concorso-vivo')), r.riprova)
    assert.deepEqual([...dopo.elenco].sort(), fileDi('concorso-in-bozza').sort())
    assert.deepEqual(dopo.riprova, [])
  })
  prova('pagine-da-togliere: l\'elenco dei concorsi, gli articoli e il resto del sito non si toccano mai', () => {
    const online = manifest(ELENCO, ALTRI, fileDi('concorso-vivo'), fileDi('altro'))
    const r = pagineDaTogliere(manifest(fileDi('concorso-vivo')), online)   // build molto ridotta: tutto il resto "sparisce"
    assert.ok(r.elenco.every(p => PAGINE_CONCORSI.test(p) || /^rubrica\/[^/]+\/pagina(\/|\.)/.test(p)), 'solo pagine di concorso o archivio rubriche')
    for (const p of [...ELENCO, 'index.html', 'eventi.html', 'news/un-articolo.html']) assert.ok(!r.elenco.includes(p), `${p} resta`)
  })
  prova('pagine-da-togliere: una build senza nessun concorso vero (esportazione fallita) non toglie le loro pagine', () => {
    const online = manifest(ELENCO, ALTRI, fileDi('concorso-uno'), fileDi('concorso-due'), fileDi('concorso-tre'))
    // l'esportazione fallisce: array vuoto, l'export statico vuole almeno un percorso e genera il segnaposto
    const vuota = manifest(ELENCO, ALTRI, fileDi('nessun-concorso'))
    const r = pagineDaTogliere(vuota, online)
    assert.deepEqual(r.elenco.filter(p => PAGINE_CONCORSI.test(p)), [], 'niente da cancellare dei concorsi')
    assert.equal(r.sospese, 15, 'le 15 pagine protette sono contate come sospese')
    assert.equal(r.riprova.filter(p => PAGINE_CONCORSI.test(p)).length, 15, 'e annotate per il giro dopo')
    // senza nemmeno il segnaposto, stesso risultato
    assert.deepEqual(pagineDaTogliere(manifest(ELENCO, ALTRI), online).elenco.filter(p => PAGINE_CONCORSI.test(p)), [])
    // appena la build ha almeno un concorso vero, quelli spariti si tolgono
    const sana = pagineDaTogliere(manifest(ELENCO, ALTRI, fileDi('concorso-uno')), online)
    assert.equal(sana.elenco.filter(p => PAGINE_CONCORSI.test(p)).length, 10, 'due concorsi spariti = 10 file')
    // il segnaposto da solo non conta come concorso vero, ma un archivio rubriche sparito si toglie lo stesso
    const conRubrica = pagineDaTogliere(vuota, manifest(ELENCO, ALTRI, ['rubrica/cultura/pagina/3.html'], fileDi('concorso-uno')))
    assert.deepEqual(conRubrica.elenco, ['rubrica/cultura/pagina/3.html'], 'l\'archivio rubriche segue la regola di sempre (si toglie), i concorsi restano')
    assert.equal(conRubrica.sospese, 5)
  })
  prova('pagine-da-togliere: la rete di sicurezza della soglia vale anche per i concorsi', () => {
    // 40 concorsi online (200 file), la build ne ha solo 1: oltre la soglia si sospende tutto
    const online = manifest(ELENCO, Array.from({ length: 40 }, (_, i) => fileDi(`c${i}`)).flat())
    const r = pagineDaTogliere(manifest(ELENCO, fileDi('c0')), online)
    assert.deepEqual(r.elenco, [])
    assert.ok(r.sospese >= 190)
  })
  prova('pagina del concorso: il modulo c\'e\' anche per un concorso chiuso a mano (si riapre senza ricostruire) e resta nascosto finche\' e\' chiuso', () => {
    const pag = fs.readFileSync(path.join(ROOT, 'app/concorsi/[slug]/page.tsx'), 'utf8')
    assert.match(pag, /const conModulo = \(c\.stato === 'pubblicato' \|\| c\.stato === 'chiuso'\) && !c\.datato/)
    assert.match(pag, /<SoloSeRiaperto slug=\{c\.slug\} attivo=\{c\.stato === 'chiuso'\}>[\s\S]*id="partecipa"[\s\S]*<\/SoloSeRiaperto>/, 'la sezione del modulo e\' dentro SoloSeRiaperto')
    const live = fs.readFileSync(path.join(ROOT, 'components/concorsi/StatoLive.tsx'), 'utf8')
    assert.match(live, /export function SoloSeRiaperto\(\{ slug, attivo, children \}/)
    assert.match(live, /live === 'aperto' \|\| live === 'non_ancora' \? <>\{children\}<\/> : null/, 'compare solo se il gestionale dice aperto o in apertura')
  })
  prova('elenco /concorsi: le card usano lo stato vivo (badge e pulsante), tranne l\'archivio gia\' estratto', () => {
    const card = fs.readFileSync(path.join(ROOT, 'components/concorsi/CardConcorso.tsx'), 'utf8')
    assert.match(card, /<BadgeFaseLive slug=\{c\.slug\} fase=\{fase\} \/>/, 'la card dei concorsi attuali ha il badge vivo')
    assert.match(card, /<PulsanteCardLive slug=\{c\.slug\} fase=\{fase\}/, 'e il pulsante vivo')
    assert.match(card, /fase === 'estratto' \? <BadgeFase fase=\{fase\} \/> : <BadgeFaseLive/, 'l\'estratto e\' definitivo: nessuna richiesta per le decine di voci dell\'archivio')
    assert.ok(!/const testoPulsante/.test(card), 'il testo del pulsante non e\' piu\' fissato al build')
    const testata = fs.readFileSync(path.join(ROOT, 'components/concorsi/TestataLive.tsx'), 'utf8')
    assert.match(testata, /from '\.\/BadgeFase'/, 'TestataLive non importa piu\' da CardConcorso (nessun giro di import)')
    assert.ok(!/from '\.\/TestataLive'/.test(fs.readFileSync(path.join(ROOT, 'components/concorsi/BadgeFase.tsx'), 'utf8')))
  })
  prova('pagine-da-togliere: solo-cambiati.mjs usa davvero questa funzione e la scrive in da-eliminare.txt', () => {
    const s = fs.readFileSync(path.join(ROOT, 'scripts/solo-cambiati.mjs'), 'utf8')
    assert.match(s, /import \{ pagineDaTogliere \} from '\.\/pagine-da-togliere\.mjs'/)
    assert.match(s, /da-eliminare\.txt/)
    assert.match(s, /pagineDaTogliere\(nuovo, online\.file/)
  })
}

fs.rmSync(tmp, { recursive: true, force: true })
console.log(process.exitCode ? `\n${prove} prove passate, ALCUNE FALLITE` : `${prove} prove passate`)
