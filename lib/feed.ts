import { articoliRecenti, type Lang } from './content'

// Feed RSS 2.0 delle ultime notizie, uno per lingua.
//
// Perche' serve: oggi tuttoitalia.ch non ha un feed (su Webflow non esiste
// per le collection CMS). Un feed e' il modo standard per farsi riprendere da
// aggregatori e lettori, ma soprattutto e' l'aggancio che serve a noi: Listmonk
// sa costruire una campagna dalle ultime voci di un feed, e i programmatori di
// post social pescano da li'. Senza, ogni distribuzione va fatta a mano.

const BASE = 'https://www.tuttoitalia.ch'

const TESTATA: Record<Lang, { titolo: string; descrizione: string; lingua: string; path: string }> = {
  it: {
    titolo: 'TuttoItalia.ch | Notizie',
    descrizione: 'Notizie, eventi e storie della comunità italiana in Svizzera.',
    lingua: 'it-CH', path: '',
  },
  de: {
    titolo: 'TuttoItalia.ch | Nachrichten',
    descrizione: 'Nachrichten, Veranstaltungen und Geschichten der italienischen Gemeinschaft in der Schweiz.',
    lingua: 'de-CH', path: '/de',
  },
  fr: {
    titolo: 'TuttoItalia.ch | Actualités',
    descrizione: 'Actualités, événements et histoires de la communauté italienne en Suisse.',
    lingua: 'fr-CH', path: '/fr',
  },
  en: {
    titolo: 'TuttoItalia.ch | News',
    descrizione: 'News, events and stories of the Italian community in Switzerland.',
    lingua: 'en', path: '/en',
  },
}

const esc = (s: string) =>
  (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;')

const testo = (html: string | null, max = 400) => {
  const t = (html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}

// RFC 822: e' il formato che RSS pretende per le date.
function rfc822(d: string | null): string | null {
  if (!d) return null
  const data = new Date(d)
  return Number.isNaN(data.getTime()) ? null : data.toUTCString()
}

export function feedRss(lang: Lang, quanti = 40): string {
  const t = TESTATA[lang]
  const articoli = articoliRecenti(lang, quanti)
  const voci = articoli.map(a => {
    const url = `${BASE}/news/${a.slug}`
    const data = rfc822(a.date)
    const img = a.image || a.thumb
    return [
      '    <item>',
      `      <title>${esc(a.title)}</title>`,
      `      <link>${esc(url)}</link>`,
      `      <guid isPermaLink="true">${esc(url)}</guid>`,
      data ? `      <pubDate>${data}</pubDate>` : '',
      a.author ? `      <dc:creator>${esc(a.author.replace(/\s*\([^)]*\)\s*$/, ''))}</dc:creator>` : '',
      a.category_name ? `      <category>${esc(a.category_name.replace(/\s*\([^)]*\)\s*$/, ''))}</category>` : '',
      `      <description>${esc(a.subtitle || testo(a.body))}</description>`,
      img ? `      <enclosure url="${esc(img)}" type="image/jpeg"/>` : '',
      '    </item>',
    ].filter(Boolean).join('\n')
  })

  const aggiornato = rfc822(articoli[0]?.date || null)
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    '  <channel>',
    `    <title>${esc(t.titolo)}</title>`,
    `    <link>${BASE}${t.path}</link>`,
    `    <description>${esc(t.descrizione)}</description>`,
    `    <language>${t.lingua}</language>`,
    aggiornato ? `    <lastBuildDate>${aggiornato}</lastBuildDate>` : '',
    `    <atom:link href="${BASE}${t.path}/rss.xml" rel="self" type="application/rss+xml"/>`,
    ...voci,
    '  </channel>',
    '</rss>',
    '',
  ].filter(Boolean).join('\n')
}
