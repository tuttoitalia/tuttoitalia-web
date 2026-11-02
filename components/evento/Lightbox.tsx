'use client'

import { useEffect, useRef } from 'react'
import { imgProps, imgW, precaricaFoto } from '@/lib/img'
import { IcChevron, IcChiudi, IcEsterno } from './Icone'
import type { Lang } from '@/lib/i18n'
import { TE } from '@/lib/eventi-i18n'

// Lightbox a tutto schermo per locandina e gallerie della scheda evento.
// Usa l'elemento <dialog> aperto con showModal(): il browser tiene il focus dentro la
// finestra, chiude con Esc e rimette il focus sul pulsante che l'ha aperta. Qui si
// aggiungono le frecce, le miniature e la chiusura con il clic fuori dalla foto.
// Le immagini del contenuto grande e delle miniature nascono solo quando si apre.
export default function Lightbox({ immagini, indice, onIndice, onChiudi, titolo, alt, link, lang = 'it' }: {
  lang?: Lang
  immagini: string[]
  indice: number
  onIndice: (i: number) => void
  onChiudi: () => void
  /** Nome accessibile della finestra e testo della barra in alto. */
  titolo: string
  /** Testo alternativo di base: a questo si aggiunge "foto N". */
  alt: string
  link?: { href: string; testo: string }
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const strisciaRef = useRef<HTMLDivElement>(null)
  const n = immagini.length
  const t = TE[lang]

  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
    // La pagina sotto non deve scorrere mentre la foto e' aperta.
    const html = document.documentElement
    const prima = html.style.overflow
    html.style.overflow = 'hidden'
    // Niente d.close() qui: smontando, l'elemento esce dal DOM e dal livello superiore da solo.
    // Chiamarlo farebbe scattare 'close' -> onChiudi anche nel doppio montaggio di sviluppo.
    return () => { html.style.overflow = prima }
  }, [])

  // Si chiude sempre con close(): il browser rimette il focus sul pulsante che ha aperto la
  // finestra e poi lancia 'close', che avvisa il genitore (onClose qui sotto).
  const chiudi = () => { const d = ref.current; if (d?.open) d.close(); else onChiudi() }

  // La miniatura della foto aperta resta in vista quando la striscia e' piu' larga dello schermo.
  useEffect(() => {
    strisciaRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [indice])

  // la foto dopo e quella prima arrivano in anticipo: la freccia non lascia lo schermo nero
  useEffect(() => {
    if (n > 1) precaricaFoto([immagini[(indice + 1) % n], immagini[(indice - 1 + n) % n]], '100vw', [960, 1600, 2000])
  }, [indice, n, immagini])

  const vai = (i: number) => onIndice(((i % n) + n) % n)
  const tasti = (ev: React.KeyboardEvent) => {
    if (n < 2) return
    if (ev.key === 'ArrowRight') { ev.preventDefault(); vai(indice + 1) }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); vai(indice - 1) }
  }
  const clicFuori = (ev: React.MouseEvent) => { if (ev.target === ev.currentTarget) chiudi() }

  const freccia = 'absolute top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10'

  return (
    <dialog ref={ref} className="ev-lightbox" aria-label={titolo} onClose={onChiudi} onKeyDown={tasti}>
      <div className="flex-none flex items-center gap-3 px-4 py-3 text-white">
        <button type="button" onClick={chiudi} aria-label={t.chiudi}
          className="flex-none w-11 h-11 -ml-2 rounded-full flex items-center justify-center text-white/85 hover:text-white hover:bg-white/10">
          <IcChiudi size={26} />
        </button>
        <p className="min-w-0 flex-1 truncate font-cooper font-semibold text-[15px] sm:text-[16px]">{titolo}</p>
        {n > 1 && <p className="flex-none text-[14px] text-white/75 tabular-nums" aria-live="polite">{indice + 1} / {n}</p>}
      </div>

      <div className="relative flex-1 min-h-0 flex items-center justify-center px-3 sm:px-20 pb-3" onClick={clicFuori}>
        {n > 1 && (
          <button type="button" onClick={() => vai(indice - 1)} aria-label={t.fotoPrec} className={`${freccia} left-1 sm:left-5`}>
            <IcChevron size={32} verso="sinistra" />
          </button>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={indice} {...imgProps(immagini[indice], '100vw', [960, 1600, 2000])}
          alt={n > 1 ? `${alt}, ${t.fotoN(indice + 1)}` : alt}
          className="max-h-full max-w-full object-contain select-none" />
        {n > 1 && (
          <button type="button" onClick={() => vai(indice + 1)} aria-label={t.fotoSucc} className={`${freccia} right-1 sm:right-5`}>
            <IcChevron size={32} verso="destra" />
          </button>
        )}
      </div>

      {n > 1 && (
        <div ref={strisciaRef} className="flex-none overflow-x-auto px-3 pt-1.5 pb-4">
          <div className="flex gap-2 w-max mx-auto">
            {immagini.map((src, i) => (
              <button key={i} type="button" onClick={() => vai(i)} aria-label={t.vaiFoto(i + 1)}
                aria-current={i === indice ? 'true' : undefined}
                className={`flex-none w-[74px] h-[54px] overflow-hidden rounded-sm transition-opacity ${i === indice ? 'ring-2 ring-white opacity-100' : 'opacity-50 hover:opacity-90'}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgW(src, 160)} alt="" loading="lazy" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
      {link && (
        <p className="flex-none pb-4 text-center">
          <a href={link.href} className="inline-flex items-center gap-1.5 text-[14px] text-white/85 hover:text-white underline underline-offset-2">
            {link.testo} <IcEsterno />
          </a>
        </p>
      )}
    </dialog>
  )
}
