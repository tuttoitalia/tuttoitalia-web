import type { Metadata } from 'next'
import Aziende from '@/components/lavoro/Aziende'
import { TL, PREF } from '@/lib/lavoro'

const B = 'https://www.tuttoitalia.ch'

export const metadata: Metadata = {
  title: 'Company area',
  description: 'Looking for Italian-speaking staff in Switzerland? Post your job for free on tuttoItalia.ch.',
  alternates: { canonical: `${B}/en/lavoro/aziende` },
  robots: { index: false },
}

export default function Page() {
  const t = TL.en
  return (
    <div className="container-tt pt-4 pb-16">
      <a href={`${PREF.en}/lavoro`} className="inline-flex items-center gap-1 font-sans text-[15px] text-primary py-2">‹ {t.torna}</a>
      <h1 className="font-cooper font-bold text-ink text-[28px] leading-[34px] sm:text-[38px] sm:leading-[44px] mt-1">{t.aTitolo}</h1>
      <p className="font-sans text-corpo text-[16px] mt-1.5 mb-6 max-w-[640px]">{t.aSub}</p>
      <Aziende lang="en" />
    </div>
  )
}
