import type { Lang } from '@/lib/i18n'
import { PREF } from '@/lib/lavoro'

// Le due anime della sezione Lavoro: offerte delle aziende (/lavoro) e persone che cercano lavoro (/lavoro/cerco).
const TESTI: Record<Lang, { offerte: string; cerco: string }> = {
  it: { offerte: 'Offerte di lavoro', cerco: 'Cerco lavoro' },
  de: { offerte: 'Stellenangebote', cerco: 'Suche Stelle' },
  fr: { offerte: 'Offres d\'emploi', cerco: 'Je cherche un emploi' },
  en: { offerte: 'Job offers', cerco: 'Looking for work' },
}

export default function SchedeLavoro({ lang, attiva }: { lang: Lang; attiva: 'offerte' | 'cerco' }) {
  const t = TESTI[lang] || TESTI.it
  const voci = [
    { k: 'offerte', href: `${PREF[lang]}/lavoro`, testo: t.offerte },
    { k: 'cerco', href: `${PREF[lang]}/lavoro/cerco`, testo: t.cerco },
  ] as const
  return (
    // Segmenti nello stile del menu delle rubriche (22.10.2026): la scheda attiva e' bianca in rilievo.
    <nav aria-label={t.offerte} className="inline-flex max-w-full gap-[3px] overflow-x-auto no-scrollbar rounded-xl bg-line/60 p-1">
      {voci.map(v => (
        <a key={v.k} href={v.href} aria-current={attiva === v.k ? 'page' : undefined}
          className={`shrink-0 rounded-[9px] px-4 py-2.5 font-cooper font-bold text-[14px] leading-none transition-colors ${attiva === v.k ? 'bg-card text-ink shadow-[0_1px_3px_rgba(0,0,0,.12)]' : 'text-corpo hover:text-ink hover:bg-card/60'}`}>
          {v.testo}
        </a>
      ))}
    </nav>
  )
}
