import type { Metadata } from 'next'
import { LAVORO_PUBBLICO } from '@/lib/lavoro-lancio'
import Pubblica from '@/components/lavoro/Pubblica'
import { TL, PREF } from '@/lib/lavoro'

const B = 'https://www.tuttoitalia.ch'

export const metadata: Metadata = {
  title: 'Stellenangebot kostenlos veröffentlichen',
  description: 'Sie suchen italienischsprachiges Personal in der Schweiz? Veröffentlichen Sie Ihr Angebot kostenlos auf tuttoItalia.ch.',
  alternates: { canonical: `${B}/de/lavoro/pubblica`, languages: { 'it-CH': `${B}/lavoro/pubblica`, 'de-CH': `${B}/de/lavoro/pubblica`, 'fr-CH': `${B}/fr/lavoro/pubblica`, 'en': `${B}/en/lavoro/pubblica`, 'x-default': `${B}/lavoro/pubblica` } },
  ...(LAVORO_PUBBLICO ? {} : { robots: { index: false } }),
}

export default function Page() {
  const t = TL.de
  return (
    <div className="container-tt pt-4 pb-16">
      <a href={`${PREF.de}/lavoro`} className="inline-flex items-center gap-1 font-sans text-[15px] text-primary py-2">‹ {t.torna}</a>
      <h1 className="font-cooper font-bold text-ink text-[28px] leading-[34px] sm:text-[38px] sm:leading-[44px] mt-1">{t.pTitolo}</h1>
      <p className="font-sans text-corpo text-[16px] mt-1.5 mb-6 max-w-[640px]">{t.pSub}</p>
      <Pubblica lang="de" />
    </div>
  )
}
