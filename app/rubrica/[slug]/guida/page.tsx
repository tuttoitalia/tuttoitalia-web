import Link from '@/components/Link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { categoriaBySlug, rubricheSorelle } from '@/lib/content'
import GuidaRistoranti from '@/components/rubrica/GuidaRistoranti'
import { NOME_GUIDA } from '@/lib/guida-citta'
import { SITO, HOME_LINGUA, GASTRONOMIA, nomeRubrica } from '@/components/rubrica/testi'
import { fotoCitta, jsonLdGuida, ld, paroleChiave } from '@/lib/guida-seo'

// Guida ai ristoranti italiani e alle pizzerie delle citta svizzere: /rubrica/<slug>/guida, solo per
// la rubrica Gastronomia nelle 4 lingue. Ci porta il riquadro a destra della rubrica
// (components/rubrica/RistorantiVicini.tsx). I locali sono ordinati per distanza dal lettore.
export const dynamicParams = false

export function generateStaticParams() {
  return GASTRONOMIA.filter(s => categoriaBySlug(s)).map(slug => ({ slug }))
}

const TITOLO: Record<string, string> = {
  it: 'Ristoranti italiani e pizzerie in Svizzera',
  de: 'Italienische Restaurants und Pizzerien in der Schweiz',
  fr: 'Restaurants italiens et pizzerias en Suisse',
  en: 'Italian restaurants and pizzerias in Switzerland',
}
const DESCRIZIONE: Record<string, string> = {
  it: 'I migliori ristoranti italiani e le migliori pizzerie di Zurigo, Argovia, Basilea, Berna, Ginevra, Losanna e Lugano secondo Gambero Rosso, 50 Top Pizza, Michelin e Gault&Millau.',
  de: 'Die besten italienischen Restaurants und Pizzerien in Zürich, im Aargau, in Basel, Bern, Genf, Lausanne und Lugano laut Gambero Rosso, 50 Top Pizza, Michelin und Gault&Millau.',
  fr: "Les meilleurs restaurants italiens et pizzerias de Zurich, d'Argovie, de Bâle, Berne, Genève, Lausanne et Lugano selon Gambero Rosso, 50 Top Pizza, Michelin et Gault&Millau.",
  en: 'The best Italian restaurants and pizzerias in Zurich, Aargau, Basel, Bern, Geneva, Lausanne and Lugano according to Gambero Rosso, 50 Top Pizza, Michelin and Gault&Millau.',
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const cat = categoriaBySlug(slug)
  if (!cat || !GASTRONOMIA.includes(slug)) return { title: 'Guida', robots: { index: false, follow: false } }
  const lang = cat.lang
  const sorelle = rubricheSorelle(slug)
  const url = `${SITO}/rubrica/${slug}/guida`
  return {
    title: `${TITOLO[lang]}: ${NOME_GUIDA}`,
    description: DESCRIZIONE[lang],
    alternates: {
      canonical: url,
      ...(sorelle ? { languages: {
        it: `${SITO}/rubrica/${sorelle.it}/guida`, de: `${SITO}/rubrica/${sorelle.de}/guida`,
        fr: `${SITO}/rubrica/${sorelle.fr}/guida`, en: `${SITO}/rubrica/${sorelle.en}/guida`,
        'x-default': `${SITO}/rubrica/${sorelle.it}/guida`,
      } } : {}),
    },
    keywords: paroleChiave(lang),
    openGraph: { title: `${NOME_GUIDA}: ${TITOLO[lang]}`, description: DESCRIZIONE[lang], url, type: 'website', siteName: 'tuttoItalia.ch', ...(fotoCitta() ? { images: [{ url: fotoCitta()!, width: 720, height: 480 }] } : {}) },
    twitter: { card: 'summary_large_image', title: `${NOME_GUIDA}: ${TITOLO[lang]}`, description: DESCRIZIONE[lang] },
  }
}

export default async function PaginaGuida({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const cat = categoriaBySlug(slug)
  if (!cat || !GASTRONOMIA.includes(slug)) notFound()
  const lang = cat.lang
  const nome = nomeRubrica(cat.name, slug)
  return (
    <div>
      <div className="container-tt">
        <nav className="meta-text mt-2 pb-2">
          <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <li><Link href={HOME_LINGUA[lang]} className="hover:text-primary hover:underline underline-offset-2">tuttoItalia.ch</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href={`/rubrica/${slug}`} className="hover:text-primary hover:underline underline-offset-2">{nome}</Link></li>
          </ol>
        </nav>
        {/* Il titolo (h1) e' nella barra verde della guida (GuidaRistoranti) */}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(jsonLdGuida(lang, slug, nome, DESCRIZIONE[lang])) }} />
      <GuidaRistoranti lang={lang} slug={slug} />
    </div>
  )
}
