'use client'

import { pescaBanner } from '@/lib/pesca-banner'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath } from '@/lib/i18n'
import { BANNER_SEGNAPOSTO } from '@/lib/banner-placeholder'
import { linkSegnaposto, nuovaSchedaSegnaposto, stessoArgomento } from '@/lib/banner-link'
import { imgW } from '@/lib/img'
import { luogoBanner, paginaBanner } from '@/lib/banner-luogo'
import { posizioneBanner } from '@/lib/residenza'
import { senzaTrattinoDeep } from '@/lib/senza-trattino.mjs'
import AdCode from '@/components/AdCode'
import { paginaSenzaPubblicita, senzaPubblicita, useCambioPagante } from '@/lib/pagante'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const LABEL: Record<string, string> = { it: 'Pubblicità', de: 'Werbung', fr: 'Publicité', en: 'Advertising' }

// Mappa slot sito -> posizione nella timeline del gestionale (come BannerSlot).
// home-bg-2 e' a listino nel gestionale come «Prima pagina · Sfondo a tutta larghezza» (21.10.2026).
// Così i background banner sono GESTITI e PIANIFICATI dalla timetable di
// my.tuttoitalia.ch. Se una posizione non ha campagne attive → segnaposto.
const POSIZIONE: Record<string, string> = {
  'home-bg-1': 'home_background',
  'home-bg-2': 'home_background_2',
}

type Banner = { id: string; tipo?: 'immagine' | 'codice'; imageUrl?: string; clickUrl?: string; cliente?: string; codice?: string; peso?: number }

// Background banner (wallpaper) a tutto sfondo: la grafica è mostrata intera e
// centrata (bg-contain, niente ritaglio) con un margine del 10% su tutti i lati.
// Il creativo arriva dall'ad-server (timeline campagne); se non c'è una campagna
// attiva mostra un creativo segnaposto dal pool "background".
// IN PAUSA (30.09.2026, richiesta di Cirano): i banner di sfondo non si mostrano, ne' in
// home ne' negli articoli (niente spazio vuoto, niente richieste all'ad-server).
// Per riattivarli: SFONDO_IN_PAUSA = false e ricostruire il sito.
const SFONDO_IN_PAUSA = true

export default function BackgroundBanner({ slot }: { slot: string }) {
  if (SFONDO_IN_PAUSA) return null
  return <BackgroundBannerAttivo slot={slot} />
}

function BackgroundBannerAttivo({ slot }: { slot: string }) {
  const [banner, setBanner] = useState<Banner | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const lang = langFromPath(pathname || '/')

  // Mai lo sfondo dello stesso evento della pagina (regola in lib/banner-link.ts).
  const pool = (BANNER_SEGNAPOSTO.background || []).filter(src => !stessoArgomento(pathname, src))
  const placeholder = pool.length
    ? pool[Math.abs([...slot].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % pool.length]
    : null

  const cambioPagante = useCambioPagante()
  useEffect(() => {
    if (senzaPubblicita()) return   // membership a pagamento: niente pubblicità
    let alive = true
    const pos = POSIZIONE[slot] ?? (slot.startsWith('articolo') ? 'articolo_background' : slot)
    fetch(`${ADMIN}/api/pubblico/banner?action=getBanners&position=${encodeURIComponent(pos)}${luogoBanner()}${posizioneBanner()}${paginaBanner(pathname)}`)
      .then(r => (r.ok ? r.json() : null))
      .then(senzaTrattinoDeep) // niente trattino lungo nei testi dei banner
      .then((arr: Banner[] | null) => {
        if (alive && Array.isArray(arr) && arr.length) { const b = pescaBanner(arr.filter(x => !stessoArgomento(pathname, x.imageUrl, x.clickUrl))); if (b) setBanner(b) }
      })
      .catch(() => {})
    return () => { alive = false }
  }, [slot, cambioPagante])

  useEffect(() => {
    if (!banner || !ref.current) return
    const el = ref.current
    const io = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) {
        fetch(`${ADMIN}/api/pubblico/banner?action=impression&id=${banner.id}`, { keepalive: true }).catch(() => {})
        io.disconnect()
      }
    }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [banner])

  const codice = banner?.tipo === 'codice' ? banner.codice : null
  const img = banner?.imageUrl || placeholder
  if ((!codice && !img) || paginaSenzaPubblicita(pathname)) return null

  // Banner a tutto sfondo. Su MOBILE resta a tutto schermo, da bordo a bordo
  // (bg-cover, inset-0). Da tablet in su la grafica è mostrata INTERA e centrata
  // (bg-contain, niente ritaglio) con un margine del 10% su tutti i lati.
  const sfondo = (
    <div className="relative w-full h-screen min-h-[520px]">
      <div
        className="absolute inset-0 bg-center bg-cover bg-no-repeat sm:inset-[10%] sm:bg-contain"
        style={{ backgroundImage: `url("${imgW(img, 1600)}")` }}
        role="img"
        aria-label={LABEL[lang] || LABEL.it}
      />
    </div>
  )

  return (
    <section ref={ref} data-pubblicita data-banner-tipo={codice || banner?.imageUrl ? 'campagna' : 'segnaposto'} className="w-full my-12">
      <div className="ad-label mb-2">{LABEL[lang] || LABEL.it}</div>
      {codice ? (
        <div className="container-tt"><AdCode html={codice} /></div>
      ) : banner?.clickUrl ? (
        <a href={banner.clickUrl} target="_blank" rel="noopener noreferrer sponsored" className="block"
          onClick={() => { fetch(`${ADMIN}/api/pubblico/banner?action=click&id=${banner.id}`, { keepalive: true }).catch(() => {}) }}>
          {sfondo}
        </a>
      ) : !banner && placeholder && linkSegnaposto(placeholder) ? (
        // segnaposto con il link scelto nel gestionale (Campagne > Banner segnaposto, 28.10.2026)
        <a href={linkSegnaposto(placeholder)!} className="block"
          {...(nuovaSchedaSegnaposto(placeholder) ? { target: '_blank', rel: 'noopener noreferrer sponsored' } : {})}>
          {sfondo}
        </a>
      ) : sfondo}
    </section>
  )
}
