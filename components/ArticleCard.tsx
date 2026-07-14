import Link from 'next/link'
import type { Articolo } from '@/lib/content'
import { fmtData } from '@/lib/content'

export default function ArticleCard({ a, size = 'md' }: { a: Articolo; size?: 'sm' | 'md' | 'lg' }) {
  const img = a.thumb || a.image
  const h = size === 'lg' ? 'h-56 sm:h-72' : size === 'sm' ? 'h-36' : 'h-44'
  return (
    <article className="group">
      <Link href={`/news/${a.slug}/`} className="block">
        <div className={`relative w-full ${h} overflow-hidden rounded-xl bg-gray-100`}>
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={a.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : null}
          {a.category_name && (
            <span className="absolute top-2 left-2 text-[11px] font-semibold uppercase tracking-wide bg-brand-green text-white px-2 py-0.5 rounded">
              {a.category_name}
            </span>
          )}
        </div>
        <h3 className={`mt-2 font-bold text-gray-900 group-hover:text-brand-green transition-colors leading-snug ${size === 'lg' ? 'text-xl sm:text-2xl line-clamp-3' : 'text-base line-clamp-2'}`}>
          {a.title}
        </h3>
      </Link>
      <div className="mt-1 text-xs text-gray-400">
        {a.author ? <span>{a.author} · </span> : null}{fmtData(a.date, a.lang)}
      </div>
    </article>
  )
}
