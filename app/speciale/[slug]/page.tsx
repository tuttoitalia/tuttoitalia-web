import Link from '@/components/Link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { articoliByTag, fmtData, LEGGI, DI, type Articolo } from '@/lib/content'
import { tuttiSpeciali, specialeBySlug } from '@/lib/impostazioni'
import BannerSlot from '@/components/BannerSlot'

// Uno speciale e' una pagina tematica definita nel gestionale
// (Articoli > Menu & Home sito): titolo, occhiello e un tag. Gli articoli sono
// quelli del tag, nella lingua dello speciale.

// Con output: export una rotta dinamica non puo' restare senza pagine: se non
// c'e' ancora nessuno speciale si genera un solo indirizzo segnaposto, che
// risponde 404 e non va negli indici.
const SEGNAPOSTO = 'nessuno-speciale'

export function generateStaticParams() {
  const s = tuttiSpeciali().map(x => ({ slug: x.slug }))
  return s.length ? s : [{ slug: SEGNAPOSTO }]
}

const SITO = 'https://www.tuttoitalia.ch'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const sp = specialeBySlug(slug)
  if (!sp) return { title: 'Speciale', robots: { index: false, follow: false } }
  return {
    title: `${sp.titolo} | TuttoItalia.ch`,
    description: sp.sottotitolo || `Tutti gli articoli dello speciale ${sp.titolo} su tuttoItalia.ch.`,
    alternates: { canonical: `${SITO}/speciale/${sp.slug}` },
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
  }
}

function Riga({ a, eager = false }: { a: Articolo; eager?: boolean }) {
  const img = a.thumb || a.image
  return (
    <div className="grid md:grid-cols-2 gap-x-[29px] gap-y-4 items-center border-b border-line pb-8 md:pb-[45px] mt-8 md:mt-10">
      <Link href={`/news/${a.slug}`} className="block zoom-foto">
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={a.title} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} className="w-full max-h-[350px] object-cover" />
        )}
      </Link>
      <div>
        <Link href={`/news/${a.slug}`} className="block">
          <h2 className="font-cooper font-bold text-[24px] leading-8 text-ink hover:text-primary">{a.title}</h2>
        </Link>
        {a.subtitle && <p className="font-sans text-[16px] leading-6 text-body mt-2">{a.subtitle}</p>}
        <p className="font-sans text-[13px] text-adlabel mt-3">
          {a.author ? `${DI[a.lang]} ${a.author}` : ''}{a.author && a.date ? ' · ' : ''}{a.date ? fmtData(a.date, a.lang) : ''}
        </p>
        <Link href={`/news/${a.slug}`} className="leggi">{LEGGI[a.lang]}</Link>
      </div>
    </div>
  )
}

export default async function SpecialePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const sp = specialeBySlug(slug)
  if (!sp) notFound()

  const arts = articoliByTag(sp.tag).filter(a => a.lang === sp.lang)
  const primi = arts.slice(0, 4)
  const resto = arts.slice(4, 60)

  return (
    <div>
      <div className="bg-[rgb(var(--adfill))] py-5">
        <div className="container-tt">
          <BannerSlot slot="tag-top" variant="square" lang={sp.lang} label="bottom" />
        </div>
      </div>

      <div className="container-tt">
        <div className="bordered-title !border-t-0 mt-6 flex-wrap">
          <h1 className="bt-heading text-[26px]">{sp.titolo}</h1>
        </div>
        {sp.sottotitolo && (
          <p className="font-sans text-[18px] leading-7 text-body mt-3 max-w-[760px]">{sp.sottotitolo}</p>
        )}

        {arts.length === 0 ? (
          <p className="text-adlabel font-sans py-10">Nessun articolo in questo speciale.</p>
        ) : (
          primi.map((a, i) => <Riga key={a.id} a={a} eager={i === 0} />)
        )}
      </div>

      {arts.length > 4 && (
        <div className="bg-[rgb(var(--adfill))] py-12 my-10">
          <div className="container-tt">
            <BannerSlot slot="tag-mid" variant="square" lang={sp.lang} label="top" />
          </div>
        </div>
      )}

      {resto.length > 0 && (
        <div className="container-tt mb-14">
          {resto.map(a => <Riga key={a.id} a={a} />)}
        </div>
      )}
    </div>
  )
}
