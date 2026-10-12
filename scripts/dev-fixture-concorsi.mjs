// Fixture SOLO LOCALE per provare le pagine dei concorsi (/concorsi, /concorsi/<slug>, riquadro nella
// scheda evento) senza aspettare il gestionale. NON va mai committata.
//
//   node scripts/dev-fixture-concorsi.mjs            applica la fixture
//   node scripts/dev-fixture-concorsi.mjs --restore  toglie i file di prova (solo se sono ancora quelli scritti
//                                                    dalla fixture; se nel frattempo c'e' stato un export vero
//                                                    o una modifica a mano, li salta e lo dice)
//
// Scrive content/concorsi.json e content/concorsi-termini.json con dati FINTI e inequivocabili
// ("[PROVA]" nei titoli, id che iniziano con 00000000-0000-4000-8000, immagini SVG disegnate qui, nomi
// "Test C." / "Prova P." / "Esempio E."), uno per ogni caso grafico:
//   prova-quiz-e-sondaggio   attivo, modulo CON le domande dentro (3, una facoltativa) e sondaggio (scelta obbligatoria, multipla, testo)
//   prova-quiz-a-passi       attivo, quiz a passi (3 domande, una per schermata) poi modulo con sondaggio obbligatorio
//   prova-quiz-bloccato      quiz a passi, ma il finto gestionale dice che il quiz e' bloccato per 30 minuti
//   prova-pausa-6-ore        attivo, ma il finto gestionale dice che si e' partecipato da poco (pausa di 6 ore)
//   prova-senza-quiz         attivo senza quiz, paesi ammessi limitati e 16 anni, immagine verticale
//   prova-non-ancora-aperto  pubblicato ma con apertura fra 20 giorni
//   prova-chiuso             chiuso, estrazione ancora da fare, nessun vincitore
//   prova-estratto           estratto, con premi e vincitori
//   prova-datato-galleria    datato (concorso concluso inserito a mano), stato ancora "pubblicato", vincitori e galleria di 9 foto
//                            (una non si carica: deve sparire), immagine piccola (larghezza nota solo a caricamento avvenuto)
//   prova-scaduto            pubblicato ma con la chiusura gia' passata (scaduto all'ora del build)
//   prova-collegato-evento   attivo, collegato al primo evento futuro del calendario locale (content/eventi.json)
// Le date sono relative a quando si lancia lo script (fuso di Zurigo), quindi gli stati restano quelli giusti.
// Si accompagna a scripts/dev-finto-gestionale-concorsi.mjs, che risponde alle API (stato, partecipa, quiz) per questi stessi slug.
// L'archivio storico (content/concorsi-storico.json, i 28 concorsi di Base44) NON e' toccato: e' un file vero e committato.
//
// Il guard: rifiuta di partire se concorsi*.json esistono e non sono una fixture (dati veri dal gestionale).
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import zlib from 'zlib'
import { fileURLToPath } from 'url'
import { execFileSync } from 'child_process'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const C = f => path.join(ROOT, 'content', f)
const REL = f => `content/${f}`
const MARCA = '00000000-0000-4000-8000-' // inizio degli id finti: riconosce la fixture nei file
const FILE = ['concorsi.json', 'concorsi-termini.json']

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' })
const tracciato = f => git('ls-files', '--', REL(f)).trim() !== ''
const impronta = f => crypto.createHash('sha256').update(fs.readFileSync(C(f))).digest('hex')
const REGISTRO = path.resolve(ROOT, git('rev-parse', '--git-dir').trim(), 'fixture-concorsi.json') // dentro .git: mai committato
const leggiRegistro = () => { try { return JSON.parse(fs.readFileSync(REGISTRO, 'utf8')) } catch { return {} } }

// ── --restore ────────────────────────────────────────────────────────────────
if (process.argv.includes('--restore')) {
  const registro = leggiRegistro()
  const saltati = []
  const eDellaFixture = f => (registro[f] ? impronta(f) === registro[f] : fs.readFileSync(C(f), 'utf8').includes(MARCA))
  for (const f of FILE) {
    if (!fs.existsSync(C(f))) { delete registro[f]; continue }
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
for (const f of FILE) {
  if (!fs.existsSync(C(f))) continue
  const txt = fs.readFileSync(C(f), 'utf8').trim()
  if (txt && txt !== '[]' && !txt.includes(MARCA)) {
    console.error(`${REL(f)} esiste e non e' una fixture (dati veri dal gestionale?): non lo sovrascrivo.`)
    process.exit(1)
  }
}

// ── date relative, nel fuso di Zurigo ────────────────────────────────────────
const FUSO = 'Europe/Zurich'
function parti(ms) {
  const p = {}
  for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: FUSO, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(ms))) p[x.type] = Number(x.value)
  return p
}
/** Istante ISO (UTC) di "fra N giorni alle hh:mm" di Zurigo. */
function fra(giorni, hh = 12, mm = 0) {
  const o = parti(Date.now())
  const voluto = Date.UTC(o.year, o.month - 1, o.day + giorni, hh, mm)
  const p = parti(voluto)
  const comeUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute)
  return new Date(voluto - (comeUtc - voluto)).toISOString()
}
const giornoDi = iso => new Date(iso).toLocaleDateString('sv-SE', { timeZone: FUSO })

// ── immagini: disegnate qui, nessuna rete ────────────────────────────────────
function svg(larghezza, altezza, colori, testo) {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${larghezza}" height="${altezza}" viewBox="0 0 ${larghezza} ${altezza}">`
    + `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${colori[0]}"/><stop offset="1" stop-color="${colori[1]}"/></linearGradient></defs>`
    + `<rect width="100%" height="100%" fill="url(#g)"/>`
    + `<rect x="${larghezza * 0.08}" y="${altezza * 0.08}" width="${larghezza * 0.84}" height="${altezza * 0.84}" fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="6" stroke-dasharray="26 14"/>`
    + `<text x="50%" y="46%" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="${Math.round(Math.min(larghezza, altezza) * 0.085)}" fill="#fff">IMMAGINE DI PROVA</text>`
    + `<text x="50%" y="56%" text-anchor="middle" font-family="Arial,sans-serif" font-size="${Math.round(Math.min(larghezza, altezza) * 0.05)}" fill="#fff" fill-opacity=".9">${testo}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`
}
/** PNG a tinta unita w x h (nessuna dipendenza): la larghezza vera si legge solo quando l'immagine e' caricata (gli SVG non si controllano). */
function png(w, h, [r, g, b]) {
  const tab = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
  const crc = buf => { let c = 0xffffffff; for (const x of buf) c = tab[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
  const blocco = (tipo, dati) => {
    const t = Buffer.from(tipo), l = Buffer.alloc(4), k = Buffer.alloc(4)
    l.writeUInt32BE(dati.length); k.writeUInt32BE(crc(Buffer.concat([t, dati])))
    return Buffer.concat([l, t, dati, k])
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2
  const riga = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: w }, () => [r, g, b]).flat())])
  const grezzo = Buffer.concat(Array.from({ length: h }, () => riga))
  const file = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), blocco('IHDR', ihdr), blocco('IDAT', zlib.deflateSync(grezzo)), blocco('IEND', Buffer.alloc(0))])
  return `data:image/png;base64,${file.toString('base64')}`
}
const IMG = {
  orizzontale: svg(1200, 675, ['#0b5d8a', '#12b3a8'], '1200 x 675 (orizzontale)'),
  verticale: svg(700, 1000, ['#7a1fa2', '#e0457b'], '700 x 1000 (verticale)'),
  quadrata: svg(900, 900, ['#c9711a', '#e8b923'], '900 x 900 (quadrata)'),
  piccola: png(220, 152, [70, 110, 160]),
}

// ── evento reale del calendario locale ───────────────────────────────────────
let evento = null
try {
  // almeno fra 3 giorni: un evento di oggi puo' risultare gia' "passato" al momento del build (mezzanotte
  // di mezzo) e allora la scheda non mostrerebbe il riquadro del concorso collegato
  const dalGiorno = giornoDi(fra(3))
  evento = JSON.parse(fs.readFileSync(C('eventi.json'), 'utf8')).find(e => e.id && e.title && e.date >= dalGiorno) || null
} catch { /* nessun calendario locale: il concorso collegato resta senza evento */ }

// ── dati ─────────────────────────────────────────────────────────────────────
let n = 0
const id = () => `${MARCA}${String(++n).padStart(12, '0')}`
const idTermini = id()

const base = (o) => ({
  id: id(), sottotitolo: null, tipo: 'Concerto', descrizione: null, immagine_url: IMG.orizzontale, galleria_urls: [],
  evento_id: null, luogo: 'Zurigo', venue: 'Sala di PROVA', paese: 'Svizzera', data_evento: giornoDi(fra(40)),
  data_inizio: fra(-3, 9, 0), data_fine: fra(11, 23, 59), data_estrazione: fra(12, 12, 30),
  premi: [], usa_quiz: false, quiz_a_passi: false, datato: false, domande: [], sondaggio: [], termini_id: idTermini, eta_minima: 18, paesi_ammessi: [],
  stato: 'pubblicato', seo_title: null, seo_description: null, seo_keywords: [], traduzioni: {},
  vincitori_pubblici: [], pubblicato_at: fra(-3, 9, 0), updated_at: fra(-1, 10, 0), ...o,
})

const DESCRIZIONE = (t) => `<h1>${t}</h1><p>TESTO DI PROVA: questo paragrafo è finto &amp; serve solo a provare l&#39;impaginazione della descrizione di un concorso. Partecipa e prova a vincere due biglietti per la serata.</p>`
  + `<p>Secondo paragrafo di prova, con un <a href="https://fixture.test/link">collegamento di prova</a> e del testo in <strong>grassetto</strong>.</p>`
  + `<h2>Come funziona</h2><ul><li>Primo punto dell'elenco di prova</li><li>Secondo punto dell'elenco di prova</li><li>Terzo punto dell'elenco di prova</li></ul>`

// Le tre domande del quiz a passi. Le risposte giuste le conosce SOLO il finto gestionale (scripts/dev-finto-gestionale-concorsi.mjs):
// qui, come nel sito vero, non c'e' nessuna risposta giusta.
const QUIZ_PASSI = [
  { id: 'q1', testo: 'Domanda di prova 1: qual è il colore del cielo in una giornata serena?', opzioni: ['Azzurro', 'Verde', 'Rosso'], obbligatoria: true },
  { id: 'q2', testo: 'Domanda di prova 2: in quale città si svolge il concerto di PROVA?', opzioni: ['Zurigo', 'Ginevra', 'Lugano', 'Berna'], obbligatoria: true },
  { id: 'q3', testo: 'Domanda di prova 3: quanti sono i giorni di una settimana?', opzioni: ['Cinque', 'Sette', 'Dieci'], obbligatoria: true },
]

const concorsi = [
  base({
    slug: 'prova-quiz-e-sondaggio', titolo: '[PROVA] Vinci 2 biglietti per il Concerto di Prova (quiz e sondaggio)',
    sottotitolo: '2 BIGLIETTI PER IL CONCERTO DI PROVA', descrizione: DESCRIZIONE('[PROVA] Titolo nel testo'),
    premi: [{ ordine: 1, descrizione: '2 biglietti per il Concerto di PROVA', vincitori: 1 }, { ordine: 2, descrizione: 'Maglietta firmata (PROVA)', vincitori: 3 }],
    usa_quiz: true,
    domande: [
      { id: 'd1', testo: 'Domanda di prova 1: qual è il colore del cielo in una giornata serena?', opzioni: ['Azzurro', 'Verde', 'Rosso'], obbligatoria: true },
      { id: 'd2', testo: 'Domanda di prova 2: in quale città si svolge il concerto di PROVA?', opzioni: ['Zurigo', 'Ginevra', 'Lugano', 'Berna'], obbligatoria: true },
      { id: 'd3', testo: 'Domanda di prova 3 (facoltativa): quanti sono i giorni di una settimana?', opzioni: ['Cinque', 'Sette', 'Dieci'], obbligatoria: false },
    ],
    sondaggio: [
      { id: 's1', testo: 'Sondaggio di prova 1: come ci hai conosciuto?', tipo: 'scelta', opzioni: ['Social', 'Amici', 'Newsletter', 'Motore di ricerca'], obbligatoria: true, introduzione: 'Descrizione di PROVA del sondaggio: poche domande per conoscerci meglio.' },
      { id: 's2', testo: 'Sondaggio di prova 2: quali argomenti ti interessano?', tipo: 'multipla', opzioni: ['Musica', 'Cinema', 'Sport', 'Cucina'], obbligatoria: false },
      { id: 's3', testo: 'Sondaggio di prova 3: un suggerimento per noi?', tipo: 'testo', opzioni: [], obbligatoria: false },
    ],
    seo_title: '[PROVA] Concerto di Prova: vinci 2 biglietti', seo_description: 'Descrizione SEO di PROVA del concorso con quiz e sondaggio.',
    seo_keywords: ['prova', 'concorso di prova'],
  }),
  base({
    slug: 'prova-quiz-a-passi', titolo: '[PROVA] Vinci 2 biglietti per il Concerto di Prova (quiz a passi)',
    sottotitolo: '2 BIGLIETTI PER IL CONCERTO DI PROVA', immagine_url: IMG.quadrata, descrizione: DESCRIZIONE('[PROVA] Quiz a passi'),
    premi: [{ ordine: 1, descrizione: '2 biglietti per il Concerto di PROVA', vincitori: 1 }],
    usa_quiz: true, quiz_a_passi: true, domande: QUIZ_PASSI,
    sondaggio: [
      { id: 's1', testo: 'Sondaggio di prova 1 (obbligatoria): come ci hai conosciuto?', tipo: 'scelta', opzioni: ['Social', 'Amici', 'Newsletter'], obbligatoria: true, introduzione: 'Descrizione di PROVA di un secondo sondaggio.' },
      { id: 's2', testo: 'Sondaggio di prova 2 (facoltativa): quali argomenti ti interessano?', tipo: 'multipla', opzioni: ['Musica', 'Cinema', 'Sport'], obbligatoria: false },
    ],
  }),
  base({
    slug: 'prova-quiz-bloccato', titolo: '[PROVA] Quiz non superato: bloccato per 30 minuti',
    sottotitolo: '2 BIGLIETTI PER LO SPETTACOLO DI PROVA', immagine_url: IMG.orizzontale,
    premi: [{ ordine: 1, descrizione: '2 biglietti per lo spettacolo di PROVA', vincitori: 1 }],
    usa_quiz: true, quiz_a_passi: true, domande: QUIZ_PASSI, descrizione: DESCRIZIONE('[PROVA] Quiz bloccato'),
  }),
  base({
    slug: 'prova-pausa-6-ore', titolo: '[PROVA] Hai partecipato da poco: pausa di 6 ore',
    sottotitolo: '2 BIGLIETTI PER LA SERATA DI PROVA', immagine_url: IMG.verticale,
    premi: [{ ordine: 1, descrizione: '2 biglietti per la serata di PROVA', vincitori: 1 }], descrizione: DESCRIZIONE('[PROVA] Pausa'),
  }),
  base({
    slug: 'prova-senza-quiz', titolo: '[PROVA] Vinci i biglietti per lo Spettacolo di Prova (senza quiz)',
    sottotitolo: null, immagine_url: IMG.verticale, luogo: 'Lugano', venue: 'Teatro di PROVA',
    premi: [{ ordine: 1, descrizione: '5x2 biglietti per lo spettacolo di PROVA', vincitori: 5 }],
    eta_minima: 16, paesi_ammessi: ['Svizzera', 'Liechtenstein'], descrizione: DESCRIZIONE('[PROVA] Concorso senza quiz'),
    data_fine: fra(5, 18, 0), data_estrazione: fra(6, 10, 0),
  }),
  base({
    slug: 'prova-non-ancora-aperto', titolo: '[PROVA] Concerto di Prova: le iscrizioni apriranno presto',
    sottotitolo: '2 BIGLIETTI PER LA SERATA DI PROVA', immagine_url: IMG.quadrata, luogo: 'Basilea', venue: 'Arena di PROVA',
    premi: [{ ordine: 1, descrizione: '2 biglietti per la serata di PROVA', vincitori: 1 }],
    data_inizio: fra(20, 9, 0), data_fine: fra(30, 23, 59), data_estrazione: fra(31, 12, 0), descrizione: DESCRIZIONE('[PROVA] Non ancora aperto'),
  }),
  base({
    slug: 'prova-chiuso', titolo: '[PROVA] Partita di Prova: iscrizioni chiuse, estrazione da fare',
    sottotitolo: '2 BIGLIETTI PER LA PARTITA DI PROVA', luogo: 'Zurigo', venue: 'Stadio di PROVA',
    premi: [{ ordine: 1, descrizione: '2 biglietti per la partita di PROVA', vincitori: 1 }],
    stato: 'chiuso', data_inizio: fra(-20, 9, 0), data_fine: fra(-2, 23, 59), data_estrazione: fra(3, 12, 30), descrizione: DESCRIZIONE('[PROVA] Chiuso'),
  }),
  base({
    slug: 'prova-estratto', titolo: '[PROVA] Serata di Prova: concorso concluso con vincitori',
    sottotitolo: '5x2 BIGLIETTI PER LA SERATA DI PROVA', immagine_url: IMG.verticale, luogo: 'Berna', venue: 'Sala di PROVA',
    premi: [{ ordine: 1, descrizione: '5x2 biglietti per la serata di PROVA', vincitori: 5 }, { ordine: 2, descrizione: 'CD di PROVA', vincitori: 2 }],
    stato: 'estratto', data_inizio: fra(-30, 9, 0), data_fine: fra(-8, 23, 59), data_estrazione: fra(-7, 12, 30), data_evento: giornoDi(fra(-1)),
    vincitori_pubblici: [
      { nome: 'Test C.', premio: '1° 5x2 biglietti per la serata di PROVA' }, { nome: 'Prova P.', premio: '1° 5x2 biglietti per la serata di PROVA' },
      { nome: 'Esempio E.', premio: '2° CD di PROVA' }, { nome: 'Finto F.', premio: '2° CD di PROVA' },
    ],
    descrizione: DESCRIZIONE('[PROVA] Estratto'),
  }),
  base({
    slug: 'prova-datato-galleria', titolo: '[PROVA] Concerto di Prova: concorso concluso con galleria foto',
    sottotitolo: '5x2 BIGLIETTI PER IL CONCERTO DI PROVA', immagine_url: IMG.piccola, luogo: 'Ginevra', venue: 'Arena di PROVA',
    premi: [{ ordine: 1, descrizione: '5x2 biglietti per il concerto di PROVA', vincitori: 5 }, { ordine: 2, descrizione: 'T-shirt di PROVA', vincitori: 2 }],
    // datato = concluso a mano: il gestionale puo' lasciarlo "pubblicato", il sito non mostra comunque il modulo
    datato: true, stato: 'pubblicato', data_inizio: fra(-400, 9, 0), data_fine: fra(-399, 23, 59), data_estrazione: fra(-60, 12, 0), data_evento: giornoDi(fra(-58)),
    vincitori_pubblici: [
      { nome: 'Test C.', premio: '5x2 biglietti per il concerto di PROVA' }, { nome: 'Prova P.', premio: '5x2 biglietti per il concerto di PROVA' },
      { nome: 'Esempio E.', premio: 'T-shirt di PROVA' },
    ],
    galleria_urls: [
      svg(1200, 800, ['#0b5d8a', '#12b3a8'], 'FOTO 1 (orizzontale)'), svg(800, 1200, ['#7a1fa2', '#e0457b'], 'FOTO 2 (verticale)'),
      svg(1000, 1000, ['#c9711a', '#e8b923'], 'FOTO 3 (quadrata)'), svg(1200, 800, ['#1f6f3e', '#9ad06b'], 'FOTO 4'),
      'https://fixture.test/foto-che-non-esiste.jpg',
      svg(1200, 800, ['#4a2a8a', '#3a7ad8'], 'FOTO 5'), svg(1200, 800, ['#8a2a3a', '#d8803a'], 'FOTO 6'),
      svg(900, 1200, ['#2a6a8a', '#8ad8c8'], 'FOTO 7 (verticale)'), svg(1200, 800, ['#5a5a5a', '#c0c0c0'], 'FOTO 8'),
    ],
    descrizione: DESCRIZIONE('[PROVA] Datato con galleria'),
  }),
  base({
    slug: 'prova-scaduto', titolo: '[PROVA] Concorso scaduto ma ancora pubblicato',
    sottotitolo: '1 CD DI PROVA', tipo: 'CD', luogo: null, venue: null, immagine_url: null,
    premi: [{ ordine: 1, descrizione: '1 CD di PROVA', vincitori: 1 }],
    data_inizio: fra(-15, 9, 0), data_fine: fra(-1, 23, 59), data_estrazione: fra(1, 12, 0), descrizione: null,
  }),
  base({
    slug: 'prova-collegato-evento',
    titolo: evento ? `[PROVA] Vinci i biglietti per ${evento.title}` : '[PROVA] Concorso collegato a un evento (nessun evento nel calendario locale)',
    sottotitolo: '2 BIGLIETTI PER L\'EVENTO', immagine_url: IMG.quadrata, evento_id: evento ? evento.id : null,
    luogo: evento?.city || 'Zurigo', venue: evento?.venue || 'Sala di PROVA', data_evento: evento?.date || giornoDi(fra(40)),
    premi: [{ ordine: 1, descrizione: '2 biglietti per l\'evento', vincitori: 1 }], descrizione: DESCRIZIONE('[PROVA] Collegato a un evento'),
    usa_quiz: true, domande: [{ id: 'd1', testo: 'Domanda di prova: di che colore è il cielo sereno?', opzioni: ['Azzurro', 'Giallo'], obbligatoria: true }],
  }),
]

const termini = [{
  id: idTermini, titolo: 'Termini e condizioni di partecipazione [PROVA]', lingua: 'it', versione: 1, updated_at: fra(-30, 10, 0),
  contenuto: '<h2>1. Organizzatore</h2><p>TESTO DI PROVA: questo testo è finto e serve solo a provare la finestra dei termini e condizioni, compresa la barra di scorrimento.</p>'
    + [2, 3, 4, 5, 6, 7, 8].map(k => `<h3>${k}. Articolo di prova</h3><p>Paragrafo di prova numero ${k}. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p><ul><li>Voce di prova A</li><li>Voce di prova B</li></ul>`).join('')
    + '<p>Fine del testo di prova.</p>',
}]

const scrivi = (f, dati) => fs.writeFileSync(C(f), JSON.stringify(dati, null, 0), 'utf-8') // stesso formato di export-concorsi.mjs
fs.mkdirSync(path.join(ROOT, 'content'), { recursive: true })
scrivi('concorsi.json', concorsi)
scrivi('concorsi-termini.json', termini)
fs.writeFileSync(REGISTRO, JSON.stringify(Object.fromEntries(FILE.map(f => [f, impronta(f)]))))
console.log(`concorsi: ${concorsi.length} concorsi finti, ${termini.length} testo dei termini (dati di PROVA)`)
console.log(evento ? `collegato all'evento "${evento.title}" (${evento.date})` : 'nessun evento nel calendario locale: il concorso collegato resta senza evento')
console.log('\nFixture attiva. NON COMMITTARE: prima del commit lancia  node scripts/dev-fixture-concorsi.mjs --restore')
