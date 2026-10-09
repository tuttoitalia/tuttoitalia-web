import Link from 'next/link'
import type { Metadata } from 'next'
import { articoliByLang, fmtData, leggiDi, diAutore } from '@/lib/content'
import { stileFotoNonIngrandita } from '@/lib/foto-focus'
import { imgProps } from '@/lib/img'
import BannerSlot from '@/components/BannerSlot'

export const metadata: Metadata = {
  title: 'Ultime News',
  description: 'Tutte le ultime notizie italiane in Svizzera su tuttoItalia.ch.',
  alternates: { canonical: 'https://www.tuttoitalia.ch/ultime-news' },
}

export default function UltimeNewsPage() {
  const arts = articoliByLang('it').slice(0, 40)

  return (
    <div>
      <div className="container-tt">
        <div className="bordered-title mt-6"><h1 className="bt-heading text-[26px]">Ultime News</h1></div>

        {arts.slice(0, 6).map((a, i) => (
          <div key={a.id} className="grid md:grid-cols-2 gap-x-[29px] gap-y-4 items-center border-b border-line pb-8 md:pb-[45px] mt-8">
            <Link href={`/news/${a.slug}`} className="block zoom-foto">
              {(a.thumb || a.image) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img {...imgProps(a.thumb || a.image!, '(min-width: 768px) 50vw, 100vw', [320, 480, 640, 960, 1200])} alt={a.title} loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'auto'} className="w-full max-h-[350px] object-cover" style={stileFotoNonIngrandita(a.thumb ? a.focus_thumb : a.focus_image)} />
              )}
            </Link>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {a.category_name && a.category_slug && (
                  <Link href={`/rubrica/${a.category_slug}`} className="uppercase-cat hover:text-primary">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</Link>
                )}
                {a.author && <span className="meta-text">{diAutore(a)} {a.author.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
                <span className="meta-text">{fmtData(a.date, a.lang)}</span>
              </div>
              <Link href={`/news/${a.slug}`} className="block group">
                <h3 className="font-cooper font-semibold text-ink text-[20px] leading-6 sm:text-[24px] sm:leading-7 mt-2 mb-2 group-hover:text-primary transition-colors">{a.title}</h3>
                {a.subtitle && <p className="font-sans text-[15px] leading-[22px] text-corpo line-clamp-3 mb-2">{a.subtitle}</p>}
              </Link>
              <Link href={`/news/${a.slug}`} className="leggi">{leggiDi(a)}</Link>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-line py-12 my-10">
        <div className="container-tt">
          <BannerSlot slot="ultime-mid" variant="square" label="top" />
        </div>
      </div>

      <div className="container-tt mb-14">
        {arts.slice(6).map(a => (
          <div key={a.id} className="grid md:grid-cols-2 gap-x-[29px] gap-y-4 items-center border-b border-line pb-8 md:pb-[45px] mt-8">
            <Link href={`/news/${a.slug}`} className="block zoom-foto">
              {(a.thumb || a.image) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img {...imgProps(a.thumb || a.image!, '(min-width: 768px) 50vw, 100vw', [320, 480, 640, 960, 1200])} alt={a.title} loading="lazy" className="w-full max-h-[350px] object-cover" style={stileFotoNonIngrandita(a.thumb ? a.focus_thumb : a.focus_image)} />
              )}
            </Link>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {a.category_name && a.category_slug && (
                  <Link href={`/rubrica/${a.category_slug}`} className="uppercase-cat hover:text-primary">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</Link>
                )}
                {a.author && <span className="meta-text">{diAutore(a)} {a.author.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
                <span className="meta-text">{fmtData(a.date, a.lang)}</span>
              </div>
              <Link href={`/news/${a.slug}`} className="block group">
                <h3 className="font-cooper font-semibold text-ink text-[20px] leading-6 sm:text-[24px] sm:leading-7 mt-2 mb-2 group-hover:text-primary transition-colors">{a.title}</h3>
                {a.subtitle && <p className="font-sans text-[15px] leading-[22px] text-corpo line-clamp-3 mb-2">{a.subtitle}</p>}
              </Link>
              <Link href={`/news/${a.slug}`} className="leggi">{leggiDi(a)}</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
