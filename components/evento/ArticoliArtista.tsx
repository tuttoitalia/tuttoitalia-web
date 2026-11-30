import { imgProps } from '@/lib/img'
import type { Lang } from '@/lib/i18n'
import { TE } from '@/lib/eventi-i18n'

// Articoli gia' pubblicati sull'artista. I link vanno al sito principale con l'indirizzo
// ASSOLUTO: le pagine /news/ e /tags/ non esistono su eventi.tuttoitalia.ch, e un
// <Link> verso una rotta che qui non c'e' non sarebbe un link che funziona.
const WWW = 'https://www.tuttoitalia.ch'

export type ArticoloScheda = {
  /** Articolo nella lingua della pagina: la traduzione se c'e', altrimenti l'italiano (articoliInLingua, 30.11.2026). */
  slug: string
  title: string
  /** Data gia' scritta ("22 aprile 2026"). */
  data: string
  rubrica: string
  thumb: string | null
}

export default function ArticoliArtista({ nome, articoli, totale, tagSlug, lang = 'it' }: {
  lang?: Lang
  nome: string
  articoli: ArticoloScheda[]
  totale: number
  tagSlug: string | null
}) {
  if (!articoli.length) return null
  const t = TE[lang]
  return (
    <section aria-labelledby="ev-articoli-titolo" className="mt-14">
      <div className="bordered-title flex-wrap gap-y-1">
        <h2 id="ev-articoli-titolo" className="bt-heading">{t.articoliSu(nome)}</h2>
        {tagSlug
          ? <a href={`${WWW}/tags/${tagSlug}`} className="ev-link font-sans text-[14px] font-medium whitespace-nowrap">{t.tuttiArticoliSu(nome)}</a>
          : totale > articoli.length && <span className="meta-text whitespace-nowrap">{t.nArticoli(totale)}</span>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-[30px] gap-y-9">
        {articoli.map(a => (
          <a key={a.slug} href={`${WWW}/news/${a.slug}`} className="group block">
            <div className="zoom-foto aspect-[3/2] bg-line">
              {a.thumb && (
                // eslint-disable-next-line @next/next/no-img-element
                <img {...imgProps(a.thumb, '(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw', [320, 480, 640])}
                  alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
              )}
            </div>
            {a.rubrica && <span className="uppercase-cat text-adlabel mt-3 block">{a.rubrica}</span>}
            <h3 className="card-title mt-1 group-hover:text-primary transition-colors line-clamp-3">{a.title}</h3>
            <p className="meta-text mt-1.5">{a.data}</p>
          </a>
        ))}
      </div>
    </section>
  )
}
