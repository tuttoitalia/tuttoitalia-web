'use client'

import { imgProps, precaricaFoto } from '@/lib/img'
import { contaImpressione } from '@/lib/banner-impressioni'
import { bannerSpazio } from '@/lib/banner-scelta'
import { useCallback, useEffect, useRef, useState } from 'react'
import { pescaBanner } from '@/lib/pesca-banner'
import { stessoArgomento } from '@/lib/banner-link'
import { luogoBanner, paginaBanner } from '@/lib/banner-luogo'
import { posizioneBanner } from '@/lib/residenza'
import { FUOCO_BASE } from '@/lib/fuoco'

// Pubblicita' nella galleria a tutto schermo (Cirano, 28.10.2026): dopo N clic sulle frecce (o sui tasti
// freccia) esce un banner al posto della foto; mai nel carosello delle miniature ne'
// nella griglia dell'articolo. N si sceglie nella Mappa banner del gestionale (5-25), i banner sono
// quelli assegnati allo spazio galleria_foto (fissi o a rotazione). Senza banner non esce nulla.
const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
type BannerGalleria = { id: string; imageUrl: string; clickUrl: string; cliente?: string; peso?: number }
const PUB: Record<string, string> = { it: 'Pubblicità', de: 'Werbung', fr: 'Publicité', en: 'Advertisement' }
const CONTINUA: Record<string, string> = { it: 'Continua con le foto', de: 'Weiter zu den Fotos', fr: 'Continuer avec les photos', en: 'Continue with the photos' }

// Galleria foto dell'articolo con apertura a tutto schermo (lightbox), come su
// www.tuttoitalia.ch: click su una miniatura → immagine grande, frecce sinistra/
// destra, chiusura con X o Esc, striscia di miniature in basso. La griglia è la
// stessa di prima; cambia solo che le foto ora sono cliccabili.
// Come mostrarla si sceglie nell'editor dell'articolo (foto_meta.galleria_vista, Cirano 28.10.2026,
// simulazione «Galleria foto, carosello e mosaico»): griglia (di serie), mosaico (foto intere su
// colonne, senza tagli) o carosello (computer: una foto grande con frecce e miniature; telefono:
// foto da sfogliare col dito con la successiva che si intravede, puntini e frecce).
export type VistaGalleria = 'griglia' | 'mosaico' | 'carosello'
const PROSSIMA: Record<string, string> = { it: 'Foto successiva', de: 'Nächstes Foto', fr: 'Photo suivante', en: 'Next photo' }
const PRECEDENTE: Record<string, string> = { it: 'Foto precedente', de: 'Vorheriges Foto', fr: 'Photo précédente', en: 'Previous photo' }
const DI: Record<string, string> = { it: 'di', de: 'von', fr: 'sur', en: 'of' }
const INGRANDISCI: Record<string, string> = { it: 'Schermo intero', de: 'Vollbild', fr: 'Plein écran', en: 'Full screen' }

export default function Galleria({ images, titolo, soggetto, alts, fuochi, vista = 'carosello', lang = 'it' }: { images: string[]; titolo: string; soggetto?: string; alts?: (string | null)[]; fuochi?: (string | null)[]; vista?: VistaGalleria; lang?: string }) {
  // Per l'alt (SEO immagini) usa il titolo dell'articolo, non l'etichetta "Galleria".
  const base = soggetto || titolo
  // descrizione della singola foto (lib/foto-meta.ts) se c'e', altrimenti titolo + numero
  const altDi = (i: number) => alts?.[i] || `${base}, foto ${i + 1}`
  const [aperta, setAperta] = useState<number | null>(null)
  // pubblicita': regola e banner letti alla prima apertura; ad = banner mostrato e foto che viene dopo
  const [pub, setPub] = useState<{ ogni: number; banners: BannerGalleria[] } | null>(null)
  const [ad, setAd] = useState<{ b: BannerGalleria; poi: number } | null>(null)
  const clic = useRef(0)
  const letta = useRef(false)
  useEffect(() => {
    if (aperta === null || letta.current) return
    letta.current = true
    const path = window.location.pathname
    Promise.all([
      fetch(`${ADMIN}/api/pubblico/banner?action=galleria`).then(r => r.json()).catch(() => null),
      bannerSpazio('galleria_foto', path).catch(() => []),
    ]).then(([g, arr]) => {
      const banners = (Array.isArray(arr) ? arr as BannerGalleria[] : []).filter(b => b?.imageUrl && !stessoArgomento(path, b.imageUrl, b.clickUrl, b.cliente))
      setPub({ ogni: Math.max(1, Number(g?.ogni) || 10), banners })
    })
  }, [aperta])

  const chiudi = useCallback(() => { setAperta(null); setAd(null) }, [])
  // frecce e tasti: contano i clic; raggiunta la soglia esce la pubblicita' prima della foto
  const naviga = (dir: 1 | -1) => {
    if (aperta === null) return
    if (ad) { const poi = ad.poi; setAd(null); if (dir === 1) setAperta(poi); return }
    const dest = (aperta + dir + images.length) % images.length
    clic.current += 1
    if (pub && pub.banners.length && clic.current >= pub.ogni) {
      clic.current = 0
      const b = pescaBanner(pub.banners)
      if (b) {
        setAd({ b, poi: dest })
        contaImpressione(b.id)
        return
      }
    }
    setAperta(dest)
  }
  const navRef = useRef(naviga)
  navRef.current = naviga
  const vaiA = useCallback((i: number) => {
    setAperta(() => (i + images.length) % images.length)
  }, [images.length])

  // foto vicine scaricate in anticipo: la freccia mostra subito la successiva
  useEffect(() => {
    if (aperta === null || images.length < 2) return
    const n = images.length
    precaricaFoto([images[(aperta + 1) % n], images[(aperta - 1 + n) % n]], '100vw', [960, 1600, 2000])
  }, [aperta, images])

  // tastiera: le frecce navigano (si chiude solo con la X); blocca lo scroll del body quando aperta
  useEffect(() => {
    if (aperta === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') navRef.current(1)
      else if (e.key === 'ArrowLeft') navRef.current(-1)
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [aperta, images.length])

  // carosello: foto mostrata (computer) e foto in vista nella striscia del telefono
  const [cur, setCur] = useState(0)
  const pista = useRef<HTMLDivElement>(null)
  const suPista = () => {
    const el = pista.current
    if (!el) return
    const w = (el.firstElementChild as HTMLElement | null)?.offsetWidth || el.clientWidth
    setCur(Math.max(0, Math.min(images.length - 1, Math.round(el.scrollLeft / (w + 10)))))
  }
  const scorri = (d: number) => vaiSuPista(cur + d)
  const vaiSuPista = (i: number) => {
    const el = pista.current
    if (!el) return
    const w = (el.firstElementChild as HTMLElement | null)?.offsetWidth || el.clientWidth
    el.scrollTo({ left: Math.max(0, Math.min(images.length - 1, i)) * (w + 10), behavior: 'smooth' })
  }

  // carosello computer (Cirano, 03.11.2026, sul modello di radiolombardia.it): la striscia delle
  // miniature gira da sola e tiene al centro quella attiva, cosi' andando a destra arrivano le foto
  // successive; la stessa cosa nella striscia della lightbox
  const striscia = useRef<HTMLDivElement>(null)
  const strisciaTel = useRef<HTMLDivElement>(null)
  const strisciaLb = useRef<HTMLDivElement>(null)
  const centra = (el: HTMLDivElement | null, i: number) => {
    const t = el?.children[i] as HTMLElement | undefined
    if (!el || !t) return
    el.scrollTo({ left: t.offsetLeft - el.clientWidth / 2 + t.offsetWidth / 2, behavior: 'smooth' })
  }
  useEffect(() => { centra(striscia.current, cur); centra(strisciaTel.current, cur) }, [cur])
  useEffect(() => { if (aperta !== null) centra(strisciaLb.current, aperta) }, [aperta])
  useEffect(() => {
    if (vista !== 'carosello' || images.length < 2) return
    const n = images.length
    precaricaFoto([images[(cur + 1) % n], images[(cur - 1 + n) % n]], '(min-width: 1024px) 760px, 100vw', [640, 960, 1200])
  }, [cur, images, vista])

  if (!images || images.length === 0) return null

  const freccia = (dir: -1 | 1, cls: string, scuro = false) => (
    <button type="button" aria-label={dir < 0 ? (PRECEDENTE[lang] || PRECEDENTE.it) : (PROSSIMA[lang] || PROSSIMA.it)}
      onClick={() => (cls.includes('tel') ? scorri(dir) : setCur(c => (c + dir + images.length) % images.length))}
      className={`flex h-11 w-11 items-center justify-center rounded-full ${scuro ? 'bg-ink text-[rgb(var(--bg))]' : 'bg-white/90 text-[#15110F] border border-line'} ${cls}`}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d={dir < 0 ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} /></svg>
    </button>
  )

  return (
    <div className="mt-10">
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h2 className="font-cooper font-semibold text-[16px] leading-8 text-ink">{titolo}</h2>
        {vista === 'carosello' && images.length > 1 && <span className="font-sans text-[13px] text-meta sm:hidden">{cur + 1} / {images.length}</span>}
      </div>

      {vista === 'carosello' ? (<>
        {/* computer: barra con didascalia, contatore e frecce sopra la foto; sotto le miniature che girano */}
        <div className="hidden sm:block overflow-hidden rounded-2xl bg-[#15110F]">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3">
            <p className="min-w-0 font-sans text-[14px] font-semibold italic leading-snug text-white line-clamp-2">{alts?.[cur] || base}</p>
            {images.length > 1 && (
              <div className="flex flex-none items-center gap-1">
                <span className="mr-2 font-sans text-[13px] font-semibold text-white/85 tabular-nums">{cur + 1} {DI[lang] || DI.it} {images.length}</span>
                {([-1, 1] as const).map(dir => (
                  <button key={dir} type="button" onClick={() => setCur(c => (c + dir + images.length) % images.length)}
                    aria-label={dir < 0 ? (PRECEDENTE[lang] || PRECEDENTE.it) : (PROSSIMA[lang] || PROSSIMA.it)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d={dir < 0 ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} /></svg>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="relative flex h-[520px] items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <Media u={images[cur]} {...imgProps(images[cur], '(min-width: 1024px) 760px, 100vw', [640, 960, 1200])} alt={altDi(cur)} className="max-h-full max-w-full object-contain" />
            <button type="button" onClick={() => setAperta(cur)} aria-label={INGRANDISCI[lang] || INGRANDISCI.it}
              className="absolute right-3.5 top-3.5 flex h-10 w-10 items-center justify-center rounded-[10px] bg-black/55 text-white">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" /></svg>
            </button>
          </div>
          {images.length > 1 && (
            <div ref={striscia} className="relative flex gap-2 overflow-x-auto border-t border-white/10 px-3 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {images.map((g, i) => (
                <button key={i} type="button" onClick={() => setCur(i)} aria-label={`${titolo} ${i + 1}`}
                  className={`h-[64px] w-[96px] flex-none overflow-hidden rounded-md border-2 transition-opacity ${i === cur ? 'border-white opacity-100' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <Media u={g} {...imgProps(g, '100px', [160, 240])} alt="" loading="lazy" style={{ objectPosition: fuochi?.[i] || FUOCO_BASE }} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        {/* telefono: foto da sfogliare col dito, la successiva si intravede */}
        <div className="sm:hidden">
          <div ref={pista} onScroll={suPista} className="-mx-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto scroll-pl-4 px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {images.map((g, i) => (
              <button key={i} type="button" onClick={() => setAperta(i)} aria-label={`${titolo} ${i + 1}`}
                className="flex h-[440px] w-[82vw] max-w-[340px] flex-none snap-start items-center justify-center overflow-hidden rounded-2xl bg-[#15110F]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <Media u={g} {...imgProps(g, '82vw', [480, 640, 960])} alt={altDi(i)} loading={i < 2 ? 'eager' : 'lazy'} className="max-h-full max-w-full object-contain" />
              </button>
            ))}
          </div>
          {/* miniature al posto di frecce e puntini (Cirano, 14.11.2026, soluzione B): quella in vista col bordo rosso */}
          {images.length > 1 && (
            <div ref={strisciaTel} className="-mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {images.map((g, i) => (
                <button key={i} type="button" onClick={() => vaiSuPista(i)} aria-label={`${titolo} ${i + 1}`} aria-current={i === cur}
                  className={`h-[46px] w-[46px] flex-none overflow-hidden rounded-[10px] transition-opacity ${i === cur ? 'opacity-100 outline outline-[2.5px] outline-offset-2 outline-primary' : 'opacity-55'}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <Media u={g} {...imgProps(g, '46px', [120])} alt="" loading="lazy" style={{ objectPosition: fuochi?.[i] || FUOCO_BASE }} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </>) : vista === 'mosaico' ? (
        // mosaico: ogni foto intera, colonne come Pinterest
        <div className="columns-2 gap-2 sm:columns-3 sm:gap-3">
          {images.map((g, i) => (
            <button key={i} type="button" onClick={() => setAperta(i)} aria-label={`${titolo} ${i + 1}`}
              className="mb-2 block w-full break-inside-avoid overflow-hidden rounded-xl bg-line/40 zoom-foto cursor-zoom-in sm:mb-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <Media u={g} {...imgProps(g, '(min-width: 768px) 250px, 50vw', [240, 320, 480, 640])} alt={altDi(i)} loading="lazy" className="block h-auto w-full" />
            </button>
          ))}
        </div>
      ) : (
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {images.map((g, i) => (
          <button key={i} type="button" onClick={() => setAperta(i)}
            className="block zoom-foto cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label={`${titolo} ${i + 1}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <Media u={g} {...imgProps(g, '(min-width: 768px) 240px, 33vw', [240, 320, 480])} alt={altDi(i)} loading="lazy" style={{ objectPosition: fuochi?.[i] || FUOCO_BASE }} className="w-full h-40 object-cover" />
          </button>
        ))}
      </div>
      )}

      {aperta !== null && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col" role="dialog" aria-modal="true">
          {/* chiudi */}
          <button type="button" onClick={chiudi} aria-label="Chiudi"
            className="absolute top-4 right-4 z-10 w-11 h-11 flex items-center justify-center text-white/80 hover:text-white">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>

          {/* immagine grande + frecce */}
          <div className="flex-1 min-h-0 flex items-center justify-center px-3 sm:px-16 py-6" onClick={e => e.stopPropagation()}>
            {images.length > 1 && (
              <button type="button" onClick={() => naviga(-1)} aria-label="Precedente"
                className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center text-white/70 hover:text-white">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
              </button>
            )}
            {ad ? (
              <div className="max-h-full max-w-full flex flex-col items-center gap-3">
                <span className="text-[11px] font-bold tracking-[.16em] uppercase text-white/70">{PUB[lang] || PUB.it}</span>
                <a href={ad.b.clickUrl || undefined} target="_blank" rel="sponsored noopener noreferrer" className="block min-h-0"
                  onClick={() => fetch(`${ADMIN}/api/pubblico/banner?action=click&id=${ad.b.id}`, { keepalive: true }).catch(() => {})}>
                  {/\.(mp4|webm)(\?|$)/i.test(ad.b.imageUrl)
                    ? <video src={ad.b.imageUrl} autoPlay muted loop playsInline className="max-h-[calc(100vh-220px)] max-w-full object-contain" />
                    // eslint-disable-next-line @next/next/no-img-element
                    : <img src={ad.b.imageUrl} alt={ad.b.cliente || PUB[lang] || PUB.it} className="max-h-[calc(100vh-220px)] max-w-full object-contain" />}
                </a>
                <button type="button" onClick={() => naviga(1)} className="rounded-full border border-white/40 px-4 py-1.5 text-[14px] font-semibold text-white hover:bg-white hover:text-black transition-colors">{CONTINUA[lang] || CONTINUA.it} ›</button>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <Media u={images[aperta]} {...imgProps(images[aperta], '100vw', [960, 1600, 2000])} alt={altDi(aperta)} className="max-h-full max-w-full object-contain select-none" />
            )}
            {images.length > 1 && (
              <button type="button" onClick={() => naviga(1)} aria-label="Successiva"
                className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center text-white/70 hover:text-white">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
              </button>
            )}
          </div>

          {/* striscia miniature */}
          {images.length > 1 && (
            <div className="flex-none px-3 pb-5" onClick={e => e.stopPropagation()}>
              <div ref={strisciaLb} className="relative flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>:first-child]:ml-auto [&>:last-child]:mr-auto">
                {images.map((g, i) => (
                  <button key={i} type="button" onClick={() => { setAd(null); vaiA(i) }} aria-label={`Foto ${i + 1}`}
                    className={`flex-none w-[74px] h-[54px] overflow-hidden rounded-sm transition-opacity ${i === aperta ? 'ring-2 ring-white opacity-100' : 'opacity-50 hover:opacity-90'}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <Media u={g} {...imgProps(g, '120px', [160, 240])} alt={altDi(i)} loading="lazy" style={{ objectPosition: fuochi?.[i] || FUOCO_BASE }} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Le gallerie possono contenere anche video (Cirano, 07.12.2026): stesse classi della foto,
// con i comandi del lettore solo nelle viste grandi.
const eVideo = (u: string) => /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(u)
function Media({ u, ...img }: React.ImgHTMLAttributes<HTMLImageElement> & { u: string }) {
  if (!eVideo(u)) return <img {...img} alt={img.alt ?? ''} /> // eslint-disable-line @next/next/no-img-element
  const grande = /object-contain/.test(img.className || '')
  return <video src={`${u}#t=0.1`} className={img.className} style={img.style} muted={!grande} playsInline preload="metadata" controls={grande} />
}
