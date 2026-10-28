'use client'

import { imgProps } from '@/lib/img'
import { useCallback, useEffect, useRef, useState } from 'react'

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
const INGRANDISCI: Record<string, string> = { it: 'Schermo intero', de: 'Vollbild', fr: 'Plein écran', en: 'Full screen' }

export default function Galleria({ images, titolo, soggetto, alts, vista = 'griglia', lang = 'it' }: { images: string[]; titolo: string; soggetto?: string; alts?: (string | null)[]; vista?: VistaGalleria; lang?: string }) {
  // Per l'alt (SEO immagini) usa il titolo dell'articolo, non l'etichetta "Galleria".
  const base = soggetto || titolo
  // descrizione della singola foto (lib/foto-meta.ts) se c'e', altrimenti titolo + numero
  const altDi = (i: number) => alts?.[i] || `${base}, foto ${i + 1}`
  const [aperta, setAperta] = useState<number | null>(null)

  const chiudi = useCallback(() => setAperta(null), [])
  const vaiA = useCallback((i: number) => {
    setAperta(() => (i + images.length) % images.length)
  }, [images.length])

  // tastiera: le frecce navigano (si chiude solo con la X); blocca lo scroll del body quando aperta
  useEffect(() => {
    if (aperta === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setAperta(p => (p === null ? p : (p + 1) % images.length))
      else if (e.key === 'ArrowLeft') setAperta(p => (p === null ? p : (p - 1 + images.length) % images.length))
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
  const scorri = (d: number) => {
    const el = pista.current
    if (!el) return
    const w = (el.firstElementChild as HTMLElement | null)?.offsetWidth || el.clientWidth
    el.scrollTo({ left: Math.max(0, Math.min(images.length - 1, cur + d)) * (w + 10), behavior: 'smooth' })
  }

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
        {vista === 'carosello' && images.length > 1 && <span className="font-sans text-[13px] text-meta">{cur + 1} / {images.length}</span>}
      </div>

      {vista === 'carosello' ? (<>
        {/* computer: una foto grande intera, frecce, schermo intero, miniature */}
        <div className="hidden sm:block">
          <div className="relative flex h-[560px] items-center justify-center overflow-hidden rounded-2xl bg-[#15110F]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...imgProps(images[cur], '(min-width: 1024px) 760px, 100vw', [640, 960, 1200])} alt={altDi(cur)} className="max-h-full max-w-full object-contain" />
            {images.length > 1 && <>
              {freccia(-1, 'absolute left-3.5 top-1/2 -translate-y-1/2')}
              {freccia(1, 'absolute right-3.5 top-1/2 -translate-y-1/2')}
            </>}
            <button type="button" onClick={() => setAperta(cur)} aria-label={INGRANDISCI[lang] || INGRANDISCI.it}
              className="absolute right-3.5 top-3.5 flex h-10 w-10 items-center justify-center rounded-[10px] bg-black/55 text-white">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" /></svg>
            </button>
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {images.map((g, i) => (
                <button key={i} type="button" onClick={() => setCur(i)} aria-label={`${titolo} ${i + 1}`}
                  className={`h-[90px] w-[72px] flex-none overflow-hidden rounded-[10px] border-[3px] transition-opacity ${i === cur ? 'border-primary opacity-100' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...imgProps(g, '80px', [160, 240])} alt="" loading="lazy" className="h-full w-full object-cover" />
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
                <img {...imgProps(g, '82vw', [480, 640, 960])} alt={altDi(i)} loading={i < 2 ? 'eager' : 'lazy'} className="max-h-full max-w-full object-contain" />
              </button>
            ))}
          </div>
          {images.length > 1 && (
            <div className="mt-3.5 flex items-center justify-center gap-3.5">
              {freccia(-1, 'tel')}
              <div className="flex max-w-[60vw] flex-wrap justify-center gap-1.5" aria-hidden>
                {images.map((_, i) => <span key={i} className={`block h-[7px] rounded-full transition-all ${i === cur ? 'w-[18px] bg-primary' : 'w-[7px] bg-line'}`} />)}
              </div>
              {freccia(1, 'tel', true)}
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
              <img {...imgProps(g, '(min-width: 768px) 250px, 50vw', [240, 320, 480, 640])} alt={altDi(i)} loading="lazy" className="block h-auto w-full" />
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
            <img {...imgProps(g, '(min-width: 768px) 240px, 33vw', [240, 320, 480])} alt={altDi(i)} loading="lazy" className="w-full h-40 object-cover" />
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
              <button type="button" onClick={() => vaiA(aperta - 1)} aria-label="Precedente"
                className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center text-white/70 hover:text-white">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
              </button>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...imgProps(images[aperta], '100vw', [960, 1600, 2000])} alt={altDi(aperta)} className="max-h-full max-w-full object-contain select-none" />
            {images.length > 1 && (
              <button type="button" onClick={() => vaiA(aperta + 1)} aria-label="Successiva"
                className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center text-white/70 hover:text-white">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
              </button>
            )}
          </div>

          {/* striscia miniature */}
          {images.length > 1 && (
            <div className="flex-none overflow-x-auto px-3 pb-5" onClick={e => e.stopPropagation()}>
              <div className="flex gap-2 justify-center min-w-min mx-auto">
                {images.map((g, i) => (
                  <button key={i} type="button" onClick={() => vaiA(i)} aria-label={`Foto ${i + 1}`}
                    className={`flex-none w-[74px] h-[54px] overflow-hidden rounded-sm transition-opacity ${i === aperta ? 'ring-2 ring-white opacity-100' : 'opacity-50 hover:opacity-90'}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img {...imgProps(g, '120px', [160, 240])} alt={altDi(i)} loading="lazy" className="w-full h-full object-cover" />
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
