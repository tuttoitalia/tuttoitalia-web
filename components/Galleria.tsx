'use client'

import { imgProps } from '@/lib/img'
import { useCallback, useEffect, useState } from 'react'

// Galleria foto dell'articolo con apertura a tutto schermo (lightbox), come su
// www.tuttoitalia.ch: click su una miniatura → immagine grande, frecce sinistra/
// destra, chiusura con X o Esc, striscia di miniature in basso. La griglia è la
// stessa di prima; cambia solo che le foto ora sono cliccabili.
export default function Galleria({ images, titolo, soggetto, alts }: { images: string[]; titolo: string; soggetto?: string; alts?: (string | null)[] }) {
  // Per l'alt (SEO immagini) usa il titolo dell'articolo, non l'etichetta "Galleria".
  const base = soggetto || titolo
  // descrizione della singola foto (lib/foto-meta.ts) se c'e', altrimenti titolo + numero
  const altDi = (i: number) => alts?.[i] || `${base}, foto ${i + 1}`
  const [aperta, setAperta] = useState<number | null>(null)

  const chiudi = useCallback(() => setAperta(null), [])
  const vaiA = useCallback((i: number) => {
    setAperta(() => (i + images.length) % images.length)
  }, [images.length])

  // tastiera: Esc chiude, frecce navigano; blocca lo scroll del body quando aperta
  useEffect(() => {
    if (aperta === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') chiudi()
      else if (e.key === 'ArrowRight') setAperta(p => (p === null ? p : (p + 1) % images.length))
      else if (e.key === 'ArrowLeft') setAperta(p => (p === null ? p : (p - 1 + images.length) % images.length))
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [aperta, images.length, chiudi])

  if (!images || images.length === 0) return null

  return (
    <div className="mt-10">
      <h2 className="font-cooper font-semibold text-[16px] leading-8 text-ink mb-3">{titolo}</h2>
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

      {aperta !== null && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col" role="dialog" aria-modal="true"
          onClick={chiudi}>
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
