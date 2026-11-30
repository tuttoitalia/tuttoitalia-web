'use client'

import { usePathname } from 'next/navigation'
import BannerSlot from '@/components/BannerSlot'
import { bannerTopVisibile } from '@/lib/impostazioni'
// spazio da riservare in testata, scritto a ogni build da scripts/banner-riserva.mjs
import datiRiserva from '@/content/banner-riserva.json'

type Formato = { w: number; h: number }
type DatiRiserva = { riserva?: Formato | null; home?: Formato | null; misura?: { l: number; a: number } | null; note?: Record<string, string>; vuotoIt?: boolean }
const DATI: DatiRiserva = (datiRiserva as unknown as DatiRiserva | null) ?? {}
const HOME = /^\/(?:de|fr|en)?$/

// Leaderboard sopra la testata, in una fascia grigia, con la stessa cornice degli
// altri banner: un filo di respiro sopra e sotto, cosi la cornice non tocca il bordo
// della finestra. Si nasconde sulle pagine col flag «Mostra banner TOP» spento nel
// gestionale (Menu & Home > Pagine): nemmeno la richiesta all'ad-server parte.
// usePathname vale gia' nella pagina statica generata, quindi niente sfarfallio.
export default function BannerTop() {
  const pathname = usePathname()
  if (!bannerTopVisibile(pathname)) return null
  // le home hanno un valore a parte solo se la Mappa banner vi mette campagne diverse
  const riserva = (HOME.test(pathname || '/') && DATI.home !== undefined ? DATI.home : DATI.riserva) ?? null
  return (
    // Attaccato al bordo alto della finestra: niente spazio sopra né sotto, così la base del
    // banner combacia con la base del rettangolo grigio (Cirano, 03.11.2026)
    <>
      <section className="bg-[rgb(var(--adfill))] pt-0 pb-0">
        <div className="container-tt">
          <BannerSlot slot="top-leaderboard" variant="leaderboard" label="lato"
            riserva={riserva} misuraRiserva={DATI.misura ?? null} misureNote={DATI.note} />
        </div>
      </section>
      {/* Senza JavaScript la risposta non arriva mai: niente fascia vuota. Fuori dalla section, che per i membri
          paganti globals.css nasconde solo se contiene il banner e nient'altro. */}
      {DATI.vuotoIt && <style dangerouslySetInnerHTML={{ __html: 'html[data-paese="it"] [data-banner-tipo="riserva"]{display:none}' }} />}
      <noscript><style dangerouslySetInnerHTML={{ __html: '[data-banner-tipo="riserva"]{display:none}' }} /></noscript>
    </>
  )
}
