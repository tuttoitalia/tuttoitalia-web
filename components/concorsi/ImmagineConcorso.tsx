'use client'

// Immagine di un concorso dentro un riquadro a proporzioni fisse. Le immagini caricate nel gestionale
// possono essere orizzontali, verticali (locandine) o quadrate: in primo piano resta SEMPRE intera
// (object-contain, niente volti tagliati), e lo spazio che avanza si riempie con la stessa immagine
// sfocata, cosi' non restano bande vuote.
//
// Immagini PICCOLE (larghezza sotto LARGHEZZA_IMMAGINE_PICCOLA, 400 px: le miniature dell'archivio storico di
// Base44): ingrandirle le rende sgranate, quindi si mostrano alla loro misura, al centro, su uno sfondo neutro
// (niente sfocatura: sfocare un'immagine minuscola e ingrandirla darebbe una macchia). La larghezza e' nota in
// anticipo solo per l'archivio (prop `larghezza`); per le altre si scopre quando l'immagine si carica.
//
// Se un'immagine non si carica (indirizzo morto: i concorsi importati da Base44 puntano a file ospitati
// li' finche' non vengono ricaricati) si passa alla successiva dell'elenco e, in fondo, al riquadro scuro
// con il biglietto: mai l'icona di immagine rotta. E' un componente client solo per questo controllo.
import { useEffect, useRef, useState } from 'react'
import { LARGHEZZA_IMMAGINE_PICCOLA } from './formato'

type Props = {
  src: string | null
  /** Immagine di riserva (es. quella dell'evento collegato), provata se la prima non si carica. */
  alternativa?: string | null
  /** Testo alternativo: vuoto quando accanto c'e' gia' il titolo dello stesso concorso. */
  alt?: string
  /** Classi del riquadro (proporzioni, arrotondamento). */
  className?: string
  priorita?: boolean
  /** Larghezza reale dell'immagine in px, se nota (archivio storico). */
  larghezza?: number | null
  /** Foto a riempimento (object-cover), senza sfondo sfocato: le miniature dell'archivio, come nella
   *  simulazione approvata da Cirano (20.10.2026). */
  riempi?: boolean
}

const SVG = /\.svg(\?|#|$)|^data:image\/svg/i

export default function ImmagineConcorso({ src, alternativa = null, alt = '', className = 'aspect-[16/10] rounded-2xl', priorita = false, larghezza = null, riempi = false }: Props) {
  const elenco = [src, alternativa].filter((u, i, a): u is string => !!u && a.indexOf(u) === i)
  const [scartate, setScartate] = useState(0)
  const [rilevataPiccola, setRilevataPiccola] = useState(false)
  const attuale = elenco[scartate] ?? null
  const principale = useRef<HTMLImageElement>(null)
  // la misura nota vince su quella rilevata: l'immagine di riserva (un'altra) riparte dalla sua
  const piccola = scartate === 0 && larghezza != null ? larghezza < LARGHEZZA_IMMAGINE_PICCOLA : rilevataPiccola

  /** Se la misura non e' nota in anticipo si legge dall'immagine caricata: sotto la soglia passa alla versione "piccola". */
  function controllaMisura(img: HTMLImageElement) {
    if (larghezza == null && img.naturalWidth > 0 && img.naturalWidth < LARGHEZZA_IMMAGINE_PICCOLA && !SVG.test(img.currentSrc || img.src)) setRilevataPiccola(true)
  }

  // errore o caricamento possono essere avvenuti prima che la pagina fosse pronta (l'HTML statico arriva con l'immagine
  // gia' pronta e i gestori di React non erano ancora attaccati): si controlla anche a montaggio avvenuto
  useEffect(() => {
    const img = principale.current
    if (!img || !img.complete) return
    if (img.naturalWidth === 0) { if (!SVG.test(img.currentSrc || img.src)) setScartate(n => n + 1) }
    else controllaMisura(img)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attuale])

  if (attuale && riempi) {
    return (
      <div className={`relative overflow-hidden bg-night ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={principale} src={attuale} alt={alt} loading={priorita ? 'eager' : 'lazy'} decoding="async" fetchPriority={priorita ? 'high' : 'auto'}
          onError={() => setScartate(n => n + 1)} className="absolute inset-0 h-full w-full object-cover object-[50%_30%]" />
      </div>
    )
  }

  if (attuale && piccola) {
    return (
      <div className={`relative overflow-hidden bg-line/60 ${className}`} data-immagine-piccola="">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={principale} src={attuale} alt={alt} loading={priorita ? 'eager' : 'lazy'} decoding="async" fetchPriority={priorita ? 'high' : 'auto'}
          onError={() => setScartate(n => n + 1)}
          className="absolute left-1/2 top-1/2 h-auto max-h-full w-auto max-w-full -translate-x-1/2 -translate-y-1/2 rounded-sm shadow-[0_0_0_1px_rgb(var(--line))]" />
      </div>
    )
  }

  return (
    <div className={`relative overflow-hidden bg-night ${className}`}>
      {attuale ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={attuale} alt="" aria-hidden="true" loading={priorita ? 'eager' : 'lazy'} decoding="async"
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-70 blur-2xl" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={principale} src={attuale} alt={alt} loading={priorita ? 'eager' : 'lazy'} decoding="async" fetchPriority={priorita ? 'high' : 'auto'}
            onLoad={e => controllaMisura(e.currentTarget)} onError={() => setScartate(n => n + 1)} className="relative h-full w-full object-contain" />
        </>
      ) : (
        // senza immagine: riquadro scuro con il biglietto, mai un'immagine rotta
        <div className="flex h-full w-full items-center justify-center text-white/55" aria-hidden="true">
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9V7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5V9a3 3 0 0 0 0 6v1.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5V15a3 3 0 0 0 0-6z" />
            <path d="M14 6v12" strokeDasharray="2 2.5" />
          </svg>
        </div>
      )}
    </div>
  )
}
