'use client'
// Tendine e menu a comparsa sempre dentro lo schermo (Cirano, 28.10.2026): sul telefono il menu
// del profilo, allineato a destra del cerchio con le iniziali, usciva dallo schermo a sinistra.
// Uso: <div ref={dentroSchermo} className="absolute ..."> — appena compare si misura e, se sborda,
// si sposta di lato quanto basta (margine di 12 px) e non supera mai la larghezza dello schermo.
const MARGINE = 12

export function dentroSchermo(el: HTMLElement | null) {
  if (!el || typeof window === 'undefined') return
  const sistema = () => {
    el.style.transform = ''
    el.style.maxWidth = `calc(100vw - ${MARGINE * 2}px)`
    const r = el.getBoundingClientRect()
    const vw = document.documentElement.clientWidth
    let dx = 0
    if (r.left < MARGINE) dx = MARGINE - r.left
    else if (r.right > vw - MARGINE) dx = vw - MARGINE - r.right
    if (dx) el.style.transform = `translateX(${Math.round(dx)}px)`
  }
  sistema()
  requestAnimationFrame(sistema) // dopo il primo disegno (font e immagini caricati)
}
