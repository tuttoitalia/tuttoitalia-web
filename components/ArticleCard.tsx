import Link from 'next/link'
import type { Articolo } from '@/lib/content'
import { fmtData, LEGGI, DI } from '@/lib/content'

// Card in stile "grid-post" del sito storico: immagine, categoria maiuscola,
// autore/data, titolo Cooper Hewitt 17px, "Leggi l'articolo".
export default function ArticleCard({ a, cover = false }: { a: Articolo; cover?: boolean }) {
  const img = a.thumb || a.image
  return (
    <article className="flex flex-col h-full">
      <Link href={`/news/${a.slug}/`} className="block">
        {img ? (
          cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={a.title} loading="lazy" className="w-full h-[220px] object-cover" />
          ) : (
            <span className="flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt={a.title} loading="lazy" className="max-h-[350px] w-auto max-w-full" />
            </span>
          )
        ) : null}
      </Link>
      <div className="mt-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {a.category_name && a.category_slug && (
            <Link href={`/rubrica/${a.category_slug}/`} className="uppercase-cat hover:text-primary">{a.category_name.replace(/\s*\(.*\)$/, '')}</Link>
          )}
          {a.author && <span className="meta-text">{DI[a.lang]} {a.author.replace(/\s*\(.*\)$/, '')}</span>}
        </div>
        <div className="meta-text mt-0.5">{fmtData(a.date, a.lang)}</div>
        <Link href={`/news/${a.slug}/`} className="block group">
          <h4 className="card-title mt-2 mb-2 group-hover:text-primary transition-colors">{a.title}</h4>
        </Link>
        <Link href={`/news/${a.slug}/`} className="leggi">{LEGGI[a.lang]}</Link>
      </div>
    </article>
  )
}
