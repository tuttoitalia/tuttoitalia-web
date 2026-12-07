// Traduzioni del sito fatte da una sessione Claude Code (abbonamento) invece che dall'API
// (scelta di Cirano, 07.12.2026). Si carica davanti agli script con
//   NODE_OPTIONS="--import ./lib/sessione-claude.mjs"
// e intercetta le chiamate a api.anthropic.com di traduci-eventi, traduci-lavoro,
// traduci-concorsi e gallerie-gestionale, senza toccarli:
//   TRADUZIONI_MANCANTI=<file>  ogni richiesta finisce nel file {id, istruzioni, testo};
//                               lo script la conta come errore e va avanti (niente salvato)
//   TRADUZIONI_DA=<file>        il file della sessione {"<id>": "<risposta JSON>"} fa da
//                               risposta: lo script la controlla e la salva come sempre
// Nelle sessioni cloud la chiave Supabase la mette il proxy (SUPABASE_SERVICE_ROLE_KEY=
// proxy-injected): qui si toglie l'header Authorization, che conterrebbe il segnaposto.
import fs from 'node:fs'
import crypto from 'node:crypto'

const MANCANTI = process.env.TRADUZIONI_MANCANTI
const DA = process.env.TRADUZIONI_DA
if ((MANCANTI || DA) && !process.env.ANTHROPIC_API_KEY) process.env.ANTHROPIC_API_KEY = 'sessione'

const testoDi = c => typeof c === 'string' ? c : (c || []).map(x => x.text || '').join('\n')
const originale = globalThis.fetch
let risposte = null

globalThis.fetch = async (url, opts = {}) => {
  const u = String(url)
  if (process.env.SUPABASE_SERVICE_ROLE_KEY === 'proxy-injected' && u.includes('.supabase.co/') && opts.headers && !(opts.headers instanceof Headers)) {
    const { Authorization, authorization, ...resto } = opts.headers
    opts = { ...opts, headers: resto }
  }
  if (!u.startsWith('https://api.anthropic.com/') || !(MANCANTI || DA)) return originale(url, opts)
  const b = JSON.parse(opts.body)
  const istruzioni = testoDi(b.system)
  const testo = b.messages.map(m => testoDi(m.content)).join('\n')
  const id = crypto.createHash('sha1').update(istruzioni + '\n---\n' + testo).digest('hex').slice(0, 16)
  if (MANCANTI) {
    let elenco = []
    try { elenco = JSON.parse(fs.readFileSync(MANCANTI, 'utf8')) } catch {}
    if (!elenco.some(x => x.id === id)) elenco.push({ id, istruzioni, testo })
    fs.writeFileSync(MANCANTI, JSON.stringify(elenco, null, 1))
    return new Response('elencato per la sessione Claude', { status: 503 })
  }
  risposte ??= JSON.parse(fs.readFileSync(DA, 'utf8'))
  const r = risposte[id]
  if (r == null) return new Response('non tradotto dalla sessione', { status: 404 })
  return Response.json({ stop_reason: 'end_turn', content: [{ type: 'text', text: typeof r === 'string' ? r : JSON.stringify(r) }] })
}
