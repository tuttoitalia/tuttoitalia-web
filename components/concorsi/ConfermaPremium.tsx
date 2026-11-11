'use client'

// Conferma dopo l'iscrizione a un concorso, versione «biglietto d'oro» (scelta da Cirano il 23.10.2026):
// a sinistra «Congratulazioni! Ora partecipi al concorso», email di conferma, pulsanti e condivisione;
// a destra la matrice del biglietto con la locandina e la data dell'estrazione. Coriandoli d'oro una volta sola.
// La stessa scheda, senza coriandoli e con un altro titolo, la vede chi aveva gia' partecipato.
import { useEffect, useRef, useState } from 'react'
import type { LangConc } from './formato'
import { imgW } from '@/lib/img'
import RecensioneGoogle from '@/components/RecensioneGoogle'

export type InfoConcorso = { titolo: string; premio: string; luogo: string; immagine: string | null; elenco: string; url: string }

const T: Record<LangConc, {
  k: string; kGia: string; h: string; hGia: string; sub: string; subGia: string; inGara: (p: string, t: string) => string
  estrazione: string; altri: string; mie: string; condividi: string; wa: string; copia: string; copiato: string
}> = {
  it: { k: 'Iscrizione confermata', kGia: 'Partecipazione registrata', h: 'Congratulazioni!', hGia: 'Ci sei già!', sub: 'Ora partecipi al concorso', subGia: 'Partecipi già a questo concorso',
    inGara: (p, t) => `Sei in gara per ${p ? `<b>${p}</b> · ` : ''}<b>${t}</b>.`, estrazione: 'Estrazione', altri: 'Altri concorsi', mie: 'Le tue partecipazioni',
    condividi: 'Fallo sapere ai tuoi amici:', wa: 'Condividi su WhatsApp', copia: 'Copia il link', copiato: 'Link copiato' },
  de: { k: 'Teilnahme bestätigt', kGia: 'Teilnahme registriert', h: 'Herzlichen Glückwunsch!', hGia: 'Du bist schon dabei!', sub: 'Du nimmst jetzt am Wettbewerb teil', subGia: 'Du nimmst bereits an diesem Wettbewerb teil',
    inGara: (p, t) => `Du spielst mit um ${p ? `<b>${p}</b> · ` : ''}<b>${t}</b>.`, estrazione: 'Ziehung', altri: 'Weitere Wettbewerbe', mie: 'Deine Teilnahmen',
    condividi: 'Erzähl es deinen Freunden:', wa: 'Auf WhatsApp teilen', copia: 'Link kopieren', copiato: 'Link kopiert' },
  fr: { k: 'Inscription confirmée', kGia: 'Participation enregistrée', h: 'Félicitations !', hGia: 'Tu participes déjà !', sub: 'Tu participes maintenant au concours', subGia: 'Tu participes déjà à ce concours',
    inGara: (p, t) => `Tu es en lice pour ${p ? `<b>${p}</b> · ` : ''}<b>${t}</b>.`, estrazione: 'Tirage au sort', altri: 'Autres concours', mie: 'Tes participations',
    condividi: 'Dis-le à tes amis :', wa: 'Partager sur WhatsApp', copia: 'Copier le lien', copiato: 'Lien copié' },
  en: { k: 'Entry confirmed', kGia: 'Entry registered', h: 'Congratulations!', hGia: 'You are already in!', sub: 'You are now in the contest', subGia: 'You have already entered this contest',
    inGara: (p, t) => `You are in the running for ${p ? `<b>${p}</b> · ` : ''}<b>${t}</b>.`, estrazione: 'Draw', altri: 'Other contests', mie: 'Your entries',
    condividi: 'Tell your friends:', wa: 'Share on WhatsApp', copia: 'Copy link', copiato: 'Link copied' },
}
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))
const COLORI = ['#f2c84b', '#d9a520', '#c30d0d', '#0a7343', '#f7d774']

export default function ConfermaPremium({ lang, info, estrazione, giorno, ora, testoEmail, gia = false }: {
  lang: LangConc; info: InfoConcorso; estrazione: string; giorno: string; ora: string; testoEmail: string | null; gia?: boolean
}) {
  const t = T[lang] || T.it
  const titolo = useRef<HTMLHeadingElement>(null)
  const [copiato, setCopiato] = useState(false)
  const [coriandoli, setCoriandoli] = useState<{ x: number; c: string; d: number }[]>([])
  const casa = lang === 'it' ? '' : `/${lang}`
  useEffect(() => {
    titolo.current?.focus()
    if (!gia && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCoriandoli(Array.from({ length: 40 }, (_, i) => ({ x: Math.random() * 100, c: COLORI[i % COLORI.length], d: Math.random() * 0.5 })))
      const tm = setTimeout(() => setCoriandoli([]), 2600)
      return () => clearTimeout(tm)
    }
  }, [gia])
  async function copia() {
    try { await navigator.clipboard.writeText(info.url); setCopiato(true); setTimeout(() => setCopiato(false), 2000) } catch { /* niente appunti */ }
  }
  const wa = `https://wa.me/?text=${encodeURIComponent(`${info.titolo} ${info.url}`)}`
  return (
    <div role="status" className="relative grid overflow-hidden rounded-[22px] border border-[#ecdcae] bg-card shadow-[0_30px_70px_-40px_rgba(120,86,0,.55)] dark:border-white/10 md:grid-cols-[minmax(0,1fr)_220px]">
      {coriandoli.length > 0 && (
        <div aria-hidden className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
          {coriandoli.map((x, i) => <i key={i} className="conc-coriandolo" style={{ left: `${x.x}%`, background: x.c, animationDelay: `${x.d}s` }} />)}
        </div>
      )}
      <div className="relative grid gap-3.5 overflow-hidden px-5 py-6 sm:px-8 sm:py-7">
        <div aria-hidden className="absolute inset-0 -z-0 bg-[radial-gradient(500px_220px_at_0%_0%,#fff3cf,transparent_70%)] dark:opacity-20" />
        <span className="relative self-start rounded-full bg-gradient-to-br from-[#f2c84b] to-[#c98f0e] px-3 py-1.5 font-cooper text-[15px] font-bold uppercase leading-none tracking-[.08em] text-[#241800]">★ {gia ? t.kGia : t.k}</span>
        <h3 ref={titolo} tabIndex={-1} className="relative font-cooper text-[38px] font-bold uppercase leading-[.92] text-ink outline-none sm:text-[54px]">
          {gia ? t.hGia : t.h}
          <span className="mt-1.5 block text-[.58em] text-[#a8780a] dark:text-[#f2c84b]">{gia ? t.subGia : t.sub}</span>
        </h3>
        <p className="relative max-w-[52ch] font-sans text-[16px] leading-6 text-corpo" dangerouslySetInnerHTML={{ __html: t.inGara(esc(info.premio), esc(info.titolo)) }} />
        {testoEmail && (
          <p className="relative flex items-start gap-2.5 rounded-xl border border-[#f0dfa8] bg-[#fff8e6] px-3 py-2.5 font-sans text-[14px] leading-5 text-corpo dark:border-white/10 dark:bg-white/5">
            <svg aria-hidden viewBox="0 0 24 24" className="mt-0.5 h-[18px] w-[18px] flex-none text-[#a8780a]" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
            {testoEmail}
          </p>
        )}
        <div className="relative flex flex-wrap gap-2.5">
          <a href={info.elenco} className="conc-btn">{t.altri} ›</a>
          <a href={`${casa}/account?tab=concorsi`} className="conc-btn conc-btn-contorno">{t.mie}</a>
        </div>
        <div className="relative flex flex-wrap items-center gap-2 font-sans text-[14px] text-meta">
          {t.condividi}
          <a href={wa} target="_blank" rel="noopener" className="inline-flex items-center rounded-full bg-[#25D366] px-3.5 py-2 font-cooper text-[15px] font-bold text-[#073b1d]">{t.wa}</a>
          <button type="button" onClick={copia} className="inline-flex items-center rounded-full border-2 border-ink px-3.5 py-1.5 font-cooper text-[15px] font-bold text-ink">{copiato ? t.copiato : t.copia}</button>
        </div>
        {/* recensione su Google dopo l'iscrizione al concorso (Cirano, 11.11.2026) */}
        {!gia && <RecensioneGoogle lang={lang} className="relative" />}
      </div>
      <div className="conc-matrice relative flex flex-col justify-center gap-3 bg-[linear-gradient(160deg,#1b1915,#2b2414)] px-5 py-6 text-center text-[#f2e6c4]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {info.immagine && <img src={imgW(info.immagine, 240)} alt="" className="mx-auto aspect-[4/5] w-24 rounded-[10px] object-cover outline outline-2 -outline-offset-2 outline-[#d9a520]" />}
        <div>
          <small className="font-sans text-[12px] font-bold uppercase tracking-[.14em] text-[#cfb979]">{t.estrazione}</small>
          <b className="block font-cooper text-[30px] font-bold leading-none text-white">{giorno || estrazione}</b>
          {ora && <span className="font-cooper text-[18px] font-bold text-[#f2c84b]">{ora}</span>}
        </div>
        {info.luogo && <span className="font-sans text-[12px] text-[#a99a72]">{info.luogo}</span>}
      </div>
    </div>
  )
}
