// Riquadro «Offerte di lavoro» in home: le ultime offerte presenti al build. Componente
// server, niente JavaScript nel browser. Non compare se non ci sono offerte.
import type { Lang } from '@/lib/i18n'
import { offerteLista } from '@/lib/lavoro-dati'
import { TL, PREF, fmtLuogo, fmtPerc } from '@/lib/lavoro'
import { LAVORO_PUBBLICO } from '@/lib/lavoro-lancio'

const TITOLO: Record<Lang, string> = { it: 'Offerte di lavoro', de: 'Stellenangebote', fr: "Offres d'emploi", en: 'Job offers' }

export default function HomeLavoro({ lang }: { lang: Lang }) {
  const t = TL[lang]
  const offerte = offerteLista(lang).slice(0, 4)
  if (!LAVORO_PUBBLICO || !offerte.length) return null
  return (
    <section className="container-tt mb-14">
      <div className="bordered-title flex items-center justify-between gap-3 flex-wrap">
        <h2 className="bt-heading">{TITOLO[lang]}</h2>
        <a href={`${PREF[lang]}/lavoro`} className="leggi">{t.altreOfferte}</a>
      </div>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {offerte.map(o => (
          <li key={o.id}>
            <a href={`${PREF[lang]}/lavoro/${o.slug}`} className="block h-full rounded-2xl border border-line bg-card p-4 hover:border-ink/40 transition-colors">
              <span className="block font-cooper font-bold text-ink text-[17px] leading-[22px]">{o.titolo}</span>
              <span className="block font-sans text-[15px] text-corpo mt-1 truncate">{o.azienda}</span>
              <span className="block font-sans text-[14px] text-meta mt-1">{[fmtLuogo(o), fmtPerc(o)].filter(Boolean).join(' · ')}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 font-sans text-[15px] text-corpo">{t.aziendeTitolo} <a href={`${PREF[lang]}/lavoro/pubblica`} className="text-primary font-semibold underline underline-offset-2">{t.pubblicaGratis}</a></p>
    </section>
  )
}
