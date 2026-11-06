'use client'

// Bottoni Leggi / Foto / Video sulla foto d'apertura dell'articolo sul telefono (Cirano, 06.11.2026,
// simulazione «Articolo premium», versione B). Portano al testo, alla galleria o al video della pagina;
// quello toccato diventa bianco. Sono gli unici: niente seconda barra sotto la foto.
// Senza «Leggi» (Cirano, 06.11.2026): restano Foto e Video, se l'articolo li ha; senza nessuno dei due niente bottoni.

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

// Versione B (Cirano, 06.11.2026, simulazione «Bottoni Foto e Video»): bottoni piccoli, larghi quanto la parola,
// trasparenti con il bordo bianco sottile; «Foto · N» e «Video» con l'icona, a sinistra sotto il sottotitolo.
const IcoFoto = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="3" y="5" width="18" height="15" rx="3" /><circle cx="12" cy="12.5" r="3.5" /><path d="M8.5 5l1.5-2h4l1.5 2" /></svg>
const IcoVideo = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" /></svg>

export default function PulsantiApertura({ lang, nFoto, video }: { lang: string; minuti?: number; nFoto: number; video: boolean }) {
  const t = T[(lang as Lingua)] || T.it
  const vai = (k: keyof typeof BERSAGLI) => {
    const el = BERSAGLI[k].map(s => document.querySelector<HTMLElement>(s)).find(Boolean)
    if (!el) return
    const hdr = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 64
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - hdr - 12, behavior: 'smooth' })
  }
  if (nFoto <= 0 && !video) return null
  const bottone = 'inline-flex items-center gap-1.5 whitespace-nowrap rounded-[10px] border border-white/35 bg-transparent px-[11px] py-1.5 font-sans text-[12.5px] font-semibold leading-tight text-white transition-colors hover:bg-white/10'
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {nFoto > 0 && (
        <button type="button" onClick={() => vai('foto')} aria-label={`${t.foto}, ${t.scatti(nFoto)}`} className={bottone}>
          <IcoFoto />{t.foto} · {nFoto}
        </button>
      )}
      {video && (
        <button type="button" onClick={() => vai('video')} className={bottone}>
          <IcoVideo />{t.video}
        </button>
      )}
    </div>
  )
}
