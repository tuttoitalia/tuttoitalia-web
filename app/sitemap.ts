import type { MetadataRoute } from 'next'
import { tuttiArticoli, tutteCategorie, tutteTag, articoliByTag } from '@/lib/content'
import { SOGLIA_TAG_INDEX } from '@/lib/tag'
import { offerteStatiche } from '@/lib/lavoro-dati'

const BASE = 'https://www.tuttoitalia.ch'

export const dynamic = 'force-static'

// NB: gli eventi vivono sul sottodominio eventi.tuttoitalia.ch e hanno una sitemap
// PROPRIA (generata da scripts/build-eventi-sitemap.mjs). Non vanno qui: una sitemap
// può elencare solo URL dello stesso host.
export default function sitemap(): MetadataRoute.Sitemap {
  const statiche: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, changeFrequency: 'hourly', priority: 1 },
    { url: `${BASE}/de`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE}/fr`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE}/en`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE}/ultime-news`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE}/chiedi`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/de/chiedi`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/fr/chiedi`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/en/chiedi`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/pubblicita`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/chi-siamo`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/de/chi-siamo`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/fr/chi-siamo`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/en/chi-siamo`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/membri`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/de/membri`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/fr/membri`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/en/membri`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/lavoro`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/lavoro`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/lavoro`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/lavoro`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/lavoro/pubblica`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/de/lavoro/pubblica`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${BASE}/fr/lavoro/pubblica`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${BASE}/en/lavoro/pubblica`, changeFrequency: 'monthly', priority: 0.4 },
    // una pagina per ogni offerta di lavoro online al momento del build
    ...offerteStatiche().map(o => ({ url: `${BASE}/lavoro/${o.slug}`, lastModified: o.pubblicato_at || undefined, changeFrequency: 'daily' as const, priority: 0.7 })),
    { url: `${BASE}/mercatino`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/mercatino`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/mercatino`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/mercatino`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/immobiliare`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/immobiliare`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/immobiliare`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/immobiliare`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/case-vacanza`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/case-vacanza`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/case-vacanza`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/case-vacanza`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/incontri`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/incontri`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/incontri`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/incontri`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/sport-coni`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/sport-coni`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/sport-coni`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/sport-coni`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/benessere`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/benessere`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/benessere`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/benessere`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/alimentazione`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/alimentazione`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/alimentazione`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/alimentazione`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/beauty`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/beauty`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/beauty`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/beauty`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/contatti`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/de/contatti`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/fr/contatti`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/en/contatti`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/concorsi`, changeFrequency: 'weekly', priority: 0.5 },
    { url: `${BASE}/impressum`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/de/impressum`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/fr/impressum`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/en/impressum`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/de/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/fr/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/en/privacy`, changeFrequency: 'yearly', priority: 0.3 },
  ]
  const rubriche: MetadataRoute.Sitemap = tutteCategorie().map(c => ({
    url: `${BASE}/rubrica/${c.slug}`, changeFrequency: 'daily', priority: 0.7,
  }))
  // Solo le pagine tag che sono davvero indicizzabili: elencare in sitemap una
  // pagina `noindex` significa mandare Google a scoprire URL che poi scarta, ed
  // e' esattamente cosi' che sul sito live si erano accumulate 4.413 pagine
  // "Rilevata, ma attualmente non indicizzata". La soglia sta in app/tag/[slug].
  const tag: MetadataRoute.Sitemap = tutteTag()
    .filter(t => articoliByTag(t.slug).length >= SOGLIA_TAG_INDEX)
    .map(t => ({ url: `${BASE}/tag/${t.slug}`, changeFrequency: 'weekly', priority: 0.5 }))
  // Ogni articolo porta con sé le sue foto (hero + galleria) come <image:image>
  // nella sitemap: è il modo con cui Google Immagini scopre e indicizza TUTTE le
  // foto del sito (massima copertura). Solo URL http(s), deduplicati, max 1000/pagina.
  const articoli: MetadataRoute.Sitemap = tuttiArticoli().map(a => {
    const imgs = [...new Set([a.image, ...(a.gallery || [])].filter((u): u is string => !!u && /^https?:\/\//i.test(u)))].slice(0, 1000)
    return {
      url: `${BASE}/news/${a.slug}`,
      lastModified: a.date ? new Date(a.date) : undefined,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      ...(imgs.length ? { images: imgs } : {}),
    }
  })
  return [...statiche, ...rubriche, ...tag, ...articoli]
}
