'use client'

import { usePathname } from 'next/navigation'
import BannerSlot from '@/components/BannerSlot'
import { bannerTopVisibile } from '@/lib/impostazioni'

// Leaderboard sopra la testata, in una fascia grigia, con la stessa cornice degli
// altri banner: un filo di respiro sopra e sotto, cosi la cornice non tocca il bordo
// della finestra. Si nasconde sulle pagine col flag «Mostra banner TOP» spento nel
// gestionale (Menu & Home > Pagine): nemmeno la richiesta all'ad-server parte.
// usePathname vale gia' nella pagina statica generata, quindi niente sfarfallio.
export default function BannerTop() {
  const pathname = usePathname()
  if (!bannerTopVisibile(pathname)) return null
  return (
    <section className="bg-line/60 pt-3 pb-3">
      <div className="container-tt">
        <BannerSlot slot="top-leaderboard" variant="leaderboard" label="bottom" />
      </div>
    </section>
  )
}
