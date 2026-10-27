import Link from '@/components/Link'
import type { Evento } from '@/lib/eventi'
import { stileFotoCentrata } from '@/lib/foto-focus'
import { imgProps } from '@/lib/img'
import { fmtData, type Lang } from '@/lib/i18n'
import { eventoPathL, dataEv, nomeCitta, nomeCategoria } from '@/lib/eventi-i18n'

// Card evento riusabile (lista + correlati). Locandina o placeholder scuro col titolo.
export default function EventoCard({ e, lang = 'it' }: { e: Evento; lang?: Lang }) {
  return (
    <Link href={eventoPathL(e.slug, lang)} className="group block">
      <div className="w-full h-[150px] bg-line overflow-hidden relative">
        {e.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...imgProps(e.image, '(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw', [320, 480, 640])} alt={e.title} loading="lazy" style={stileFotoCentrata(e.focus, 2)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full bg-night flex items-center justify-center px-3">
            <span className="font-cooper text-white/85 text-[15px] text-center leading-tight">{e.title}</span>
          </div>
        )}
        {e.mediaPartner && (
          <span className="absolute top-2 left-2 text-[10px] font-semibold uppercase tracking-wide bg-primary text-white px-2 py-0.5 rounded-full">Media Partner</span>
        )}
        {e.soldOut && (
          <span className="absolute top-2 right-2 text-[10px] font-semibold uppercase tracking-wide bg-night text-white px-2 py-0.5 rounded-full">Sold out</span>
        )}
      </div>
      {e.category && <span className="uppercase-cat text-adlabel mt-3 block">{nomeCategoria(e.category, lang)}</span>}
      <h3 className="font-cooper font-semibold text-[16px] leading-5 text-ink group-hover:text-[#0a7343] transition-colors mt-1">{e.title}</h3>
      <p className="meta-text mt-1">{[lang === 'it' ? fmtData(e.date, 'it') : dataEv(e.date, lang), nomeCitta(e.city, lang)].filter(Boolean).join(' · ')}</p>
    </Link>
  )
}
