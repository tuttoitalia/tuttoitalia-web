import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { tutteTag, tagBySlug, articoliByTag, linguaTag, fmtData, LEGGI, DI, type Articolo, type Lang } from '@/lib/content'
import BannerSlot from '@/components/BannerSlot'
import { imgProps } from '@/lib/img'
import { schemaRaccolta, ldJson } from '@/lib/schema'
import { SOGLIA_TAG_INDEX } from '@/lib/tag'

export function generateStaticParams() {
  return tutteTag().map(t => ({ slug: t.slug }))
}



export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const tag = tagBySlug(slug)
  if (!tag) return { title: 'Argomento' }
  const tutti = articoliByTag(slug)
  const indicizza = tutti.length >= SOGLIA_TAG_INDEX
  const lang = linguaPagina(slug, tutti)
  const foto = tutti.find(a => a.lang === lang && (a.image || a.thumb))
  return {
    // il marchio lo aggiunge il template del layout ("— tuttoItalia.ch")
    title: TITOLO_TAG[lang](tag.name),
    description: DESCR_TAG[lang](tag.name, tutti.filter(a => a.lang === lang).length),
    alternates: { canonical: `https://www.tuttoitalia.ch/tags/${slug}` },
    openGraph: { title: TITOLO_TAG[lang](tag.name), url: `https://www.tuttoitalia.ch/tags/${slug}`, type: 'website', ...(foto ? { images: [foto.image || foto.thumb!] } : {}) },
    // follow sempre: i link agli articoli devono essere seguiti comunque.
    robots: indicizza
      ? { index: true, follow: true, 'max-image-preview': 'large' }
      : { index: false, follow: true },
  }
}

// Lingua della pagina tag: quella fissa dei tag "artista + citta'", altrimenti la piu'
// frequente tra gli articoli (default it). Usata da metadati, pagina e dati strutturati.
function linguaPagina(slug: string, tagArts: Articolo[]): Lang {
  const conteggio = tagArts.reduce<Record<string, number>>((m, a) => { m[a.lang] = (m[a.lang] || 0) + 1; return m }, {})
  return linguaTag(slug) ?? ((Object.entries(conteggio).sort((a, b) => b[1] - a[1])[0]?.[0] as Lang) || 'it')
}
const TITOLO_TAG: Record<Lang, (n: string) => string> = {
  it: n => `${n}: notizie e articoli`, de: n => `${n}: News und Artikel`, fr: n => `${n} : actualités et articles`, en: n => `${n}: news and articles`,
}
const DESCR_TAG: Record<Lang, (n: string, k: number) => string> = {
  it: (n, k) => `${k === 1 ? "L'articolo" : `I ${k} articoli`} di tuttoItalia.ch su ${n}: notizie, eventi e approfondimenti per gli italiani in Svizzera.`,
  de: (n, k) => `${k === 1 ? 'Der Artikel' : `Die ${k} Artikel`} von tuttoItalia.ch über ${n}: News, Veranstaltungen und Hintergründe für Italiener in der Schweiz.`,
  fr: (n, k) => `${k === 1 ? "L'article" : `Les ${k} articles`} de tuttoItalia.ch sur ${n} : actualités, événements et analyses pour les Italiens de Suisse.`,
  en: (n, k) => `${k === 1 ? 'The article' : `The ${k} articles`} from tuttoItalia.ch about ${n}: news, events and features for Italians in Switzerland.`,
}

const ARTICOLI_SU: Record<Lang, string> = {
  it: 'Articoli su', de: 'Artikel über', fr: 'Articles sur', en: 'Articles about',
}

// Riga orizzontale "wide-post", come nelle pagine rubrica
function WideRow({ a, eager = false }: { a: Articolo; eager?: boolean }) {
  const img = a.thumb || a.image
  return (
    <div className="grid md:grid-cols-2 gap-x-[29px] gap-y-4 items-center border-b border-line pb-8 md:pb-[45px] mt-8 md:mt-10">
      <Link href={`/news/${a.slug}`} className="block zoom-foto">
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...imgProps(img, '(min-width: 768px) 50vw, 100vw', [320, 480, 640, 960, 1200])} alt={a.title} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} className="w-full max-h-[350px] object-cover" />
        )}
      </Link>
      <div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {a.category_name && <span className="uppercase-cat">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
          {a.author && <span className="meta-text">{DI[a.lang]} {a.author.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
          <span className="meta-text">{fmtData(a.date, a.lang)}</span>
        </div>
        <Link href={`/news/${a.slug}`} className="block group">
          <h3 className="font-cooper font-semibold text-ink text-[20px] leading-6 sm:text-[24px] sm:leading-7 mt-2 mb-2 group-hover:text-primary transition-colors">{a.title}</h3>
          {a.subtitle && <p className="font-sans text-[15px] leading-[22px] text-corpo line-clamp-3 mb-2">{a.subtitle}</p>}
        </Link>
        <Link href={`/news/${a.slug}`} className="leggi">{LEGGI[a.lang]}</Link>
      </div>
    </div>
  )
}

export default async function TagPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const tag = tagBySlug(slug)
  if (!tag) notFound()
  const tagArts = articoliByTag(slug)
  const lang = linguaPagina(slug, tagArts)
  // Una pagina tag non mischia le lingue: mostra solo gli articoli della lingua scelta.
  const arts = tagArts.filter(a => a.lang === lang)
  const primi = arts.slice(0, 4)
  const resto = arts.slice(4, 60)

  const url = `https://www.tuttoitalia.ch/tags/${slug}`
  const HOME: Record<Lang, string> = { it: '/', de: '/de', fr: '/fr', en: '/en' }
  const ld = schemaRaccolta({
    nome: TITOLO_TAG[lang](tag.name), descrizione: DESCR_TAG[lang](tag.name, arts.length), url, articoli: arts,
    lingua: { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en' }[lang],
    percorso: [{ nome: 'tuttoItalia.ch', url: `https://www.tuttoitalia.ch${HOME[lang]}` }, { nome: tag.name, url }],
  })

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      <div className="bg-line py-5">
        <div className="container-tt">
          <BannerSlot slot="tag-top" variant="square" lang={lang} label="bottom" />
        </div>
      </div>

      <div className="container-tt">
        <div className="bordered-title !border-t-0 mt-6 flex-wrap">
          <h1 className="bt-heading text-[26px]">{ARTICOLI_SU[lang]} {tag.name}</h1>
        </div>

        {arts.length === 0 ? (
          <p className="text-adlabel font-sans py-10">Nessun articolo con questo argomento.</p>
        ) : (
          primi.map((a, i) => <WideRow key={a.id} a={a} eager={i === 0} />)
        )}
      </div>

      {arts.length > 4 && (
        <div className="bg-line py-12 my-10">
          <div className="container-tt">
            <BannerSlot slot="tag-mid" variant="square" lang={lang} label="top" />
          </div>
        </div>
      )}

      {resto.length > 0 && (
        <div className="container-tt mb-14">
          {resto.map(a => <WideRow key={a.id} a={a} />)}
        </div>
      )}
    </div>
  )
}
