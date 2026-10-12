import fs from 'fs'
import path from 'path'
import { tuttiEventi, EVENTI_BASE, type Evento } from './eventi'
import { senzaTrattinoDeep } from './senza-trattino.mjs'

// ---------------------------------------------------------------------------
// PAGINE HUB del sottosito eventi (eventi.tuttoitalia.ch)
//
// Perche' esistono: le pagine dei singoli eventi intercettano la ricerca del
// nome proprio ("Laura Pausini Zurigo"), ma la domanda con piu' volume e'
// quella generica: "concerti italiani a Zurigo", "eventi italiani in Germania",
// "opera lirica italiana in Svizzera". Senza una pagina dedicata quel traffico
// non ha dove atterrare. Gli hub sono quelle pagine, e distribuiscono i link
// verso le schede dei singoli eventi.
//
// Sono TRE tagli, tutti ricavati dai dati che abbiamo gia': citta', categoria,
// paese. Niente combinazioni citta'+categoria: sui nostri numeri farebbero
// pagine da 2-3 eventi, cioe' pagine sottili, che e' peggio di non averle.
// ---------------------------------------------------------------------------

export type HubTipo = 'citta' | 'categoria' | 'paese'
export type Hub = { tipo: HubTipo; slug: string; nome: string }

// Sotto questa soglia la pagina sarebbe sottile: non la creiamo.
export const SOGLIA_HUB = 3

export function slugifyHub(s: string): string {
  return (s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[‘’'`´]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
}

function valore(e: Evento, tipo: HubTipo): string | null {
  if (tipo === 'citta') return e.city
  if (tipo === 'categoria') return e.category
  return e.country
}

// Citta' "finte" che arrivano dall'import: valori generici che non sono luoghi.
const CITTA_ESCLUSE = new Set(['svizzera', 'italia', 'online', 'varie'])
const CATEGORIE_ESCLUSE = new Set(['altro'])

function ammesso(tipo: HubTipo, nome: string): boolean {
  const s = slugifyHub(nome)
  if (!s) return false
  if (tipo === 'citta') return !CITTA_ESCLUSE.has(s)
  if (tipo === 'categoria') return !CATEGORIE_ESCLUSE.has(s)
  return true
}

// --- Registro persistente ---------------------------------------------------
// Il calendario contiene solo eventi FUTURI: una citta' con 4 eventi oggi puo'
// averne 0 fra due mesi. Se generassimo gli hub solo dai dati correnti, quella
// pagina sparirebbe dal sito (404 su un URL che Google ha gia' indicizzato e
// che magari ha link in entrata). Il registro tiene memoria degli hub gia'
// pubblicati: la pagina resta viva, e quando e' vuota si mette in noindex e
// rimanda al calendario. Lo aggiorna `scripts/aggiorna-hub.mjs`.
const REGISTRO = path.join(process.cwd(), 'content', 'hub-eventi.json')

let _reg: Hub[] | null = null
function registro(): Hub[] {
  if (!_reg) {
    _reg = fs.existsSync(REGISTRO)
      ? (senzaTrattinoDeep(JSON.parse(fs.readFileSync(REGISTRO, 'utf-8'))) as Hub[])
      : []
  }
  return _reg
}

// Hub che i dati di oggi giustificano da soli (>= SOGLIA_HUB eventi futuri).
export function hubDaiDati(): Hub[] {
  const out: Hub[] = []
  for (const tipo of ['citta', 'categoria', 'paese'] as HubTipo[]) {
    const conta = new Map<string, { nome: string; n: number }>()
    for (const e of tuttiEventi()) {
      const v = valore(e, tipo)
      if (!v || !ammesso(tipo, v)) continue
      const slug = slugifyHub(v)
      const cur = conta.get(slug)
      if (cur) cur.n++
      else conta.set(slug, { nome: v, n: 1 })
    }
    for (const [slug, { nome, n }] of conta) {
      if (n >= SOGLIA_HUB) out.push({ tipo, slug, nome })
    }
  }
  return out
}

// Unione registro + dati correnti, senza doppioni. Ordinati per numero di
// eventi in programma (i piu' pieni per primi: e' l'ordine utile nei menu).
export function tuttiHub(tipo?: HubTipo): Hub[] {
  const mappa = new Map<string, Hub>()
  for (const h of [...registro(), ...hubDaiDati()]) {
    mappa.set(`${h.tipo}/${h.slug}`, h)
  }
  const lista = [...mappa.values()].filter(h => !tipo || h.tipo === tipo)
  return lista.sort((a, b) => {
    const d = eventiDelHub(b).length - eventiDelHub(a).length
    return d !== 0 ? d : a.nome.localeCompare(b.nome)
  })
}

export function hubBySlug(tipo: HubTipo, slug: string): Hub | undefined {
  return tuttiHub(tipo).find(h => h.slug === slug)
}

export function eventiDelHub(h: Hub): Evento[] {
  return tuttiEventi().filter(e => {
    const v = valore(e, h.tipo)
    return !!v && slugifyHub(v) === h.slug
  })
}

export const hubPath = (h: Hub) => `/eventi/${h.tipo}/${h.slug}/`
export const hubUrl = (h: Hub) => `${EVENTI_BASE}/eventi/${h.tipo}/${h.slug}/`

// --- Testi ------------------------------------------------------------------

// "in Germania" ma "negli USA", "nei Paesi Bassi".
export function inPaese(nome: string): string {
  const s = slugifyHub(nome)
  if (s === 'usa' || s === 'stati-uniti') return `negli ${nome}`
  if (s === 'paesi-bassi') return `nei ${nome}`
  return `in ${nome}`
}

// Le categorie a database sono al singolare ("Concerto"): nel titolo di una
// pagina che ne elenca decine serve il plurale, scritto in italiano corrente.
const CATEGORIA_TITOLO: Record<string, string> = {
  concerto: 'Concerti italiani',
  'opera-lirica': 'Opera lirica italiana',
  'spettacolo-comico': 'Spettacoli comici italiani',
  'festa-associazione': 'Feste delle associazioni italiane',
  festival: 'Festival italiani',
  teatro: 'Teatro italiano',
  mostra: 'Mostre italiane',
  cinema: 'Cinema italiano',
  sport: 'Sport italiano',
  gastronomia: 'Eventi gastronomici italiani',
}

export function titoloHub(h: Hub): string {
  if (h.tipo === 'citta') return `Eventi italiani a ${h.nome}`
  if (h.tipo === 'paese') return `Eventi italiani ${inPaese(h.nome)}`
  return CATEGORIA_TITOLO[h.slug] || `Eventi italiani: ${h.nome}`
}

// Titolo del <title>: aggiunge il contesto geografico alle categorie.
export function metaTitoloHub(h: Hub): string {
  if (h.tipo === 'categoria') return `${titoloHub(h)} in Svizzera: calendario e biglietti`
  return `${titoloHub(h)}: calendario, date e biglietti`
}

export function descrizioneHub(h: Hub): string {
  const ev = eventiDelHub(h)
  const dove = h.tipo === 'citta' ? `a ${h.nome}`
    : h.tipo === 'paese' ? inPaese(h.nome)
    : 'in Svizzera e nei paesi vicini'
  if (!ev.length) {
    return `${titoloHub(h)}: al momento non ci sono date in programma ${dove}. Il calendario di TuttoItalia si aggiorna ogni giorno.`
  }
  const cosa = h.tipo === 'categoria' ? titoloHub(h).toLowerCase() : 'concerti, spettacoli, feste e appuntamenti italiani'
  return `${ev.length} ${ev.length === 1 ? 'appuntamento' : 'appuntamenti'} ${dove}: ${cosa}. Date, luoghi e biglietti, aggiornati ogni giorno da TuttoItalia.`
}
