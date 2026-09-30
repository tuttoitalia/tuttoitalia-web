import type { Metadata } from 'next'
import Aziende from '@/components/lavoro/Aziende'
import { TL, PREF } from '@/lib/lavoro'

const B = 'https://www.tuttoitalia.ch'

export const metadata: Metadata = {
  title: 'Firmenbereich',
  description: 'Sie suchen italienischsprachiges Personal in der Schweiz? Veröffentlichen Sie Ihr Angebot kostenlos auf tuttoItalia.ch.',
  alternates: { canonical: `${B}/de/lavoro/aziende` },
  robots: { index: false },
}

export default function Page() {
  const t = TL.de
  return (
    <div className="container-tt pt-4 pb-16">
      <a href={`${PREF.de}/lavoro`} className="inline-flex items-center gap-1 font-sans text-[15px] text-primary py-2">‹ {t.torna}</a>
      <h1 className="font-cooper font-bold text-ink text-[28px] leading-[34px] sm:text-[38px] sm:leading-[44px] mt-1">{t.aTitolo}</h1>
      <p className="font-sans text-corpo text-[16px] mt-1.5 mb-6 max-w-[640px]">{t.aSub}</p>
      <Aziende lang="de" />
    </div>
  )
}
