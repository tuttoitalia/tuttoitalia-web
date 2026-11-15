'use client'

// Bottoni Leggi / Foto / Video sulla foto d'apertura dell'articolo sul telefono (Cirano, 06.11.2026,
// simulazione «Articolo premium», versione B). Portano al testo, alla galleria o al video della pagina;
// quello toccato diventa bianco. Sono gli unici: niente seconda barra sotto la foto.
// Senza «Leggi» (Cirano, 06.11.2026): restano Foto e Video, se l'articolo li ha; senza nessuno dei due niente bottoni.

type Lingua = 'it' | 'de' | 'fr' | 'en'
const T: Record<Lingua, { leggi: string; min: string; foto: string; scatti: (n: number) => string; video: string; guarda: string; nFoto: (n: number) => string; guardaVideo: string }> = {
  it: { leggi: 'Leggi', min: 'min', foto: 'Foto', scatti: n => (n === 1 ? '1 scatto' : `${n} scatti`), video: 'Video', guarda: 'Guarda', nFoto: n => `${n} foto`, guardaVideo: 'Guarda il video' },
  de: { leggi: 'Lesen', min: 'Min.', foto: 'Fotos', scatti: n => (n === 1 ? '1 Bild' : `${n} Bilder`), video: 'Video', guarda: 'Ansehen', nFoto: n => (n === 1 ? '1 Foto' : `${n} Fotos`), guardaVideo: 'Video ansehen' },
  fr: { leggi: 'Lire', min: 'min', foto: 'Photos', scatti: n => (n === 1 ? '1 photo' : `${n} photos`), video: 'Vidéo', guarda: 'Regarder', nFoto: n => (n === 1 ? '1 photo' : `${n} photos`), guardaVideo: 'Voir la vidéo' },
  en: { leggi: 'Read', min: 'min', foto: 'Photos', scatti: n => (n === 1 ? '1 photo' : `${n} photos`), video: 'Video', guarda: 'Watch', nFoto: n => (n === 1 ? '1 photo' : `${n} photos`), guardaVideo: 'Watch the video' },
}

// dove portano: il testo, la galleria, il primo video della pagina (in alto o dentro il testo)
const BERSAGLI = {
  leggi: ['#art-corpo article'],
  foto: ['#art-foto'],
  video: ['#art-video', '#art-corpo article video', '#art-corpo article iframe'],
}

// Versione B (Cirano, 06.11.2026, simulazione «Bottoni Foto e Video»): bottoni piccoli, larghi quanto la parola,
// trasparenti con il bordo bianco sottile; «Foto · N» e «Video» con l'icona, a sinistra sotto il sottotitolo.
const IcoFoto = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="3" y="5" width="18" height="15" rx="3" /><circle cx="12" cy="12.5" r="3.5" /><path d="M8.5 5l1.5-2h4l1.5 2" /></svg>
const IcoVideo = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" /></svg>

export default function PulsantiApertura({ lang, nFoto, video }: { lang: string; minuti?: number; nFoto: number; video: boolean }) {
  const t = T[(lang as Lingua)] || T.it
  const vai = (k: keyof typeof BERSAGLI) => {
    const el = BERSAGLI[k].map(s => document.querySelector<HTMLElement>(s)).find(Boolean)
    if (!el) return
    const scarto = () => el.getBoundingClientRect().top - ((parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 64) + 12)
    window.scrollTo({ top: window.scrollY + scarto(), behavior: 'smooth' })
    // Sul telefono, mentre la pagina scorre, pubblicità e immagini si caricano e spingono giù la galleria
    // (Cirano, 15.11.2026: il bottone si fermava sopra le foto). Si ricontrolla finché la meta è ferma,
    // a meno che il lettore non tocchi lo schermo nel frattempo.
    let fermo = false
    const stop = () => { fermo = true }
    window.addEventListener('touchstart', stop, { once: true, passive: true })
    window.addEventListener('wheel', stop, { once: true, passive: true })
    let giri = 0, ultimaY = -1
    const controlla = () => {
      if (fermo || ++giri > 12) return pulisci()
      const y = window.scrollY
      if (y === ultimaY) {
        const d = scarto()
        if (Math.abs(d) <= 4) return pulisci()
        window.scrollTo({ top: y + d, behavior: 'smooth' })
      }
      ultimaY = y
      setTimeout(controlla, 350)
    }
    const pulisci = () => { window.removeEventListener('touchstart', stop); window.removeEventListener('wheel', stop) }
    setTimeout(controlla, 450)
  }
  if (nFoto <= 0 && !video) return null
  // Soluzione B (Cirano, 14.11.2026): un solo bottone di vetro diviso in due, «18 foto | Guarda il video»
  const bottone = 'inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 font-sans text-[13px] font-bold leading-tight text-white transition-colors hover:bg-white/10'
  return (
    <div className="mt-4 inline-flex w-fit self-start divide-x divide-white/30 overflow-hidden rounded-[12px] border border-white/30 bg-black/35 backdrop-blur-md">
      {nFoto > 0 && (
        <button type="button" onClick={() => vai('foto')} aria-label={`${t.foto}, ${t.scatti(nFoto)}`} className={bottone}>
          <IcoFoto />{t.nFoto(nFoto)}
        </button>
      )}
      {video && (
        <button type="button" onClick={() => vai('video')} className={bottone}>
          <IcoVideo />{t.guardaVideo}
        </button>
      )}
    </div>
  )
}
