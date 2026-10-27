import Link from '@/components/Link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { categoriaBySlug, rubricheSorelle } from '@/lib/content'
import RistorantiCitta from '@/components/rubrica/RistorantiCitta'
import { CODA_TITOLO, HOME_LINGUA, GASTRONOMIA, nomeRubrica } from '@/components/rubrica/testi'
import { DISPONIBILI, TITOLO_CITTA, type Citta } from '@/lib/guida-citta'
import { TITOLO_GUIDA, datiCitta, descrizioneCitta, domandeCitta, fotoCitta, jsonLdCitta, ld, paroleChiave, urlGuida } from '@/lib/guida-seo'

// Guida ristoranti di una citta: /rubrica/<slug>/guida/<citta> (dal 27.10.2026), 7 citta x 4 lingue.
// Pagine fisse da indicizzare per ricerche come «pizzeria italiana Zurigo» o «Italian restaurant
// Geneva»: titolo, testo e dati strutturati della citta, locali ordinati dal centro della citta.
// La guida generale (/rubrica/<slug>/guida) resta quella che segue la posizione del lettore.
export const dynamicParams = false

export function generateStaticParams() {
  return GASTRONOMIA.filter(s => categoriaBySlug(s)).flatMap(slug => DISPONIBILI.map(c => ({ slug, citta: c.k })))
}

type Params = { params: Promise<{ slug: string; citta: string }> }

function trova(slug: string, citta: string) {
  const cat = categoriaBySlug(slug)
  const c = DISPONIBILI.find(x => x.k === citta)
  if (!cat || !GASTRONOMIA.includes(slug) || !c) return null
  return { cat, c, lang: cat.lang }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug, citta } = await params
  const t = trova(slug, citta)
  if (!t) return { title: 'Guida', robots: { index: false, follow: false } }
  const { c, lang } = t
  const titolo = `${TITOLO_CITTA[lang](c.a[lang])} 2026`
  const descrizione = descrizioneCitta(lang, c.k)
  const sorelle = rubricheSorelle(slug)
  const foto = fotoCitta(c.k)
  return {
    title: CODA_TITOLO[lang](titolo),
    description: descrizione,
    keywords: paroleChiave(lang, c.k),
    alternates: {
      canonical: urlGuida(slug, c.k),
      ...(sorelle ? { languages: {
        it: urlGuida(sorelle.it, c.k), de: urlGuida(sorelle.de, c.k), fr: urlGuida(sorelle.fr, c.k), en: urlGuida(sorelle.en, c.k),
        'x-default': urlGuida(sorelle.it, c.k),
      } } : {}),
    },
    openGraph: { title: titolo, description: descrizione, url: urlGuida(slug, c.k), type: 'website', siteName: 'tuttoItalia.ch', ...(foto ? { images: [{ url: foto, width: 720, height: 480, alt: titolo }] } : {}) },
    twitter: { card: 'summary_large_image', title: titolo, description: descrizione },
  }
}

const DOMANDE: Record<string, string> = { it: 'Domande frequenti', de: 'Häufige Fragen', fr: 'Questions fréquentes', en: 'Frequently asked questions' }

export default async function GuidaCitta({ params }: Params) {
  const { slug, citta } = await params
  const t = trova(slug, citta)
  if (!t) notFound()
  const { cat, c, lang } = t
  const nome = nomeRubrica(cat.name, slug)
  const k = c.k as Citta
  return (
    <div>
      <div className="container-tt">
        <nav className="meta-text mt-6 pb-3">
          <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <li><Link href={HOME_LINGUA[lang]} className="hover:text-primary hover:underline underline-offset-2">tuttoItalia.ch</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href={`/rubrica/${slug}`} className="hover:text-primary hover:underline underline-offset-2">{nome}</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href={`/rubrica/${slug}/guida`} className="hover:text-primary hover:underline underline-offset-2">{TITOLO_GUIDA[lang]}</Link></li>
            <li aria-hidden="true">/</li>
            <li>{datiCitta(k).nome[lang]}</li>
          </ol>
        </nav>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(jsonLdCitta(lang, slug, nome, k)) }} />
      <RistorantiCitta lang={lang} slug={slug} citta={k} titolo={TITOLO_CITTA[lang](c.a[lang])} />
      {/* Domande frequenti: le stesse del JSON-LD (FAQPage), per lettori, motori e assistenti */}
      <section className="container-tt flex flex-col gap-4 pb-14">
        <h2 className="border-b-[1.5px] border-black pb-3 font-cooper text-[24px] font-semibold text-ink">{DOMANDE[lang]}</h2>
        {domandeCitta(lang, k).map(q => (
          <div key={q.d} className="flex flex-col gap-1.5">
            <h3 className="font-sans text-[16px] font-bold text-ink">{q.d}</h3>
            <p className="max-w-[80ch] font-sans text-[15px] leading-[1.6] text-corpo">{q.r}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
