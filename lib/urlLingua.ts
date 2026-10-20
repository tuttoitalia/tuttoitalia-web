import { RUBRICHE_PARALLELE, HOME_HREF, type Lang } from './i18n'
import { tuttiSpeciali } from './impostazioni'
import { linguaDaPercorsoConc, BASE_CONC } from '@/components/concorsi/lingua'

/**
 * Dove porta il selettore di lingua.
 *
 * Regola: si resta dove si e', cambiando lingua. Solo se la pagina non esiste
 * nell'altra lingua si finisce sulla home, e dovrebbe capitare di rado.
 *
 *   /rubrica/politik   -> /rubrica/politica     (tabella delle rubriche sorelle)
 *   /rubrica/eventi/pagina/2 -> /rubrica/veranstaltungen (pagina 1 della sorella: vedi sotto)
 *   /news/<slug>       -> /news/<slug tradotto> (mappa appesa al documento)
 *   /speciale/<slug>   -> lo speciale con lo stesso tag nell'altra lingua
 *   /de/contatti       -> /contatti             (pagine fisse)
 *   /tag/<slug>        -> resta dov'e' (i tag sono comuni alle quattro lingue)
 */

// Pagine fisse che esistono in tutte e quattro le lingue: in italiano alla
// radice, nelle altre sotto il prefisso di lingua.
// Dal 21.10.2026 anche lavora-con-noi, ultime-news, archivio (con le pagine d'anno: un anno
// senza articoli in una lingua li' non esiste, ma succede solo per anni con 1-2 articoli) e
// l'indice /tags (le singole pagine /tags/<slug> restano comuni, vedi sotto).
const PAGINE_TRADOTTE = ['account', 'chi-siamo', 'chiedi', 'contatti', 'impressum', 'privacy', 'pubblicita', 'ricerca', 'team', 'linee-editoriali', 'lavora-con-noi', 'ultime-news', 'archivio', 'tags']

const PREFISSI: Record<Lang, string> = { it: '', de: '/de', fr: '/fr', en: '/en' }

/** Toglie il prefisso di lingua da un percorso: /de/contatti -> contatti */
function senzaPrefisso(p: string): string {
  const pulito = p.replace(/^\/(de|fr|en)(?=\/|$)/, '')
  return pulito.replace(/^\/+|\/+$/g, '')
}

/** Le altre lingue di un articolo, lasciate sul documento da <LangMark>. */
function traduzioniDalDocumento(): Record<string, string> {
  if (typeof document === 'undefined') return {}
  try { return JSON.parse(document.documentElement.dataset.traduzioni || '{}') } catch { return {} }
}

export function urlInLingua(pathname: string, target: Lang): string {
  const p = (pathname || '/').replace(/\/+$/, '') || '/'
  const casa = HOME_HREF[target]

  // Articolo: la traduzione e' appesa al documento dalla pagina stessa.
  if (p.startsWith('/news/')) {
    const altro = traduzioniDalDocumento()[target]
    return altro ? `/news/${altro}` : casa
  }

  // Rubrica: la sorella nell'altra lingua. Sotto la rubrica ci sono le pagine dell'archivio
  // (/rubrica/<slug>/pagina/<n>, n >= 2): lo slug e' il primo segmento, mai tutto il resto del
  // percorso. Le pagine n NON hanno un equivalente certo nell'altra lingua (le rubriche sorelle
  // hanno un numero diverso di notizie, quindi pagine diverse): da una pagina n si va alla
  // pagina 1 della sorella. Nella lingua in cui si e' gia' si resta dove si e', pagina n compresa.
  if (p.startsWith('/rubrica/')) {
    const m = p.match(/^\/rubrica\/([^/]+)(\/pagina\/\d+)?$/)
    const slug = m?.[1]
    const riga = slug ? RUBRICHE_PARALLELE.find(r => r.it === slug || r.de === slug || r.fr === slug || r.en === slug) : undefined
    if (!riga) return casa
    return riga[target] === slug ? p : `/rubrica/${riga[target]}`
  }

  // Speciale: quello con lo stesso tag nell'altra lingua.
  if (p.startsWith('/speciale/')) {
    const slug = p.slice('/speciale/'.length)
    const qui = tuttiSpeciali().find(s => s.slug === slug)
    const la = qui && tuttiSpeciali().find(s => s.tag === qui.tag && s.lang === target)
    return la ? `/speciale/${la.slug}` : casa
  }

  // Eventi: stessa pagina nell'altra lingua (/eventi/<slug> -> /de/eventi/<slug>), stessi slug.
  const ev = p.match(/^(?:\/(?:de|fr|en))?(\/eventi(?:\/.*)?)$/)
  if (ev) return `${PREFISSI[target]}${ev[1]}`

  // Concorsi: stesso slug, primo segmento nella lingua (/concorsi/x -> /wettbewerbe/x).
  if (linguaDaPercorsoConc(p)) return `/${BASE_CONC[target]}${p.replace(/^\/[^/]+/, '')}`

  // Lavoro: bacheca e sottopagine (cerco, offerta, pubblica, aziende) esistono nelle quattro
  // lingue. La singola offerta (/lavoro/<slug>) e' scritta in una lingua sola: si va alla
  // bacheca nell'altra lingua.
  const lav = p.match(/^(?:\/(?:de|fr|en))?\/lavoro(\/[^/]+)?$/)
  if (lav) {
    const sotto = lav[1] && ['/cerco', '/offerta', '/pubblica', '/aziende'].includes(lav[1]) ? lav[1] : ''
    return `${PREFISSI[target]}/lavoro${sotto}`
  }

  // Tag: sono comuni alle quattro lingue, si resta dove si e'.
  if (p.startsWith('/tags/')) return p

  // Pagine fisse tradotte.
  const base = senzaPrefisso(p)
  if (!base) return casa
  const primo = base.split('/')[0]
  if (PAGINE_TRADOTTE.includes(primo)) {
    const resto = base.slice(primo.length)
    return `${PREFISSI[target]}/${primo}${resto}` || casa
  }

  // Tutto il resto esiste in una lingua sola: si cambia lingua andando a casa.
  return casa
}
