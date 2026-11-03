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
    // Attaccato al bordo alto della finestra: niente spazio sopra né sotto, così la base del
    // banner combacia con la base del rettangolo grigio (Cirano, 03.11.2026)
    <section className="bg-[rgb(var(--adfill))] pt-0 pb-0">
      <div className="container-tt">
        <BannerSlot slot="top-leaderboard" variant="leaderboard" label="lato" />
      </div>
    </section>
  )
}
