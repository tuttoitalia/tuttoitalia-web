// Dati strutturati schema.org (JSON-LD) per Google, Bing e i motori AI (ChatGPT,
// Perplexity, Gemini, Copilot): chi siamo, che cosa pubblichiamo, come e' fatto il sito.
// Solo fatti verificabili: nome, sito, logo, profili social ufficiali, anno di nascita.
import type { Articolo } from '@/lib/content'

const B = 'https://www.tuttoitalia.ch'
export const ORG_ID = `${B}/#organization`
export const SITO_ID = `${B}/#website`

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
        description: "Il primo giornale online in lingua italiana in Svizzera: attualità, eventi, cultura, gastronomia e servizi per la comunità italiana in Svizzera, in italiano, tedesco, francese e inglese.",
        address: { '@type': 'PostalAddress', addressLocality: 'Zürich', addressCountry: 'CH' },
        areaServed: { '@type': 'Country', name: 'Switzerland' },
        knowsLanguage: ['it', 'de', 'fr', 'en'],
        sameAs: [
          'https://www.facebook.com/tuttoitalia',
          'https://www.instagram.com/tuttoitalia_ch',
          'https://www.linkedin.com/company/tuttoitalia-gmbh',
          'https://www.tiktok.com/@tuttoitalia_ch',
          'https://www.youtube.com/tuttoitaliaweb',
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

/** <script type="application/ld+json"> sicuro (niente </script> nel testo). */
export const ldJson = (dati: unknown) => ({ __html: JSON.stringify(dati).replace(/</g, '\\u003c') })
