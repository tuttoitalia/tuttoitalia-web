import ChiediChat from '@/components/ChiediChat'
import BannerSlot from '@/components/BannerSlot'
import type { Lang } from '@/lib/i18n'
import { CHAT } from '@/lib/i18n'

export function ChiediPage({ lang }: { lang: Lang }) {
  const t = CHAT[lang]
  return (
    <div className="container-tt py-8 sm:py-12">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center gap-2 text-primary font-cooper font-bold text-sm mb-2">Tuttoitalia intelligente</div>
        <h1 className="font-cooper font-bold text-ink text-[30px] sm:text-[40px] leading-tight">{t.titolo}</h1>
        <p className="mt-3 text-[16px] text-night/70">{t.sottotitolo}</p>
      </div>
      <ChiediChat lang={lang} />
      <div className="mt-10 bg-[rgb(var(--adfill))] py-8 flex justify-center">
        <BannerSlot slot="chiedi-bottom" variant="leaderboard" lang={lang} label="bottom" />
      </div>
    </div>
  )
}
