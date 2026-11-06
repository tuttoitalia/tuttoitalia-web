'use client'

// Bottoni Leggi / Foto / Video sulla foto d'apertura dell'articolo sul telefono (Cirano, 06.11.2026,
// simulazione «Articolo premium», versione B). Portano al testo, alla galleria o al video della pagina;
// quello toccato diventa bianco. Sono gli unici: niente seconda barra sotto la foto.
// Senza «Leggi» (Cirano, 06.11.2026): restano Foto e Video, se l'articolo li ha; senza nessuno dei due niente bottoni.
import { useState } from 'react'

type Lingua = 'it' | 'de' | 'fr' | 'en'
const T: Record<Lingua, { leggi: string; min: string; foto: string; scatti: (n: number) => string; video: string; guarda: string }> = {
  it: { leggi: 'Leggi', min: 'min', foto: 'Foto', scatti: n => (n === 1 ? '1 scatto' : `${n} scatti`), video: 'Video', guarda: 'Guarda' },
  de: { leggi: 'Lesen', min: 'Min.', foto: 'Fotos', scatti: n => (n === 1 ? '1 Bild' : `${n} Bilder`), video: 'Video', guarda: 'Ansehen' },
  fr: { leggi: 'Lire', min: 'min', foto: 'Photos', scatti: n => (n === 1 ? '1 photo' : `${n} photos`), video: 'Vidéo', guarda: 'Regarder' },
  en: { leggi: 'Read', min: 'min', foto: 'Photos', scatti: n => (n === 1 ? '1 photo' : `${n} photos`), video: 'Video', guarda: 'Watch' },
}

// dove portano: il testo, la galleria, il primo video della pagina (in alto o dentro il testo)
const BERSAGLI = {
  leggi: ['#art-corpo article'],
  foto: ['#art-foto'],
  video: ['#art-video', '#art-corpo article video', '#art-corpo article iframe'],
}

export default function PulsantiApertura({ lang, minuti, nFoto, video }: { lang: string; minuti: number; nFoto: number; video: boolean }) {
  const t = T[(lang as Lingua)] || T.it
  const [attivo, setAttivo] = useState<keyof typeof BERSAGLI>(nFoto > 0 ? 'foto' : 'video')
  const vai = (k: keyof typeof BERSAGLI) => {
    setAttivo(k)
    const el = BERSAGLI[k].map(s => document.querySelector<HTMLElement>(s)).find(Boolean)
    if (!el) return
    const hdr = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 64
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - hdr - 12, behavior: 'smooth' })
  }
  const voci: { k: keyof typeof BERSAGLI; nome: string; sotto: string }[] = [
    ...(nFoto > 0 ? [{ k: 'foto' as const, nome: t.foto, sotto: t.scatti(nFoto) }] : []),
    ...(video ? [{ k: 'video' as const, nome: t.video, sotto: t.guarda }] : []),
  ]
  if (!voci.length) return null
  return (
    <div className="mt-4 flex gap-2">
      {voci.map(v => (
        <button key={v.k} type="button" onClick={() => vai(v.k)} aria-pressed={attivo === v.k}
          className={`flex-1 rounded-[14px] border px-1.5 py-2.5 text-center font-sans text-[14px] font-bold leading-tight backdrop-blur-md transition-colors ${attivo === v.k ? 'border-white bg-white text-[#121212]' : 'border-white/20 bg-white/10 text-white'}`}>
          {v.nome}
          <small className={`mt-0.5 block text-[11.5px] font-medium ${attivo === v.k ? 'text-[#555]' : 'text-white/75'}`}>{v.sotto}</small>
        </button>
      ))}
    </div>
  )
}
