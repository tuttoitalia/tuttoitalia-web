import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { tuttiArticoli, articoloBySlug, correlati, fmtData } from '@/lib/content'
import ArticleCard from '@/components/ArticleCard'
import BannerSlot from '@/components/BannerSlot'

export function generateStaticParams() {
  return tuttiArticoli().map(a => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const a = articoloBySlug(slug)
  if (!a) return { title: 'Articolo' }
  const desc = (a.subtitle || '').slice(0, 160)
  return {
    title: a.title,
    description: desc,
    openGraph: { title: a.title, description: desc, images: a.image ? [a.image] : [], type: 'article' },
    alternates: { canonical: `https://www.tuttoitalia.ch/news/${a.slug}/` },
  }
}

export default async function ArticoloPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const a = articoloBySlug(slug)
  if (!a) notFound()
  const rel = correlati(a, 4)

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <article>
        {a.category_name && (
          <Link href={a.category_slug ? `/rubrica/${a.category_slug}/` : '#'} className="text-xs font-semibold uppercase tracking-wide text-brand-red">
            {a.category_name}
          </Link>
        )}
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight">{a.title}</h1>
        {a.subtitle && <p className="mt-3 text-lg text-gray-600 leading-relaxed">{a.subtitle}</p>}
        <div className="mt-3 text-sm text-gray-400 flex items-center gap-2">
          {a.author && <span className="font-medium text-gray-600">{a.author}</span>}
          {a.author && <span>·</span>}
          <span>{fmtData(a.date, a.lang)}</span>
        </div>

        {a.image && (
          <div className="mt-5 rounded-2xl overflow-hidden bg-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.image} alt={a.title} className="w-full h-auto" />
          </div>
        )}

        <BannerSlot slot="articolo-top" className="my-6" />

        {a.body && <div className="article-body mt-6" dangerouslySetInnerHTML={{ __html: a.body }} />}

        {a.gallery && a.gallery.length > 0 && (
          <div className="mt-8">
            <h2 className="text-sm font-bold uppercase tracking-widest text-brand-green mb-3">Galleria</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {a.gallery.map((g, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={g} alt="" loading="lazy" className="w-full h-40 object-cover rounded-lg" />
              ))}
            </div>
          </div>
        )}
      </article>

      {rel.length > 0 && (
        <section className="mt-12 pt-8 border-t border-gray-200">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Leggi anche</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {rel.map(r => <ArticleCard key={r.id} a={r} size="sm" />)}
          </div>
        </section>
      )}
    </div>
  )
}
