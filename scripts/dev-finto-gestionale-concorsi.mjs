// Finto gestionale SOLO LOCALE per provare il modulo, il quiz a passi e le pagine dei concorsi senza il gestionale
// vero (my.tuttoitalia.ch). Risponde alle API pubbliche del contratto (tuttoitalia-platform, src/lib/concorsi/tipi.ts):
//   GET  /api/pubblico/concorsi/stato?slug=         RispostaStato (quizAPassi, quizRiprovaDopo, prossimaIscrizione, profilo, giaPartecipato)
//   POST /api/pubblico/concorsi/partecipa           RispostaPartecipa (compresi attendi_intervallo e quiz_non_superato)
//   POST /api/pubblico/concorsi/quiz/verifica       RispostaQuizVerifica
//   POST /api/pubblico/concorsi/quiz/esito          RispostaQuizEsito (gettone firmato con HMAC, valido 30 minuti)
// Gli stati dei concorsi li ricava da content/concorsi.json, cioe' dalla fixture (scripts/dev-fixture-concorsi.mjs):
// stessi slug, stesse domande. Le risposte giuste del quiz stanno SOLO qui (GIUSTE).
//
//   node scripts/dev-finto-gestionale-concorsi.mjs [porta]       (porta predefinita 4010)
//   sito in sviluppo:  NEXT_PUBLIC_ADMIN_URL=http://localhost:4010 npm run dev
//
// Il membro e' quello nel localStorage del sito (chiave "membro", vedi lib/membro.ts). Token "tok-valido" = persona di prova
// TEST CIRANO; qualunque altro token e' "non riconosciuto" (come un token scaduto). Memoria in RAM: /__reset la azzera.
//
// Comportamento "vero": una partecipazione riuscita avvia la pausa di 6 ore (per tutti i concorsi); un quiz non superato blocca
// il quiz per 30 minuti (per questo membro e concorso); il gettone del quiz si controlla davvero (firma, concorso, membro, scadenza).
// Scorciatoie e scenari, tutte con GET:
//   /__config?attesaQuizMin=0.3&intervalloMin=1&profilo=completo|vecchio|vuoto&verificaBlocca=1|0   cambia le regole (minuti anche frazionari)
//   /__stato?v=normale|gia|rete|lento|server500|json-strano|quiz-assente|quiz-no|quiz-si   cosa risponde GET stato
//   /__post?v=ok|dati|eta|paese|termini|risposte|troppe|server|gia|chiuso|nonaperto|noauth|inesistente|campi|rotta|lenta|rete|sconosciuto|
//            attendi|attendi-senza|quiz-no|quiz-no-bloccato|quiz-bloccato   cosa risponde partecipa (ok = controlli veri)
//   /__quiz?v=ok|rete|lento|server500|bloccato|noauth|mancanti|sconosciuto    cosa rispondono quiz/verifica e quiz/esito (ok = logica vera)
//   /__log (cosa e' arrivato)  ·  /__reset
// Nessun dato personale vero: tutto finto, email su example.com.
import http from 'http'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const porta = Number(process.argv[2] || 4010)
const SEGRETO = crypto.randomBytes(16).toString('hex')

/** Risposte giuste dei quiz della fixture (il sito non le ha mai). */
const GIUSTE = {
  'prova-quiz-a-passi': { q1: 'Azzurro', q2: 'Zurigo', q3: 'Sette' },
  'prova-quiz-bloccato': { q1: 'Azzurro', q2: 'Zurigo', q3: 'Sette' },
  'prova-quiz-e-sondaggio': { d1: 'Azzurro', d2: 'Zurigo', d3: 'Sette' },
  'prova-collegato-evento': { d1: 'Azzurro' },
}

const MEMBRO = { uid: 'membro-prova', email: 'test.cirano@example.com' }
const PROFILI = {
  completo: { nome: 'TEST', cognome: 'CIRANO', data_nascita: '1990-01-01', sesso: 'M', telefono: '+41 79 000 00 00', indirizzo: 'Via di Prova', numero_civico: '12a', cap: '8000', luogo: 'Zurigo', nazione: 'Svizzera' },
  // come il profilo di chi ha partecipato prima dei nuovi campi: niente sesso, niente numero civico
  vecchio: { nome: 'TEST', cognome: 'CIRANO', data_nascita: '1990-01-01', telefono: '+41 79 000 00 00', indirizzo: 'Via di Prova 12a', cap: '8000', luogo: 'Zurigo', nazione: 'Svizzera' },
}

let config, memoria, modoStato, modoPost, modoQuiz, log
const piuMin = (m, da = Date.now()) => new Date(da + m * 60_000).toISOString()
function azzera() {
  // verificaBlocca: 1 = come il gestionale vero, una risposta sbagliata in quiz/verifica chiude il tentativo (blocco subito, riprova_dopo
  // nella risposta); 0 = comportamento di Base44, si continua e il blocco arriva solo da quiz/esito
  config = { attesaQuizMin: 30, intervalloMin: 360, profilo: 'completo', verificaBlocca: 1 }
  memoria = {
    blocchi: new Map(),       // `${slug}` → ISO fino a quando il quiz e' bloccato (per il membro di prova)
    iscritti: new Set(),      // slug a cui il membro di prova ha partecipato
    ultima: 0,                // istante dell'ultima partecipazione (per la pausa fra due iscrizioni)
    // situazioni fisse della fixture, calcolate all'avvio cosi' l'orario mostrato non scivola ad ogni apertura
    fissi: { 'prova-pausa-6-ore': { prossimaIscrizione: piuMin(180) }, 'prova-quiz-bloccato': { quizRiprovaDopo: piuMin(25) } },
  }
  modoStato = 'normale'; modoPost = 'ok'; modoQuiz = 'ok'; log = []
}
azzera()

const leggiJson = (f, def) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8')) } catch { return def } }
const concorsi = () => leggiJson('concorsi.json', [])
const terminiIds = () => new Set(leggiJson('concorsi-termini.json', []).map(t => t.id))

/** Stato di iscrizione come lo calcola il gestionale: l'ora, le date e lo stato scritto. */
function statoDi(c) {
  if (!c) return 'inesistente'
  if (c.datato || c.stato === 'estratto') return 'estratto'
  if (c.stato !== 'pubblicato') return 'chiuso'
  const t = Date.now(), fine = Date.parse(c.data_fine), inizio = Date.parse(c.data_inizio)
  if (!Number.isNaN(fine) && fine <= t) return 'chiuso'
  if (!Number.isNaN(inizio) && inizio > t) return 'non_ancora'
  return 'aperto'
}

// ── gettone del quiz superato (HMAC) ──
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url')
function firma(payload) { return crypto.createHmac('sha256', SEGRETO).update(payload).digest('base64url') }
function creaGettone(slug, scadeMs) { const p = b64({ slug, uid: MEMBRO.uid, exp: scadeMs }); return `${p}.${firma(p)}` }
function gettoneValido(tok, slug) {
  if (typeof tok !== 'string') return false
  const [p, f] = tok.split('.')
  if (!p || !f || firma(p) !== f) return false
  try { const o = JSON.parse(Buffer.from(p, 'base64url').toString('utf8')); return o.slug === slug && o.uid === MEMBRO.uid && o.exp > Date.now() } catch { return false }
}

const bloccoDi = slug => {
  const fisso = memoria.fissi[slug]?.quizRiprovaDopo
  const dinamico = memoria.blocchi.get(slug)
  const att = [fisso, dinamico].filter(x => x && Date.parse(x) > Date.now()).sort().pop()
  return att || null
}
// la pausa vera e' per TUTTI i concorsi (dall'ultima iscrizione); quella "fissa" della fixture solo sul concorso che la prevede
const pausaDi = (slug) => {
  const fissa = [memoria.fissi[slug]?.prossimaIscrizione].find(x => x && Date.parse(x) > Date.now())
  const vera = memoria.ultima ? piuMin(config.intervalloMin, memoria.ultima) : null
  return [fissa, vera].filter(x => x && Date.parse(x) > Date.now()).sort().pop() || null
}

http.createServer((req, res) => {
  const u = new URL(req.url, `http://localhost:${porta}`)
  const origin = req.headers.origin
  const cors = {
    'Access-Control-Allow-Origin': origin || '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Vary': 'Origin', 'Cache-Control': 'no-store',
  }
  const json = (s, o) => { res.writeHead(s, { ...cors, 'Content-Type': 'application/json' }); res.end(typeof o === 'string' ? o : JSON.stringify(o)) }
  const html = () => { res.writeHead(200, { ...cors, 'Content-Type': 'text/html' }); res.end('<html>boh</html>') }
  if (req.method === 'OPTIONS') { log.push('OPTIONS ' + u.pathname); res.writeHead(204, cors); return res.end() }
  if (u.pathname === '/__log') return json(200, log)
  if (u.pathname === '/__reset') { azzera(); return json(200, { ok: true }) }
  if (u.pathname === '/__stato') { modoStato = u.searchParams.get('v') || 'normale'; return json(200, { modoStato }) }
  if (u.pathname === '/__post') { modoPost = u.searchParams.get('v') || 'ok'; return json(200, { modoPost }) }
  if (u.pathname === '/__quiz') { modoQuiz = u.searchParams.get('v') || 'ok'; return json(200, { modoQuiz }) }
  if (u.pathname === '/__config') {
    for (const [k, v] of u.searchParams) {
      if (k === 'profilo') config.profilo = v
      else if (k in config) config[k] = Number(v)
    }
    return json(200, config)
  }

  const token = (req.headers.authorization || '').replace(/^Bearer /, '')
  const loggato = token === 'tok-valido'
  const chi = token ? (loggato ? 'valido' : 'sconosciuto') : 'nessuno'

  // ── GET stato ──
  if (u.pathname === '/api/pubblico/concorsi/stato' && req.method === 'GET') {
    const slug = u.searchParams.get('slug') || ''
    log.push(`GET stato slug=${slug} auth=${chi}`)
    if (modoStato === 'rete') return req.socket.destroy()
    if (modoStato === 'server500') return json(500, { error: 'boom' })
    if (modoStato === 'json-strano') return json(200, { qualcosa: 'altro' })
    const c = concorsi().find(x => x.slug === slug)
    const stato = statoDi(c)
    const r = { stato, apre: stato === 'non_ancora' ? c.data_inizio : null, chiude: c?.data_fine ?? null, estrazione: c?.data_estrazione ?? null }
    if (c) {
      const quiz = c.quiz_a_passi === true
      if (modoStato === 'quiz-no') r.quizAPassi = false
      else if (modoStato === 'quiz-si') r.quizAPassi = true
      else if (modoStato !== 'quiz-assente') r.quizAPassi = quiz
    }
    if (loggato && c) {
      r.email = MEMBRO.email
      const profilo = PROFILI[config.profilo]
      if (profilo) r.profilo = profilo
      if (memoria.iscritti.has(slug) || modoStato === 'gia') r.giaPartecipato = true
      else r.giaPartecipato = false
      const pausa = pausaDi(slug); if (pausa) r.prossimaIscrizione = pausa
      const blocco = bloccoDi(slug); if (blocco) r.quizRiprovaDopo = blocco
    }
    const invia = () => json(200, r)
    return modoStato === 'lento' ? setTimeout(invia, 3000) : invia()
  }

  // ── POST: legge il corpo ──
  const percorsi = ['/api/pubblico/concorsi/partecipa', '/api/pubblico/concorsi/quiz/verifica', '/api/pubblico/concorsi/quiz/esito']
  if (req.method === 'POST' && percorsi.includes(u.pathname)) {
    let corpo = ''
    req.on('data', d => { corpo += d })
    req.on('end', () => {
      let b = null
      try { b = JSON.parse(corpo) } catch { /* corpo non JSON */ }
      const breve = u.pathname.split('/').slice(4).join('/')
      // il registro tiene il corpo intero: sono dati finti, e serve a controllare che il sito mandi i campi giusti
      log.push(`POST ${breve} auth=${chi} body=${corpo}`)
      const ko = (stato, errore, messaggio, extra = {}) => json(stato, { ok: false, errore, messaggio, ...extra })
      if (!loggato) return ko(401, 'non_autenticato', 'Accedi per continuare.')
      const slug = typeof b?.slug === 'string' ? b.slug : ''
      const c = concorsi().find(x => x.slug === slug)

      if (breve === 'partecipa') return partecipa(b, c, slug, json, ko, req, html)
      return quiz(breve, b, c, slug, json, ko, req)
    })
    return
  }
  if (u.pathname === '/api/pubblico/banner') return json(200, { banners: [] }) // il sito li chiede in ogni pagina
  json(404, { error: 'non trovato' })
}).listen(porta, () => console.log(`finto gestionale dei concorsi su http://localhost:${porta} (persona di prova: token "tok-valido")`))

// ── quiz a passi ──────────────────────────────────────────────────────────────
function quiz(quale, b, c, slug, json, ko, req) {
  const giuste = GIUSTE[slug]
  const finisci = f => (modoQuiz === 'lento' ? setTimeout(f, 2500) : f())
  if (modoQuiz === 'rete') return req.socket.destroy()
  if (modoQuiz === 'server500') return ko(500, 'errore_server', 'Errore.')
  if (modoQuiz === 'noauth') return ko(401, 'non_autenticato', 'Sessione scaduta.')
  // pagina rimasta indietro rispetto al gestionale (opzione corretta dopo l'ultima ricostruzione) e codice mai visto: il quiz deve dirlo, non tacere
  if (modoQuiz === 'mancanti') return ko(400, 'risposte_mancanti', 'Scegli una delle risposte proposte.')
  if (modoQuiz === 'sconosciuto') return ko(400, 'codice_nuovo_mai_visto', 'Messaggio del server.')
  if (!c || statoDi(c) === 'inesistente') return ko(404, 'concorso_inesistente', 'Non esiste.')
  if (statoDi(c) === 'chiuso' || statoDi(c) === 'estratto') return ko(409, 'concorso_chiuso', 'Chiuso.')
  if (statoDi(c) === 'non_ancora') return ko(409, 'concorso_non_aperto', 'Non ancora aperto.')
  if (!c.quiz_a_passi || !giuste) return ko(400, 'dati_non_validi', 'Questo concorso non ha il quiz a passi.')
  const blocco = modoQuiz === 'bloccato' ? piuMin(config.attesaQuizMin) : bloccoDi(slug)
  if (blocco) return ko(429, 'quiz_bloccato', 'Il quiz e\' bloccato.', { riprova_dopo: blocco })

  if (quale === 'quiz/verifica') {
    const { domandaId, risposta } = b || {}
    const domanda = c.domande.find(d => d.id === domandaId)
    if (!domanda || typeof risposta !== 'string' || !domanda.opzioni.includes(risposta)) return ko(400, 'dati_non_validi', 'Domanda o risposta non valida.')
    const corretta = risposta === giuste[domandaId]
    if (corretta) return finisci(() => json(200, { ok: true, corretta: true }))
    if (config.verificaBlocca) {
      // risposta sbagliata = tentativo chiuso: il blocco parte subito e la risposta giusta si rivela solo dopo averlo scritto
      const riprova = piuMin(config.attesaQuizMin)
      memoria.blocchi.set(slug, riprova)
      return finisci(() => json(200, { ok: true, corretta: false, rispostaGiusta: giuste[domandaId], riprova_dopo: riprova }))
    }
    return finisci(() => json(200, { ok: true, corretta: false, rispostaGiusta: giuste[domandaId] }))
  }
  // quiz/esito
  const date = b?.risposte && typeof b.risposte === 'object' ? b.risposte : {}
  const totale = c.domande.length
  const punteggio = c.domande.filter(d => date[d.id] === giuste[d.id]).length
  if (punteggio === totale) {
    const scade = Date.now() + 30 * 60_000
    return finisci(() => json(200, { ok: true, superato: true, punteggio, totale, token: creaGettone(slug, scade), scade: new Date(scade).toISOString() }))
  }
  const riprova = piuMin(config.attesaQuizMin)
  memoria.blocchi.set(slug, riprova)
  return finisci(() => json(200, { ok: true, superato: false, punteggio, totale, riprova_dopo: riprova }))
}

// ── partecipa ─────────────────────────────────────────────────────────────────
function partecipa(b, c, slug, json, ko, req, html) {
  const m = modoPost
  if (m === 'rete') return req.socket.destroy()
  if (m === 'lenta') return setTimeout(() => json(200, { ok: true }), 3500)
  const SCENARI = {
    dati: () => ko(400, 'dati_non_validi', 'Dati non validi.', { campi: { cognome: 'Il cognome non sembra valido.', telefono: 'Numero di telefono non riconosciuto.' } }),
    eta: () => ko(400, 'eta_minima', 'Età minima non raggiunta.'),
    paese: () => ko(400, 'paese_non_ammesso', 'Paese non ammesso.'),
    termini: () => ko(400, 'termini_non_accettati', 'Termini non accettati.'),
    risposte: () => ko(400, 'risposte_mancanti', 'Risposte mancanti.', { campi: { d2: 'Manca la risposta.' } }),
    troppe: () => ko(429, 'troppe_richieste', 'Troppe richieste.'),
    server: () => ko(500, 'errore_server', 'Errore.'),
    gia: () => ko(409, 'gia_partecipato', 'Hai già partecipato.'),
    chiuso: () => ko(409, 'concorso_chiuso', 'Chiuso.'),
    nonaperto: () => ko(409, 'concorso_non_aperto', 'Non ancora aperto.'),
    noauth: () => ko(401, 'non_autenticato', 'Sessione scaduta.'),
    inesistente: () => ko(404, 'concorso_inesistente', 'Non esiste.'),
    campi: () => ko(400, 'dati_non_validi', 'Dati non validi.', { campi: { 'dati.nome': 'Nome non valido (dal server).', 'dati.numero_civico': 'Numero civico non valido (dal server).', chiave_strana: 'Campo sconosciuto.' } }),
    rotta: () => html(),
    sconosciuto: () => ko(400, 'codice_nuovo_mai_visto', 'Messaggio del server.'),
    attendi: () => ko(429, 'attendi_intervallo', 'Devi aspettare.', { riprova_dopo: piuMin(120) }),
    'attendi-senza': () => ko(429, 'attendi_intervallo', 'Devi aspettare.'),
    'quiz-no': () => ko(400, 'quiz_non_superato', 'Quiz non superato.'),
    'quiz-no-bloccato': () => ko(400, 'quiz_non_superato', 'Quiz non superato.', { riprova_dopo: piuMin(config.attesaQuizMin) }),
    'quiz-bloccato': () => ko(429, 'quiz_bloccato', 'Quiz bloccato.', { riprova_dopo: piuMin(config.attesaQuizMin) }),
  }
  if (m !== 'ok' && SCENARI[m]) return SCENARI[m]()

  // controlli veri, come li fa il gestionale
  if (!c) return ko(404, 'concorso_inesistente', 'Non esiste.')
  const stato = statoDi(c)
  if (stato === 'non_ancora') return ko(409, 'concorso_non_aperto', 'Non ancora aperto.')
  if (stato !== 'aperto') return ko(409, 'concorso_chiuso', 'Chiuso.')
  const campi = {}
  const d = b?.dati && typeof b.dati === 'object' ? b.dati : {}
  for (const k of ['nome', 'cognome', 'data_nascita', 'sesso', 'telefono', 'indirizzo', 'numero_civico', 'cap', 'luogo', 'nazione']) {
    if (typeof d[k] !== 'string' || !d[k].trim()) campi[k] = `Campo obbligatorio: ${k}.`
  }
  if (!campi.sesso && !['F', 'M', 'altro'].includes(d.sesso)) campi.sesso = 'Sesso non valido.'
  if (!campi.telefono && !/^[0-9 +\-()/]+$/.test(d.telefono)) campi.telefono = 'Telefono non valido.'
  if (c.paesi_ammessi.length && !campi.nazione && !c.paesi_ammessi.includes(d.nazione)) campi.nazione = 'Paese non ammesso.'
  if (b?.termini !== true) campi.termini = 'Devi accettare i termini.'
  if (typeof b?.termini_id === 'string' && !terminiIds().has(b.termini_id)) campi.termini_id = 'Termini non trovati.'
  if (c.usa_quiz && !c.quiz_a_passi) {
    for (const q of c.domande) if (q.obbligatoria && !(b?.risposte && typeof b.risposte[q.id] === 'string')) campi[`risposte.${q.id}`] = 'Rispondi a questa domanda.'
  }
  for (const q of c.sondaggio) {
    const v = b?.sondaggio?.[q.id]
    const vuota = v == null || v === '' || (Array.isArray(v) && v.length === 0)
    if (q.obbligatoria === true && vuota) campi[`sondaggio.${q.id}`] = 'Risposta obbligatoria.'
  }
  if (Object.keys(campi).length) return ko(400, 'dati_non_validi', 'Controlla i campi evidenziati.', { campi })
  if (memoria.iscritti.has(slug)) return ko(409, 'gia_partecipato', 'Hai già partecipato a questo concorso.')
  const pausa = pausaDi(slug)
  if (pausa) return ko(429, 'attendi_intervallo', 'Devi aspettare prima di partecipare di nuovo.', { riprova_dopo: pausa })
  if (c.quiz_a_passi) {
    if (!gettoneValido(b?.quiz_token, slug)) return ko(400, 'quiz_non_superato', 'Il quiz non risulta superato.', bloccoDi(slug) ? { riprova_dopo: bloccoDi(slug) } : {})
  }
  memoria.iscritti.add(slug)
  memoria.ultima = Date.now()
  return json(200, { ok: true })
}
