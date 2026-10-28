import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { EVENTI_BASE } from '@/lib/eventi'
import {
  tuttiHub, hubBySlug, eventiDelHub, hubUrl, hubResto, metaTitoloHub, descrizioneHub, titoloHub, nomeHub, type HubTipo,
} from '@/lib/eventi-hub'
import type { Lang } from '@/lib/i18n'
import { TE, OG_LOCALE, alternatesEventi } from '@/lib/eventi-i18n'
import EventiHubPagina from '@/components/EventiHubPagina'

// Pagine per citta', categoria e paese in tutte le lingue: le rotte in app/ passano tipo e lingua.

export const paramsHub = (tipo: HubTipo) => tuttiHub(tipo).map(h => ({ slug: h.slug }))

export function metadataHub(tipo: HubTipo, slug: string, lang: Lang = 'it'): Metadata {
  const hub = hubBySlug(tipo, slug)
  if (!hub) return { title: TE[lang].eventi }
  const title = metaTitoloHub(hub, lang)
  const description = descrizioneHub(hub, lang)
  const vuoto = eventiDelHub(hub).length === 0
  const kw: Record<Lang, string[]> = {
    it: ['eventi italiani', 'calendario eventi', 'biglietti', 'comunità italiana'],
    de: ['italienische Events', 'Eventkalender', 'Tickets', 'italienische Gemeinschaft'],
    fr: ['événements italiens', 'calendrier', 'billets', 'communauté italienne'],
    en: ['Italian events', 'events calendar', 'tickets', 'Italian community'],
  }
  return {
    title,
    description,
    keywords: [titoloHub(hub, lang), nomeHub(hub, lang), ...kw[lang]],
    alternates: alternatesEventi(lang, hubResto(hub)),
    // Una pagina senza date in programma non ha niente da offrire a chi arriva
    // da Google: resta online (niente 404 su URL già indicizzati) ma fuori dall'indice.
    robots: vuoto
      ? { index: false, follow: true }
      : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    openGraph: {
      title, description, url: hubUrl(hub, lang), type: 'website', siteName: 'tuttoItalia.ch', locale: OG_LOCALE[lang],
      images: [`${EVENTI_BASE}/eventi-svizzera.jpg`],
    },
    twitter: { card: 'summary_large_image', title, description, images: [`${EVENTI_BASE}/eventi-svizzera.jpg`] },
  }
}

export default function HubEventi({ tipo, slug, lang = 'it' }: { tipo: HubTipo; slug: string; lang?: Lang }) {
  const hub = hubBySlug(tipo, slug)
  if (!hub) notFound()
  return <EventiHubPagina hub={hub} lang={lang} />
}
