'use client'

import { useState } from 'react'
// Foto rotonda 100x100 accanto al nome dell'artista nell'account (I miei eventi, Concorsi).
// La foto arriva dalle API del gestionale (lib/foto-artista.ts); senza foto: le iniziali.
import { imgProps } from '@/lib/img'

// Se la foto non si carica (sito esterno che la blocca o l'ha tolta) restano le iniziali, mai l'immagine rotta (09.11.2026)
export default function FotoArtista({ src, nome }: { src?: string | null; nome: string }) {
  const [rotta, setRotta] = useState<string | null>(null)
  const iniziali = nome.split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase()
  return (
    <span className="shrink-0 block w-[100px] h-[100px] rounded-full overflow-hidden bg-line">
      {src && rotta !== src
        // eslint-disable-next-line @next/next/no-img-element
        ? <img {...imgProps(src, '100px', [160, 240])} alt={nome} loading="lazy" width={100} height={100} onError={() => setRotta(src)} className="w-full h-full object-cover" />
        : <span className="w-full h-full flex items-center justify-center font-sans font-bold text-[26px] text-meta">{iniziali}</span>}
    </span>
  )
}
