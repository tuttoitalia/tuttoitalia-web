import Link from 'next/link'
import { articoliByLang, inEvidenza, fmtData, type Lang } from '@/lib/content'
import ArticleCard from '@/components/ArticleCard'
import BannerSlot from '@/components/BannerSlot'

const L: Record<Lang, { ultime: string; featured: string }> = {
  it: { ultime: 'Ultime news', featured: 'In primo piano' },
  de: { ultime: 'Aktuelles', featured: 'Im Fokus' },
  fr: { ultime: 'Actualités', featured: 'À la une' },
  en: { ultime: 'Latest news', featured: 'Featured' },
}

export default function HomeLocale({ lang }: { lang: Lang }) {
  const hero = inEvidenza(lang)
  const recenti = articoliByLang(lang).filter(a => a.slug !== hero?.slug).slice(0, 8)
  const t = L[lang]

  return (
    <div className="max-w-content mx-auto px-4 py-6">
      <section className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {hero && (
            <Link href={`/news/${hero.slug}/`} className="group block">
              <div className="relative w-full h-64 sm:h-96 overflow-hidden rounded-2xl bg-gray-100">
                {(hero.image || hero.thumb) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={hero.image || hero.thumb!} alt={hero.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute bottom-0 p-5 sm:p-7 text-white">
                  {hero.category_name && <span className="text-[11px] font-semibold uppercase tracking-wide bg-brand-red px-2 py-0.5 rounded">{hero.category_name}</span>}
                  <h1 className="mt-2 text-2xl sm:text-4xl font-extrabold leading-tight line-clamp-3">{hero.title}</h1>
                  <p className="mt-1 text-sm text-gray-200">{fmtData(hero.date, lang)}</p>
                </div>
              </div>
            </Link>
          )}
        </div>
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-widest text-brand-green">{t.ultime}</h2>
          {recenti.slice(0, 4).map(a => (
            <Link key={a.id} href={`/news/${a.slug}/`} className="group flex gap-3">
              {(a.thumb || a.image) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={a.thumb || a.image!} alt="" className="w-24 h-20 object-cover rounded-lg flex-shrink-0" loading="lazy" />
              )}
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-gray-900 group-hover:text-brand-green line-clamp-3 leading-snug">{a.title}</h3>
                <p className="text-xs text-gray-400 mt-0.5">{fmtData(a.date, lang)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <BannerSlot slot="home-leaderboard" className="my-8" />

      <section className="mt-8">
        <h2 className="text-lg font-bold text-gray-900 mb-4 border-l-4 border-brand-green pl-3">{t.featured}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recenti.slice(4, 8).map(a => <ArticleCard key={a.id} a={a} />)}
        </div>
      </section>
    </div>
  )
}
