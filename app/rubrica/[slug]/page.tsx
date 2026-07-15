import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { tutteCategorie, categoriaBySlug, articoliByCategoria, fmtData, LEGGI, DI, type Articolo } from '@/lib/content'
import BannerSlot from '@/components/BannerSlot'

export function generateStaticParams() {
  return tutteCategorie().map(c => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const cat = categoriaBySlug(slug)
  return {
    title: cat ? cat.name.replace(/\s*\(.*\)$/, '') : 'Rubrica',
    alternates: { canonical: `https://www.tuttoitalia.ch/rubrica/${slug}/` },
  }
}

const ULTIME: Record<string, string> = {
  it: 'Ultime notizie', de: 'Neuesten Nachrichten', fr: 'Dernières nouvelles', en: 'Latest news',
}
const PROSSIMI: Record<string, string> = {
  it: 'Prossimi eventi italiani in Svizzera',
  de: 'Kommende italienische Veranstaltungen in der Schweiz',
  fr: 'Prochains événements italiens en Suisse',
  en: 'Upcoming Italian events in Switzerland',
}

// Riga orizzontale "wide-post" come le rubriche del sito storico
function WideRow({ a, eager = false }: { a: Articolo; eager?: boolean }) {
  const img = a.image || a.thumb
  return (
    <div className="grid md:grid-cols-2 gap-x-[29px] gap-y-4 items-center border-b border-line pb-8 md:pb-[45px] mt-8 md:mt-10">
      <Link href={`/news/${a.slug}/`} className="block">
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={a.title} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} className="w-full max-h-[350px] object-cover" />
        )}
      </Link>
      <div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {a.category_name && (
            <span className="uppercase-cat">{a.category_name.replace(/\s*\(.*\)$/, '')}</span>
          )}
          {a.author && <span className="meta-text">{DI[a.lang]} {a.author.replace(/\s*\(.*\)$/, '')}</span>}
          <span className="meta-text">{fmtData(a.date, a.lang)}</span>
        </div>
        <Link href={`/news/${a.slug}/`} className="block group">
          <h3 className="font-cooper font-semibold text-ink text-[20px] leading-6 sm:text-[24px] sm:leading-7 mt-2 mb-2 group-hover:text-primary transition-colors">{a.title}</h3>
          {a.subtitle && <p className="font-sans text-[15px] leading-[22px] text-corpo line-clamp-3 mb-2">{a.subtitle}</p>}
        </Link>
        <Link href={`/news/${a.slug}/`} className="leggi">{LEGGI[a.lang]}</Link>
      </div>
    </div>
  )
}

export default async function RubricaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const cat = categoriaBySlug(slug)
  if (!cat) notFound()
  const arts = articoliByCategoria(slug)
  const lang = cat.lang
  const nome = cat.name.replace(/\s*\(.*\)$/, '')
  const primi = arts.slice(0, 4)
  const resto = arts.slice(4, 44)

  return (
    <div>
      {/* ===== Banner in testa alla rubrica (sfondo grigio come il sito storico) ===== */}
      <div className="bg-[#cacaca78] py-5">
        <div className="container-tt">
          <BannerSlot slot={`rubrica-top`} variant="square" lang={lang} label="bottom" />
        </div>
      </div>

      <div className="container-tt">
        {/* titolo rubrica + link eventi */}
        <div className="bordered-title !border-t-0 mt-6 flex-wrap">
          <h1 className="bt-heading text-[26px]">{nome}</h1>
          <a href="https://concorsi.tuttoitalia.ch/CalendarioEventi" target="_blank" rel="noopener noreferrer"
            className="font-cooper font-semibold text-[14px] text-ink underline underline-offset-2 hover:text-primary">
            {PROSSIMI[lang]}
          </a>
        </div>
        <div className="border-t-[1.5px] border-black pt-4">
          <h2 className="font-cooper font-bold text-[19px] leading-[22px] text-ink">{ULTIME[lang]}</h2>
        </div>

        {arts.length === 0 ? (
          <p className="text-adlabel font-sans py-10">Nessun articolo in questa rubrica.</p>
        ) : (
          <>
            {primi.map((a, i) => <WideRow key={a.id} a={a} eager={i === 0} />)}
          </>
        )}
      </div>

      {/* ===== Banner a metà lista (blocco grigio pieno come il sito storico) ===== */}
      {arts.length > 4 && (
        <div className="bg-line py-12 my-10">
          <div className="container-tt">
            <BannerSlot slot={`rubrica-mid`} variant="square" lang={lang} label="top" />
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
