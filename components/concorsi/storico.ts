// Archivio storico dei concorsi di Base44 (content/concorsi-storico.json, file COMMITTATO e non generato):
// i 28 concorsi terminati letti dalla pagina pubblica di concorsi.tuttoitalia.ch prima dello spegnimento del
// 15.10.2026. Finche' il gestionale non li ha importati restano visibili qui, con le loro pagine /concorsi/<slug>;
// appena il gestionale ha lo stesso concorso la voce dell'archivio sparisce (niente doppioni).
//
// Solo funzioni PURE (nessun fs, nessuna importazione di valori dagli altri file): le legge lib/concorsi.ts
// e si provano da sole con scripts/test-concorsi-sito.mjs.
import type { ConcorsoPubblico, TipoConcorso } from './tipi'

/** Una voce di content/concorsi-storico.json, come l'ha scritta la lettura della pagina pubblica di Base44. */
export type VoceStorico = {
  slug: string
  titolo: string
  dataEvento: string | null           // YYYY-MM-DD, assente in quattro concorsi
  venue: string | null
  citta: string | null
  paese: string | null
  premi: { ordine: number; descrizione: string }[]
  vincitori: string[]                 // gia' abbreviati ("Laura F.")
  immagine: string | null             // percorso dentro public/ ("/concorsi/storico/<slug>.jpg")
  larghezza: number | null
  altezza: number | null
}

const testo = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null)
const numeroPositivo = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.round(v) : null)

/** Titolo per il confronto: senza accenti, minuscolo, solo lettere e cifre separate da uno spazio ("Film: La Grazia" = "film la grazia"). */
export function normalizzaTitolo(s: string | null | undefined): string {
  return (s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/&/g, ' e ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

const SLUG_VALIDO = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DATA_VALIDA = /^\d{4}-\d{2}-\d{2}$/

/** Legge il JSON dell'archivio in modo difensivo: voci senza slug o titolo valido, o duplicate, si scartano; il resto si ripulisce. */
export function leggiVociStorico(grezzo: unknown): VoceStorico[] {
  if (!Array.isArray(grezzo)) return []
  const visti = new Set<string>()
  const out: VoceStorico[] = []
  for (const x of grezzo) {
    if (!x || typeof x !== 'object') continue
    const r = x as Record<string, unknown>
    const slug = testo(r.slug), titolo = testo(r.titolo)
    if (!slug || !titolo || !SLUG_VALIDO.test(slug) || visti.has(slug)) continue
    visti.add(slug)
    const data = testo(r.dataEvento)
    // il percorso dell'immagine e' sempre locale: niente indirizzi esterni, niente "//host" o "..", che uscirebbero da public/
    const img = testo(r.immagine)
    const immagine = img && img.startsWith('/') && !img.startsWith('//') && !img.includes('..') ? img : null
    const premi = (Array.isArray(r.premi) ? r.premi : []).flatMap((p, i) => {
      const o = p as Record<string, unknown> | null
      const d = testo(o?.descrizione)
      return o && d ? [{ ordine: numeroPositivo(o.ordine) ?? i + 1, descrizione: d }] : []
    }).sort((a, b) => a.ordine - b.ordine)
    const vincitori = (Array.isArray(r.vincitori) ? r.vincitori : []).map(testo).filter((n): n is string => !!n)
    out.push({
      slug, titolo,
      dataEvento: data && DATA_VALIDA.test(data) ? data : null,
      venue: testo(r.venue), citta: testo(r.citta), paese: testo(r.paese),
      premi, vincitori, immagine,
      larghezza: numeroPositivo(r.larghezza), altezza: numeroPositivo(r.altezza),
    })
  }
  return out
}

function tipoStorico(v: VoceStorico): TipoConcorso {
  if (/^film\b/i.test(v.titolo)) return 'Cinema'
  if (/\bcd\b/i.test(v.titolo)) return 'CD'
  return v.venue ? 'Concerto' : 'Altro'
}

/** Una voce dell'archivio come concorso concluso: datato, senza modulo, con il solo elenco dei vincitori gia' abbreviato. */
export function voceComeConcorso(v: VoceStorico, slug: string = v.slug): ConcorsoPubblico {
  return {
    id: `storico-${slug}`, slug, titolo: v.titolo, sottotitolo: null,
    tipo: tipoStorico(v), descrizione: null,
    immagine_url: v.immagine, galleria_urls: [],
    evento_id: null, luogo: v.citta, venue: v.venue, paese: v.paese,
    data_evento: v.dataEvento,
    data_inizio: null, data_fine: null, data_estrazione: null,
    // il numero dei vincitori per premio non e' noto: 1, cosi' non si scrive un "(N vincitori)" inventato
    premi: v.premi.map(p => ({ ordine: p.ordine, descrizione: p.descrizione, vincitori: 1 })),
    usa_quiz: false, quiz_a_passi: false, datato: true,
    domande: [], sondaggio: [], termini_id: null, eta_minima: 18, paesi_ammessi: [],
    stato: 'estratto',
    seo_title: null, seo_description: null, seo_keywords: [], traduzioni: {},
    vincitori_pubblici: v.vincitori.map(nome => ({ nome, premio: '' })),
    pubblicato_at: null, updated_at: null,
    storico: true, immagine_larghezza: v.larghezza, immagine_altezza: v.altezza,
  }
}

/**
 * Unisce i concorsi del gestionale con l'archivio, senza doppioni. Una voce dell'archivio sparisce se il gestionale
 * ha gia' lo stesso concorso:
 *   1. stesso titolo normalizzato e stessa data dell'evento;
 *   2. altrimenti stesso titolo quando una delle due date manca.
 * Ogni concorso del gestionale "assorbe" al massimo UNA voce (due date diverse dello stesso artista, per esempio due
 * serate, restano due concorsi distinti anche se il gestionale ne ha importato uno solo), e prima si cercano gli
 * abbinamenti esatti. Se il gestionale ha gia' lo stesso slug di una voce che non e' lo stesso concorso, la voce
 * dell'archivio tiene il suo indirizzo con "-storico" in coda (se anche quello e' occupato, cade): due pagine non
 * possono avere lo stesso indirizzo.
 */
export function unisciStorico(gestionale: ConcorsoPubblico[], voci: VoceStorico[]): ConcorsoPubblico[] {
  const assorbito = new Set<string>()          // id dei concorsi del gestionale che hanno gia' assorbito una voce
  const rimosse = new Set<string>()            // slug delle voci dell'archivio gia' presenti nel gestionale
  const data = (c: ConcorsoPubblico) => (c.data_evento ? c.data_evento.slice(0, 10) : null)
  const libero = (c: ConcorsoPubblico, titolo: string) => !assorbito.has(c.id) && normalizzaTitolo(c.titolo) === titolo

  // passata 1: titolo e data uguali
  for (const v of voci) {
    if (!v.dataEvento) continue
    const t = normalizzaTitolo(v.titolo)
    const trovato = gestionale.find(c => libero(c, t) && data(c) === v.dataEvento)
    if (trovato) { assorbito.add(trovato.id); rimosse.add(v.slug) }
  }
  // passata 2: stesso titolo e una delle due date manca
  for (const v of voci) {
    if (rimosse.has(v.slug)) continue
    const t = normalizzaTitolo(v.titolo)
    const trovato = gestionale.find(c => libero(c, t) && (!v.dataEvento || !data(c)))
    if (trovato) { assorbito.add(trovato.id); rimosse.add(v.slug) }
  }

  const occupati = new Set(gestionale.map(c => c.slug))
  const storici: ConcorsoPubblico[] = []
  for (const v of voci) {
    if (rimosse.has(v.slug)) continue
    let slug = v.slug
    if (occupati.has(slug)) slug = `${v.slug}-storico`
    if (occupati.has(slug)) continue
    occupati.add(slug)
    storici.push(voceComeConcorso(v, slug))
  }
  return [...gestionale, ...storici]
}
