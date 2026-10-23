'use client'

// Barra fissa in fondo allo schermo del telefono, nella pagina di un concorso aperto (versione premium,
// 23.10.2026): quanto manca alla chiusura e il pulsante Partecipa, visibili da qualunque punto della pagina.
// Si vede solo finche' le iscrizioni sono aperte (stato vero dal gestionale) e sparisce sul computer.
import type { FaseConcorso } from '@/lib/concorsi'
import { faseEffettiva, useStatoLive } from './StatoLive'
import ChiudeTra from './ChiudeTra'
import type { LangConc } from './formato'
import { TP } from './lingua'
import { useGiaPartecipato } from './giaPartecipato'

export default function BarraPartecipa({ slug, fase, chiude, premio, lang }: { slug: string; fase: FaseConcorso; chiude: string | null; premio: string; lang: LangConc }) {
  const f = faseEffettiva(fase, useStatoLive(slug))
  const gia = useGiaPartecipato(slug)
  if (f !== 'aperto' || gia) return null
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-[#ecdcae] bg-white/95 px-4 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-2.5 backdrop-blur dark:border-white/10 dark:bg-[#161512]/95 lg:hidden">
      <div className="min-w-0 truncate font-sans text-[13px] text-meta">
        <ChiudeTra quando={chiude} lang={lang} />
        {premio && <span className="ml-2 hidden min-[400px]:inline">{premio}</span>}
      </div>
      <a href="#partecipa" className="conc-btn conc-btn-piccolo shrink-0">{TP[lang].partecipa} ›</a>
    </div>
  )
}
