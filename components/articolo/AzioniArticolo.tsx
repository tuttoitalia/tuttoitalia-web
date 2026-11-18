'use client'

// Sotto la foto, sul telefono e sul tablet (Cirano, 06.11.2026, simulazione «Autore e azioni», versione 1):
// quattro bottoni uguali al posto dei cerchi social, del link breve e di «Salva articolo».
//  - Condividi: il menu di condivisione del telefono (LinkedIn, X, Facebook ci sono gia' dentro);
//    dove non c'e', copia il link;
//  - WhatsApp: apre WhatsApp con titolo e link breve;
//  - Copia link: copia il link breve;
//  - Salva: lo stesso «Salva articolo» di sempre (area membri).
import { useState } from 'react'
import SalvaArticolo from '@/components/SalvaArticolo'

type Lingua = 'it' | 'de' | 'fr' | 'en'
const T: Record<Lingua, { condividi: string; copia: string; copiato: string }> = {
  it: { condividi: 'Condividi', copia: 'Copia link', copiato: 'Copiato' },
  de: { condividi: 'Teilen', copia: 'Link kopieren', copiato: 'Kopiert' },
  fr: { condividi: 'Partager', copia: 'Copier le lien', copiato: 'Copié' },
  en: { condividi: 'Share', copia: 'Copy link', copiato: 'Copied' },
}
// Soluzione B «Barra unica» (Cirano, 14.11.2026, simulazione «Articolo sul telefono»): le quattro azioni in una sola barra
// con i divisori, non piu' quattro riquadri separati
// Dal 18.11.2026 (testa C della simulazione «Articolo, sezioni nuove»): una riga fra due fili, icona e parola affiancate;
// «Copia link» resta, solo con l'icona
const BOTTONE_AZIONE = 'flex items-center gap-1.5 py-3 font-sans text-[13.5px] font-semibold leading-none text-ink transition-colors'

export default function AzioniArticolo({ lang, titolo, link, slug, url, foto, etichettaSalva }: { lang: string; titolo: string; link: string; slug: string; url: string; foto?: string; etichettaSalva?: string }) {
  const t = T[(lang as Lingua)] || T.it
  const [copiato, setCopiato] = useState(false)
  const copia = async () => {
    try { await navigator.clipboard.writeText(link) } catch { window.prompt(t.copia, link); return }
    setCopiato(true)
    setTimeout(() => setCopiato(false), 2000)
  }
  const condividi = async () => {
    if (navigator.share) { try { await navigator.share({ title: titolo, url: link }) } catch { /* annullato */ } return }
    copia()
  }
  return (
    <div className="mt-4 flex items-center gap-x-5 border-y border-line">
      <button type="button" onClick={condividi} className={BOTTONE_AZIONE}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3v12" /><path d="m7 8 5-5 5 5" /><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>
        {t.condividi}
      </button>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${titolo} ${link}`)}`} target="_blank" rel="noopener noreferrer" className={BOTTONE_AZIONE}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="#1f9d55" aria-hidden><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z" /></svg>
        WhatsApp
      </a>
      <button type="button" onClick={copia} aria-live="polite" aria-label={t.copia} className={`${BOTTONE_AZIONE} order-last ml-auto ${copiato ? '!text-primary' : ''}`}>
        {copiato
          ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6 9 17l-5-5" /></svg>
          : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>}
        {copiato ? t.copiato : null}
      </button>
      <SalvaArticolo slug={slug} titolo={titolo} url={url} foto={foto} lang={lang} etichetta={etichettaSalva} compatto />
    </div>
  )
}
