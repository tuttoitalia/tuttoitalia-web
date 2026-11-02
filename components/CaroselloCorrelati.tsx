'use client'

import { useEffect, useRef } from 'react'

// Carosello verticale per gli articoli correlati nella sidebar dell'articolo.
// Quando il banner verde (house) di tuttoitalia occupa spazio, l'elenco dei correlati resta
// compatto: scorre lentamente in verticale e sfuma sul bordo basso cosi' le notizie piu' in basso
// svaniscono con un effetto fade (Cirano, 02.11.2026).
// Il RITAGLIO dell'altezza e' in CSS (.correlati-carosello, globals.css), gia' nel primo disegno,
// attivo solo da desktop (>= lg) e solo se e' consentito il movimento (prefers-reduced-motion:
// no-preference): niente salto dopo l'hydration, e chi preferisce meno movimento vede l'elenco
// intero. Qui il JavaScript aggiunge solo lo scorrimento automatico e la sfumatura dinamica.
// Lo scorrimento si ferma al passaggio del mouse e al focus da tastiera, e si spegne del tutto
// (controllo durevole) appena l'utente scorre a mano con rotella o dito. La sfumatura segue lo
// scroll: niente fade in alto quando si e' in cima, niente fade in basso quando si e' in fondo.
export default function CaroselloCorrelati({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current
    if (!el || typeof window.matchMedia !== 'function') return
    // attivo solo dove il CSS ritaglia davvero la colonna: desktop + movimento consentito
    const mq = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)')

    const serve = () => el.scrollHeight - el.clientHeight > 4
    const mask = () => {
      if (!mq.matches || !serve()) { el.style.maskImage = ''; el.style.webkitMaskImage = ''; return }
      const su = el.scrollTop > 1
      const giuAncora = el.scrollTop < el.scrollHeight - el.clientHeight - 1
      const g = `linear-gradient(to bottom, ${su ? 'transparent 0, #000 16px' : '#000 0'}, ${giuAncora ? '#000 calc(100% - 48px), transparent 100%' : '#000 100%'})`
      el.style.maskImage = g
      el.style.webkitMaskImage = g
    }

    let raf = 0
    let hover = false
    let focus = false
    let spento = false
    let giu = true
    let attesa = 0
    const passo = () => {
      // esce dal loop quando non serve (ferma, spento, o niente da scorrere); riparte da onMq/onRO
      if (!mq.matches || spento || !serve()) { raf = 0; return }
      if (!hover && !focus) {
        if (attesa > 0) {
          attesa--
        } else {
          el.scrollTop += giu ? 0.4 : -0.4
          if (giu && el.scrollTop >= el.scrollHeight - el.clientHeight - 1) { giu = false; attesa = 90 }
          else if (!giu && el.scrollTop <= 1) { giu = true; attesa = 90 }
          mask()
        }
      }
      raf = requestAnimationFrame(passo)
    }
    const avvia = () => { if (!raf && mq.matches && !spento) raf = requestAnimationFrame(passo) }

    const onScroll = () => mask()
    const inHover = () => { hover = true }
    const outHover = () => { hover = false }
    const inFocus = () => { focus = true }
    const outFocus = () => { focus = false }
    const spegni = () => { spento = true }   // scroll manuale (rotella/dito): ferma per sempre
    const onMq = () => { mask(); avvia() }
    const onRO = () => { mask(); avvia() }   // se il contenuto diventa piu' alto dello spazio, riparte

    mask()
    avvia()
    el.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('pointerenter', inHover)
    el.addEventListener('pointerleave', outHover)
    el.addEventListener('focusin', inFocus)
    el.addEventListener('focusout', outFocus)
    el.addEventListener('wheel', spegni, { passive: true })
    el.addEventListener('touchstart', spegni, { passive: true })
    mq.addEventListener('change', onMq)

    let ro: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(onRO); ro.observe(el) }

    return () => {
      if (raf) cancelAnimationFrame(raf)
      ro?.disconnect()
      el.removeEventListener('scroll', onScroll)
      el.removeEventListener('pointerenter', inHover)
      el.removeEventListener('pointerleave', outHover)
      el.removeEventListener('focusin', inFocus)
      el.removeEventListener('focusout', outFocus)
      el.removeEventListener('wheel', spegni)
      el.removeEventListener('touchstart', spegni)
      mq.removeEventListener('change', onMq)
    }
  }, [])

  return (
    <div ref={box} className="correlati-carosello no-scrollbar">
      {children}
    </div>
  )
}
