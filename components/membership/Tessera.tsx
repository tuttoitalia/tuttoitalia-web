import type { Lang } from '@/lib/i18n'
import { TM } from './testi'

// Tessera Membro digitale: sulla pagina /membri come esempio, nell'account con i dati veri.
export default function Tessera({ lang, nome, numero, dal, tipo = 'membro', inclinata = false }: {
  lang: Lang; nome?: string; numero?: string; dal?: string | null; tipo?: string; inclinata?: boolean
}) {
  const t = (TM[lang] || TM.it).tessera
  const dalTesto = dal ? new Date(dal).toLocaleDateString(lang === 'en' ? 'en-GB' : `${lang}-CH`, { month: 'long', year: 'numeric' }) : '…'
  const sostenitore = tipo === 'sostenitore'
  return (
    <div role="img" aria-label={`${t.kicker}: ${nome || t.nome}`}
      className={`relative w-full max-w-[420px] aspect-[1.586] rounded-[22px] overflow-hidden p-6 sm:p-7 flex flex-col justify-between text-white shadow-[0_24px_50px_rgba(0,0,0,.3)] ${inclinata ? 'sm:-rotate-3' : ''}`}
      style={{ background: sostenitore ? 'linear-gradient(135deg,#10291C,#0B7A4B)' : 'rgb(11 122 75)' }}>
      <span aria-hidden className="absolute -right-16 -top-16 w-56 h-56 rounded-full border-[28px] border-white/[.07]" />
      <div className="flex items-start justify-between gap-3 relative">
        <span className="bg-white rounded-lg px-2.5 py-1.5 inline-flex">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="tuttoItalia.ch" className="h-5 w-auto block" />
        </span>
        <span className="font-cooper font-bold text-[12px] uppercase tracking-[.12em] text-white/80">{t.tipo[tipo] || t.tipo.membro}</span>
      </div>
      <div className="relative">
        <div className="font-cooper font-bold text-[22px] sm:text-[24px] leading-tight truncate">{nome || t.nome}</div>
        <div className="font-sans text-[13px] text-white/80 mt-1">{t.dal} {dalTesto} · {t.numero} {numero || '000000'}</div>
      </div>
    </div>
  )
}
