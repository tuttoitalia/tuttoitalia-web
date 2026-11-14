// Fotografi di un articolo (14.11.2026, Cirano: «massima visibilità ai fotografi»): sotto il testo e la
// galleria, un riquadro per ogni fotografo collegato nel gestionale (editor dell'articolo > Fotografi) con
// foto, nome, luogo e il link alla sua pagina /fotografi/<slug>. Vale per i fotografi di tuttoItalia e
// per gli esterni del registro.
import Link from '@/components/Link'
import type { Lang } from '@/lib/i18n'
import { fotografoBySlug, fotografoPath, luogoFotografo } from '@/lib/fotografi'
import { imgProps } from '@/lib/img'

const T: Record<Lang, { fotoDi: string; tutte: string }> = {
  it: { fotoDi: 'Foto di', tutte: 'Tutte le sue foto' },
  de: { fotoDi: 'Fotos von', tutte: 'Alle Fotos' },
  fr: { fotoDi: 'Photos de', tutte: 'Toutes ses photos' },
  en: { fotoDi: 'Photos by', tutte: 'All photos' },
}

export default function FirmaFotografi({ slugs, lang }: { slugs: string[]; lang: Lang }) {
  const lista = [...new Set(slugs)].map(s => fotografoBySlug(s)).filter((f): f is NonNullable<typeof f> => !!f)
  if (!lista.length) return null
  const t = T[lang]
  return (
    <div className="mt-8 grid sm:grid-cols-2 gap-3">
      {lista.map(f => {
        const luogo = luogoFotografo(f, lang)
        const href = fotografoPath(f.slug, lang)
        return (
          <div key={f.slug} className="rounded-xl border border-line bg-card p-4 flex items-center gap-3.5">
            {f.foto && /* eslint-disable-next-line @next/next/no-img-element */
              <img {...imgProps(f.foto, '56px', [112])} alt={f.nome} loading="lazy" className="w-14 h-14 rounded-full object-cover flex-none bg-line/50" />}
            <div className="min-w-0">
              <div className="meta-text">{t.fotoDi}</div>
              <Link href={href} className="font-cooper font-semibold text-[17px] text-ink hover:text-primary transition-colors">{f.nome}</Link>
              {luogo && <div className="font-sans text-[13px] text-meta">{luogo}</div>}
              <Link href={href} className="font-sans text-[13px] font-semibold text-primary hover:underline">{t.tutte} ›</Link>
            </div>
          </div>
        )
      })}
    </div>
  )
}
