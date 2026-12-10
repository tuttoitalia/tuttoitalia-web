import { RUBRICHE_PARALLELE, HOME_HREF, PUBBLICITA_HREF, type Lang } from './i18n'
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
// Tutte le pagine che esistono anche in /de /fr /en: cambiando lingua si resta sulla stessa pagina.
// Aggiunte il 21.10.2026 (prima Segnala un evento, Foto, Membri... rimandavano alla home).
const PAGINE_TRADOTTE = ['account', 'chi-siamo', 'chiedi', 'contatti', 'impressum', 'privacy', 'ricerca', 'team', 'linee-editoriali', 'lavora-con-noi', 'ultime-news', 'archivio', 'tags',
  'segnala-evento', 'foto', 'membri', 'condizioni', 'condizioni-generali', 'mercatino', 'biglietti', 'incontri', 'immobiliare', 'case-vacanza', 'alimentazione', 'beauty', 'benessere', 'sport-coni', 'media-partner']

const OFFERTE_GUIDA: Record<Lang, string> = {
  it: '/guida-ristoranti/offerte', de: '/de/restaurantfuehrer/angebote', fr: '/fr/guide-restaurants/offres', en: '/en/restaurant-guide/offers',
}

const ISCRIZIONE_GUIDA: Record<Lang, string> = {
  it: '/guida-ristoranti/iscrizione', de: '/de/restaurantfuehrer/eintrag', fr: '/fr/guide-restaurants/inscription', en: '/en/restaurant-guide/listing',
}

const PREFISSI: Record<Lang, string> ={ it: '', de: '/de', fr: '/fr', en: '/en' }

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

  // Pubblicità: indirizzo diverso in ogni lingua (/pubblicita, /de/werbung, /fr/publicite, /en/advertising).
  if (/^(?:\/(?:de|fr|en))?\/(?:pubblicita|werbung|publicite|advertising)$/.test(p)) return PUBBLICITA_HREF[target]

  // Iscrizione dei ristoranti alla guida (10.12.2026): indirizzo diverso in ogni lingua, il ?t= resta (lo riaggiunge Header).
  if (/^(?:\/guida-ristoranti\/iscrizione|\/de\/restaurantfuehrer\/eintrag|\/fr\/guide-restaurants\/inscription|\/en\/restaurant-guide\/listing)$/.test(p)) return ISCRIZIONE_GUIDA[target]
  // Pagina «Mehr Infos» delle offerte della guida (10.12.2026).
  if (/^(?:\/guida-ristoranti\/offerte|\/de\/restaurantfuehrer\/angebote|\/fr\/guide-restaurants\/offres|\/en\/restaurant-guide\/offers)$/.test(p)) return OFFERTE_GUIDA[target]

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
  // La guida ai ristoranti (/rubrica/<slug>/guida e /guida/<citta>, solo Gastronomia) esiste in tutte e quattro
  // le lingue sotto la rubrica sorella: si va alla guida della sorella, non alla rubrica.
  if (p.startsWith('/rubrica/')) {
    const m = p.match(/^\/rubrica\/([^/]+)(\/pagina\/\d+|\/guida(?:\/[a-z]+)?)?$/)
    const slug = m?.[1]
    const riga = slug ? RUBRICHE_PARALLELE.find(r => r.it === slug || r.de === slug || r.fr === slug || r.en === slug) : undefined
    if (!riga) return casa
    if (riga[target] === slug) return p
    return m?.[2]?.startsWith('/guida') ? `/rubrica/${riga[target]}${m[2]}` : `/rubrica/${riga[target]}`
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

  // Lavoro: bacheca, sottopagine (cerco, offerta, pubblica, aziende) e singola offerta
  // (/lavoro/<slug>, tradotta al build da scripts/traduci-lavoro.mjs) esistono nelle quattro lingue.
  const lav = p.match(/^(?:\/(?:de|fr|en))?\/lavoro(\/[^/]+)?$/)
  if (lav) return `${PREFISSI[target]}/lavoro${lav[1] || ''}`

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
