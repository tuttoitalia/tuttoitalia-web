import type { Lang } from '@/lib/i18n'
import { CITTA, DISPONIBILI, ELENCHI, NOME_GUIDA, TITOLO_CITTA, type Citta, type Locale } from '@/lib/guida-citta'

// SEO e GEO della guida ristoranti (/rubrica/<slug>/guida e /rubrica/<slug>/guida/<citta>):
// descrizioni, parole chiave, dati strutturati schema.org (Restaurant, ItemList, FAQPage,
// BreadcrumbList) e le domande frequenti visibili sulle pagine di una citta. Tutto e' ricavato
// da content/ristoranti-citta.json, quindi un locale nuovo entra da solo in pagine e dati.

const SITO = 'https://www.tuttoitalia.ch'
const assoluto = (p: string) => (p.startsWith('http') ? p : `${SITO}${p}`)
const fonte = (l: Locale) => l.fonte.replace(/^Fonte secondaria:\s*/i, '')
const nota = (l: Locale, lang: Lang) => ((lang === 'it' ? l.nota : l.note?.[lang]) || '').trim()

export const urlGuida = (slug: string, citta?: Citta) => `${SITO}/rubrica/${slug}/guida${citta ? `/${citta}` : ''}`
export const datiCitta = (k: Citta) => CITTA.find(c => c.k === k)!
export const localiDi = (k: Citta) => ({ ristoranti: ELENCHI[k]?.ristoranti || [], pizzerie: ELENCHI[k]?.pizzerie || [] })

// Prima foto disponibile della citta: anteprima per social e motori
export function fotoCitta(k?: Citta): string | undefined {
  const tutti = k ? [...localiDi(k).pizzerie, ...localiDi(k).ristoranti] : DISPONIBILI.flatMap(c => [...localiDi(c.k).ristoranti, ...localiDi(c.k).pizzerie])
  const f = tutti.find(l => l.foto)?.foto
  return f ? assoluto(f) : undefined
}

const elenco = (ls: Locale[], quanti = 4) => ls.slice(0, quanti).map(l => l.nome).join(', ')
// Nomi per i testi: prima la selezione della redazione, poi le schede inviate dai locali; mai elenchi vuoti
const nomi = (p: Locale[], r: Locale[]) => [elenco([...p.filter(l => !l.scheda), ...p.filter(l => l.scheda)], 3), elenco([...r.filter(l => !l.scheda), ...r.filter(l => l.scheda)], 3)].filter(Boolean).join(', ')

export function descrizioneCitta(lang: Lang, k: Citta): string {
  const c = datiCitta(k), { ristoranti, pizzerie } = localiDi(k)
  const a = c.a[lang]
  const d: Record<Lang, string> = {
    it: `I migliori ristoranti italiani e le migliori pizzerie ${a}: ${nomi(pizzerie, ristoranti)}. Selezione di tuttoItalia.ch da Gambero Rosso, 50 Top Pizza, Michelin e Gault&Millau, con indirizzo e mappa.`,
    de: `Die besten italienischen Restaurants und Pizzerien ${a}: ${nomi(pizzerie, ristoranti)}. Auswahl von tuttoItalia.ch nach Gambero Rosso, 50 Top Pizza, Michelin und Gault&Millau, mit Adresse und Karte.`,
    fr: `Les meilleurs restaurants italiens et pizzerias ${a} : ${nomi(pizzerie, ristoranti)}. Sélection de tuttoItalia.ch selon Gambero Rosso, 50 Top Pizza, Michelin et Gault&Millau, avec adresse et carte.`,
    en: `The best Italian restaurants and pizzerias ${a}: ${nomi(pizzerie, ristoranti)}. Selected by tuttoItalia.ch from Gambero Rosso, 50 Top Pizza, Michelin and Gault&Millau, with address and map.`,
  }
  return d[lang]
}

// Parole chiave: le ricerche reali dei lettori nelle 4 lingue, per citta
export function paroleChiave(lang: Lang, k?: Citta): string[] {
  const nomi = k ? [datiCitta(k).nome[lang], datiCitta(k).nome.de] : DISPONIBILI.map(c => c.nome[lang])
  const base: Record<Lang, (n: string) => string[]> = {
    it: n => [`ristorante italiano ${n}`, `pizzeria italiana ${n}`, `pizzeria napoletana ${n}`, `migliori pizzerie ${n}`, `mangiare italiano ${n}`, `cucina italiana ${n}`],
    de: n => [`italienisches Restaurant ${n}`, `Pizzeria ${n}`, `neapolitanische Pizza ${n}`, `beste Pizza ${n}`, `italienisch essen ${n}`, `Italiener ${n}`],
    fr: n => [`restaurant italien ${n}`, `pizzeria ${n}`, `pizza napolitaine ${n}`, `meilleure pizza ${n}`, `manger italien ${n}`, `cuisine italienne ${n}`],
    en: n => [`Italian restaurant ${n}`, `pizzeria ${n}`, `Neapolitan pizza ${n}`, `best pizza ${n}`, `eating Italian ${n}`, `Italian food ${n}`],
  }
  const generiche: Record<Lang, string[]> = {
    it: ['mangiare italiano vicino a te', 'ristoranti italiani Svizzera', 'pizzerie Svizzera', 'Gambero Rosso Svizzera', '50 Top Pizza Svizzera'],
    de: ['italienisch essen in der Nähe', 'italienische Restaurants Schweiz', 'Pizzerien Schweiz', 'Gambero Rosso Schweiz', '50 Top Pizza Schweiz'],
    fr: ['manger italien près de chez moi', 'restaurants italiens Suisse', 'pizzerias Suisse', 'Gambero Rosso Suisse', '50 Top Pizza Suisse'],
    en: ['eating Italian near you', 'Italian restaurants Switzerland', 'pizzerias Switzerland', 'Gambero Rosso Switzerland', '50 Top Pizza Switzerland'],
  }
  const locali = k ? [...localiDi(k).pizzerie, ...localiDi(k).ristoranti].map(l => l.nome) : []
  return [...new Set([...nomi.flatMap(base[lang]), ...generiche[lang], ...locali])]
}

// Domande frequenti delle pagine di una citta: visibili sulla pagina e uguali nel JSON-LD
export function domandeCitta(lang: Lang, k: Citta): { d: string; r: string }[] {
  const c = datiCitta(k), a = c.a[lang], { ristoranti, pizzerie } = localiDi(k)
  const conFonte = (ls: Locale[]) => [...ls.filter(l => !l.scheda), ...ls.filter(l => l.scheda)].slice(0, 12).map(l => `${l.nome} (${l.indirizzo}, ${l.cap} ${l.localita}${l.scheda ? '' : `; ${fonte(l)}`})`).join('; ')
  const schede = [...ristoranti, ...pizzerie].some(l => l.scheda)
  const ANCHE: Record<Lang, string> = { it: ' La guida accoglie anche le schede inviate dai locali, indicate come tali.', de: ' Der Führer nimmt auch Profile auf, die von den Lokalen eingereicht und als solche gekennzeichnet sind.', fr: ' Le guide accueille aussi les fiches envoyées par les établissements, signalées comme telles.', en: ' The guide also includes profiles sent in by the venues, marked as such.' }
  const q: Record<Lang, { d: string; r: string }[]> = {
    it: [
      { d: `Quali sono le migliori pizzerie ${a}?`, r: `Nella guida di tuttoItalia.ch: ${conFonte(pizzerie)}.` },
      { d: `Quali sono i migliori ristoranti italiani ${a}?`, r: `Nella guida di tuttoItalia.ch: ${conFonte(ristoranti)}.` },
      { d: 'Come vengono scelti i locali della guida?', r: 'La redazione di tuttoItalia.ch sceglie solo locali segnalati da guide riconoscibili: Gambero Rosso Top Italian Restaurants, 50 Top Pizza, Guida Michelin e Gault&Millau. Accanto a ogni nome c\'è la fonte. Dove manca una guida principale la fonte è indicata come secondaria.' },
    ],
    de: [
      { d: `Welches sind die besten Pizzerien ${a}?`, r: `Im Führer von tuttoItalia.ch: ${conFonte(pizzerie)}.` },
      { d: `Welches sind die besten italienischen Restaurants ${a}?`, r: `Im Führer von tuttoItalia.ch: ${conFonte(ristoranti)}.` },
      { d: 'Wie werden die Lokale ausgewählt?', r: 'Die Redaktion von tuttoItalia.ch wählt nur Lokale, die von anerkannten Führern empfohlen werden: Gambero Rosso Top Italian Restaurants, 50 Top Pizza, Guide Michelin und Gault&Millau. Neben jedem Namen steht die Quelle. Fehlt ein grosser Führer, wird die Quelle als sekundär angegeben.' },
    ],
    fr: [
      { d: `Quelles sont les meilleures pizzerias ${a} ?`, r: `Dans le guide de tuttoItalia.ch : ${conFonte(pizzerie)}.` },
      { d: `Quels sont les meilleurs restaurants italiens ${a} ?`, r: `Dans le guide de tuttoItalia.ch : ${conFonte(ristoranti)}.` },
      { d: 'Comment les adresses sont-elles choisies ?', r: 'La rédaction de tuttoItalia.ch ne retient que des adresses recommandées par des guides reconnus : Gambero Rosso Top Italian Restaurants, 50 Top Pizza, le Guide Michelin et Gault&Millau. Chaque nom porte sa source. Sans grand guide, la source est indiquée comme secondaire.' },
    ],
    en: [
      { d: `What are the best pizzerias ${a}?`, r: `In the tuttoItalia.ch guide: ${conFonte(pizzerie)}.` },
      { d: `What are the best Italian restaurants ${a}?`, r: `In the tuttoItalia.ch guide: ${conFonte(ristoranti)}.` },
      { d: 'How are the places chosen?', r: 'The tuttoItalia.ch editors only list places recommended by recognised guides: Gambero Rosso Top Italian Restaurants, 50 Top Pizza, the Michelin Guide and Gault&Millau. Each name shows its source. Where no major guide applies, the source is marked as secondary.' },
    ],
  }
  return q[lang].filter((x, i) => i === 2 || (i === 0 ? pizzerie.length : ristoranti.length)).map((x, i, tutte) => (schede && i === tutte.length - 1 ? { ...x, r: x.r + ANCHE[lang] } : x))
}

const TIPO: Record<Lang, { r: string; p: string }> = {
  it: { r: 'Ristorante italiano', p: 'Pizzeria' }, de: { r: 'Italienisches Restaurant', p: 'Pizzeria' },
  fr: { r: 'Restaurant italien', p: 'Pizzeria' }, en: { r: 'Italian restaurant', p: 'Pizzeria' },
}

function ristorante(l: Locale, lang: Lang, pizzeria: boolean) {
  const foto = [l.foto, ...(l.fotoAltre || [])].filter(Boolean).map(f => assoluto(f!))
  return {
    '@type': 'Restaurant',
    name: l.nome,
    description: nota(l, lang) || `${pizzeria ? TIPO[lang].p : TIPO[lang].r}, ${l.localita}`,
    servesCuisine: pizzeria ? ['Italian', 'Pizza', 'Neapolitan'] : ['Italian'],
    address: { '@type': 'PostalAddress', streetAddress: l.indirizzo, postalCode: l.cap, addressLocality: l.localita, addressCountry: 'CH' },
    ...(Number.isFinite(l.lat) && Number.isFinite(l.lon) ? { geo: { '@type': 'GeoCoordinates', latitude: l.lat, longitude: l.lon } } : {}),
    ...(l.sito ? { url: l.sito, sameAs: l.sito } : {}),
    ...(foto.length ? { image: foto } : {}),
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.nome}, ${l.indirizzo}, ${l.cap} ${l.localita}`)}`,
    ...(l.scheda ? {} : { award: fonte(l) }),
  }
}

const EDITORE = { '@type': 'NewsMediaOrganization', name: 'tuttoItalia.ch', url: SITO, logo: { '@type': 'ImageObject', url: `${SITO}/icon.png` } }
const LINGUA: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en' }

export function jsonLdCitta(lang: Lang, slug: string, nomeRubrica: string, k: Citta) {
  const c = datiCitta(k), url = urlGuida(slug, k), titolo = TITOLO_CITTA[lang](c.a[lang])
  const { ristoranti, pizzerie } = localiDi(k)
  const voci = [...pizzerie.map(l => ristorante(l, lang, true)), ...ristoranti.map(l => ristorante(l, lang, false))]
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage', '@id': `${url}#pagina`, url, name: titolo, inLanguage: LINGUA[lang],
        description: descrizioneCitta(lang, k), publisher: EDITORE, isPartOf: { '@type': 'WebSite', name: 'tuttoItalia.ch', url: SITO },
        about: { '@type': 'City', name: c.nome[lang] }, keywords: paroleChiave(lang, k).join(', '),
        ...(fotoCitta(k) ? { primaryImageOfPage: fotoCitta(k) } : {}),
        mainEntity: { '@id': `${url}#elenco` }, dateModified: '2026-10-27',
      },
      {
        '@type': 'ItemList', '@id': `${url}#elenco`, name: titolo, numberOfItems: voci.length,
        itemListElement: voci.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })),
      },
      {
        '@type': 'FAQPage', '@id': `${url}#domande`,
        mainEntity: domandeCitta(lang, k).map(q => ({ '@type': 'Question', name: q.d, acceptedAnswer: { '@type': 'Answer', text: q.r } })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'tuttoItalia.ch', item: SITO },
          { '@type': 'ListItem', position: 2, name: nomeRubrica, item: `${SITO}/rubrica/${slug}` },
          { '@type': 'ListItem', position: 3, name: TITOLO_GUIDA[lang], item: urlGuida(slug) },
          { '@type': 'ListItem', position: 4, name: c.nome[lang], item: url },
        ],
      },
    ],
  }
}

export const TITOLO_GUIDA: Record<Lang, string> = {
  it: 'Ristoranti italiani e pizzerie in Svizzera',
  de: 'Italienische Restaurants und Pizzerien in der Schweiz',
  fr: 'Restaurants italiens et pizzerias en Suisse',
  en: 'Italian restaurants and pizzerias in Switzerland',
}

export function jsonLdGuida(lang: Lang, slug: string, nomeRubrica: string, descrizione: string) {
  const url = urlGuida(slug)
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage', '@id': `${url}#pagina`, url, name: NOME_GUIDA, alternateName: TITOLO_GUIDA[lang], inLanguage: LINGUA[lang], description: descrizione,
        publisher: EDITORE, keywords: paroleChiave(lang).join(', '), dateModified: '2026-10-27',
        ...(fotoCitta() ? { primaryImageOfPage: fotoCitta() } : {}),
        mainEntity: { '@id': `${url}#citta` },
      },
      {
        '@type': 'ItemList', '@id': `${url}#citta`, name: TITOLO_GUIDA[lang], numberOfItems: DISPONIBILI.length,
        itemListElement: DISPONIBILI.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: TITOLO_CITTA[lang](c.a[lang]), url: urlGuida(slug, c.k) })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'tuttoItalia.ch', item: SITO },
          { '@type': 'ListItem', position: 2, name: nomeRubrica, item: `${SITO}/rubrica/${slug}` },
          { '@type': 'ListItem', position: 3, name: TITOLO_GUIDA[lang], item: url },
        ],
      },
    ],
  }
}

// Per la sitemap: tutte le foto di una citta (o di tutta la guida), indirizzi assoluti
export function fotoSitemap(k?: Citta): string[] {
  const citta = k ? [k] : DISPONIBILI.map(c => c.k)
  return [...new Set(citta.flatMap(x => [...localiDi(x).ristoranti, ...localiDi(x).pizzerie])
    .flatMap(l => [l.foto, ...(l.fotoAltre || [])]).filter(Boolean).map(f => assoluto(f!)))]
}

// JSON-LD sicuro dentro <script>: niente chiusura del tag nei testi
export const ld = (o: unknown) => JSON.stringify(o).replace(/</g, '\\u003c')
