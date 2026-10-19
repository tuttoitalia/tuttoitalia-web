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
    <nav aria-label={t.offerte} className="flex gap-2 overflow-x-auto no-scrollbar">
      {voci.map(v => (
        <a key={v.k} href={v.href} aria-current={attiva === v.k ? 'page' : undefined}
          className={`shrink-0 rounded-full border px-4 py-2 font-cooper font-semibold text-[15px] leading-none transition-colors ${attiva === v.k ? 'bg-ink text-page border-ink' : 'bg-card text-ink border-line hover:border-ink'}`}>
          {v.testo}
        </a>
      ))}
    </nav>
  )
}
