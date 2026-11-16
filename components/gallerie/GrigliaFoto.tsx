'use client'

import { useState } from 'react'
import { imgProps } from '@/lib/img'
import Lightbox from '@/components/evento/Lightbox'
import { FUOCO_BASE } from '@/lib/fuoco'

// Griglia di tutte le foto di una galleria: anteprime ridimensionate (img.php) e pigre,
// clic su una foto = lightbox a tutto schermo con frecce e tastiera.
// Ritaglio 4:3: il punto scelto nel gestionale (fuochi), altrimenti la parte alta della foto (teste intere, 16.11.2026).
export default function GrigliaFoto({ foto, titolo, alts, fuochi }: { foto: string[]; titolo: string; alts?: (string | null)[]; fuochi?: (string | null)[] }) {
  const [aperta, setAperta] = useState<number | null>(null)
  return (
    <>
      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
        {foto.map((f, i) => (
          <li key={f}>
            <button type="button" onClick={() => setAperta(i)} aria-haspopup="dialog" aria-label={alts?.[i] || `${titolo}, foto ${i + 1}`}
              className="block w-full aspect-[4/3] overflow-hidden rounded-lg bg-line/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0a7343]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...imgProps(f, '(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw', [320, 480, 640])} alt={alts?.[i] || `${titolo}, foto ${i + 1}`}
                loading={i < 8 ? 'eager' : 'lazy'} decoding="async" style={{ objectPosition: fuochi?.[i] || FUOCO_BASE }} className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300" />
            </button>
          </li>
        ))}
      </ul>
      {aperta !== null && (
        <Lightbox immagini={foto} indice={aperta} onIndice={setAperta} onChiudi={() => setAperta(null)} titolo={titolo} alt={titolo} />
      )}
    </>
  )
}
