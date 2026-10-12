'use client'

// Galleria foto di un concorso concluso (galleria_urls): griglia di anteprime che si aprono nel lightbox accessibile
// della scheda evento (components/evento/Lightbox.tsx: <dialog> con showModal, focus dentro la finestra, Esc per
// chiudere, frecce da tastiera, focus restituito al pulsante che l'ha aperta). Le anteprime sono pigre
// (loading="lazy"): una galleria di venti foto non pesa sulla pagina finche' non si scorre fin li'.
// Se una foto non si carica (indirizzo morto) sparisce dalla griglia: mai l'icona di immagine rotta.
import { useState } from 'react'
import Lightbox from '@/components/evento/Lightbox'
import { imgProps } from '@/lib/img'

export default function GalleriaConcorso({ foto, titolo }: { foto: string[]; titolo: string }) {
  const [aperta, setAperta] = useState<number | null>(null)
  const [rotte, setRotte] = useState<ReadonlySet<string>>(new Set())
  const valide = foto.filter(f => !rotte.has(f))
  if (!valide.length) return null
  const n = valide.length

  return (
    <>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4" aria-label={`Foto del concorso: ${titolo}`}>
        {valide.map((src, i) => (
          <li key={src}>
            <button type="button" onClick={() => setAperta(i)} aria-haspopup="dialog"
              aria-label={`Apri la foto ${i + 1} di ${n}`}
              className="conc-foto zoom-foto relative block aspect-[4/3] w-full cursor-zoom-in bg-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...imgProps(src, '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw', [320, 480, 640])}
                alt="" loading="lazy" decoding="async"
                onError={() => setRotte(r => new Set(r).add(src))}
                className="absolute inset-0 h-full w-full object-cover" />
            </button>
          </li>
        ))}
      </ul>
      {aperta !== null && (
        <Lightbox immagini={valide} indice={Math.min(aperta, n - 1)}
          onIndice={setAperta} onChiudi={() => setAperta(null)}
          titolo={titolo} alt={titolo} />
      )}
    </>
  )
}
