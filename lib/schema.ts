// Dati strutturati schema.org (JSON-LD) per Google, Bing e i motori AI (ChatGPT,
// Perplexity, Gemini, Copilot): chi siamo, che cosa pubblichiamo, come e' fatto il sito.
// Solo fatti verificabili: nome, sito, logo, profili social ufficiali, anno di nascita.
import type { Articolo } from '@/lib/content'

const B = 'https://www.tuttoitalia.ch'
export const ORG_ID = `${B}/#organization`
export const SITO_ID = `${B}/#website`
// Scheda Wikidata della testata (es. 'Q123456789'): appena esiste, va scritta qui e finisce
// nei sameAs. E' il segnale piu' forte per farsi riconoscere come "entita'" da Google e AI.
const WIKIDATA = 'Q141724823'

/** Testata + sito: va su ogni pagina (layout). */
export function schemaSito() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NewsMediaOrganization',
        '@id': ORG_ID,
        name: 'tuttoItalia.ch',
        legalName: 'Tuttoitalia GmbH',
        url: `${B}/`,
        logo: { '@type': 'ImageObject', url: `${B}/logo-footer.png`, width: 690, height: 163 },
        image: `${B}/og/tuttoitalia.png`,
        foundingDate: '2003',
        // linee editoriali e contatto della redazione: Google li cerca sulle testate
        publishingPrinciples: `${B}/linee-editoriali`,
        correctionsPolicy: `${B}/linee-editoriali`,
        ethicsPolicy: `${B}/linee-editoriali`,
        description: "Il primo giornale online in lingua italiana in Svizzera: attualità, eventi, cultura, gastronomia e servizi per la comunità italiana in Svizzera, in italiano, tedesco, francese e inglese.",
        // indirizzo e telefono uguali alla scheda Google Maps e all'Impressum (confermati da Cirano il 29.10.2026):
        // Google collega sito e scheda come la stessa azienda
        address: { '@type': 'PostalAddress', streetAddress: 'Hermetschloostrasse 77', postalCode: '8048', addressLocality: 'Zürich', addressCountry: 'CH' },
        telephone: '+41 44 506 30 52',
        email: 'info@tuttoitalia.ch',
        areaServed: { '@type': 'Country', name: 'Switzerland' },
        knowsLanguage: ['it', 'de', 'fr', 'en'],
        sameAs: [
          'https://www.facebook.com/tuttoitalia',
          'https://www.instagram.com/tuttoitalia_ch',
          'https://www.linkedin.com/company/tuttoitalia-gmbh',
          'https://www.tiktok.com/@tuttoitalia_ch',
          'https://www.youtube.com/tuttoitaliaweb',
          'https://www.pinterest.ch/tuttoitalia_ch/',
          ...(WIKIDATA ? [`https://www.wikidata.org/wiki/${WIKIDATA}`] : []),
        ],
      },
      {
        '@type': 'WebSite',
        '@id': SITO_ID,
        url: `${B}/`,
        name: 'tuttoItalia.ch',
        inLanguage: ['it-CH', 'de-CH', 'fr-CH', 'en'],
        publisher: { '@id': ORG_ID },
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: `${B}/ricerca?q={search_term_string}` },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  }
}

/** Pagina-raccolta (rubrica, tag): tipo di pagina, percorso e primi articoli in ordine. */
export function schemaRaccolta(o: { nome: string; descrizione: string; url: string; percorso: { nome: string; url: string }[]; articoli: Articolo[]; lingua?: string }) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${o.url}#page`,
        url: o.url,
        name: o.nome,
        description: o.descrizione,
        ...(o.lingua ? { inLanguage: o.lingua } : {}),
        isPartOf: { '@id': SITO_ID },
        publisher: { '@id': ORG_ID },
        breadcrumb: { '@id': `${o.url}#breadcrumb` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: o.articoli.length,
          itemListElement: o.articoli.slice(0, 20).map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${B}/news/${a.slug}`, name: a.title })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${o.url}#breadcrumb`,
        itemListElement: o.percorso.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.nome, item: p.url })),
      },
    ],
  }
}

/** Video di un articolo (campo video + iframe YouTube/Vimeo nel testo), senza doppioni. */
export function videoDiArticolo(a: Pick<Articolo, 'video' | 'body'>): { embed: string; yt: string | null; file?: string }[] {
  const srcs = [a.video, ...[...(a.body || '').matchAll(/<iframe[^>]*?\ssrc="([^"]+)"/gi)].map(m => m[1])]
  const visti = new Set<string>()
  const out: { embed: string; yt: string | null; file?: string }[] = []
  // un nostro video caricato (file diretto su media.tuttoitalia.ch): contentUrl, niente embed
  if (a.video && /\.(mp4|webm|mov|m4v)(\?|$)/i.test(a.video)) out.push({ embed: '', yt: null, file: a.video })
  for (const s0 of srcs) {
    if (!s0) continue
    // embedly incapsula il video vero nel parametro src
    let s = s0.replace(/&amp;/g, '&')
    const emb = s.match(/embedly\.com\/widgets\/media\.html\?[^"]*?src=([^&]+)/)
    if (emb) s = decodeURIComponent(emb[1])
    const yt = s.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)
    const vi = s.match(/vimeo\.com\/(?:video\/)?(\d+)/)
    const embed = yt ? `https://www.youtube.com/embed/${yt[1]}` : vi ? `https://player.vimeo.com/video/${vi[1]}` : null
    if (!embed || visti.has(embed)) continue
    visti.add(embed)
    out.push({ embed, yt: yt ? yt[1] : null })
  }
  return out
}

/** VideoObject per ogni video dell'articolo: Google Video e motori AI li riconoscono come video.
 *  Data = pubblicazione dell'articolo (ISO 8601), titolo e descrizione dell'articolo. */
export function schemaVideo(a: Articolo, url: string) {
  if (!a.date) return null
  const desc = (a.subtitle || a.title).slice(0, 300)
  const video = videoDiArticolo(a).map((v, i, tutti) => ({
    '@type': 'VideoObject',
    name: tutti.length > 1 ? `${a.title} (video ${i + 1})` : a.title,
    description: desc,
    uploadDate: a.date,
    thumbnailUrl: v.yt ? [`https://i.ytimg.com/vi/${v.yt}/hqdefault.jpg`] : [(v.file && a.video_poster) || a.image || a.thumb].filter(Boolean),
    ...(v.embed ? { embedUrl: v.embed } : {}),
    ...(v.yt ? { contentUrl: `https://www.youtube.com/watch?v=${v.yt}` } : v.file ? { contentUrl: v.file } : {}),
    inLanguage: a.lang,
    publisher: { '@id': ORG_ID },
    isPartOf: { '@id': url },
  })).filter(v => v.thumbnailUrl.length)
  if (!video.length) return null
  return { '@context': 'https://schema.org', '@graph': video }
}

/** <script type="application/ld+json"> sicuro (niente </script> nel testo). */
export const ldJson = (dati: unknown) => ({ __html: JSON.stringify(dati).replace(/</g, '\\u003c') })
