'use client'

// Link breve della ricerca nel calendario eventi (Cirano, 28.10.2026). Quando lo staff e' collegato
// al sito con il suo account e cerca qualcosa (es. «Morricone») con almeno un risultato, dentro il campo
// di ricerca, a destra, compare una piccola icona a catena (variante C della simulazione «Link breve
// della ricerca: varianti», 30.10.2026, al posto del riquadro verde sotto i filtri): apre Regia del sito >
// Link brevi con la ricerca gia' pronta, dove si sceglie la foto per WhatsApp e si crea
// tuttoitalia.ch/r/<nome>. Se il link di questa ricerca esiste gia', al posto dell'icona si vede
// «r/<nome>» con il tasto per copiarlo.
// Il gestionale qui risponde solo «sei della redazione?» e il link gia' fatto (/api/pubblico/link-ricerca):
// per tutti gli altri il componente non mostra nulla. La risposta «solo per la redazione» si ricorda per
// la visita SOLO per quell'accesso: con un accesso scaduto (401) o un nuovo accesso si richiede, prima
// il link spariva per tutta la scheda dopo un controllo andato male (30.10.2026).
import { useEffect, useState } from 'react'
import { leggiMembro } from '@/lib/membro'
import type { Lang } from '@/lib/content'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const NO = 'link-ricerca-no-3' // + coda del token: vale solo per quell'accesso

const T: Record<Lang, { etichetta: string; copia: string; copiato: string; foto: string; crea: string; spiega: string }> = {
  it: { etichetta: 'Link breve di questa ricerca', copia: 'Copia', copiato: 'Copiato', foto: 'Foto per WhatsApp', crea: 'Crea link breve', spiega: 'Per condividere questa ricerca su WhatsApp con la foto che scegli tu.' },
  de: { etichetta: 'Kurzlink dieser Suche', copia: 'Kopieren', copiato: 'Kopiert', foto: 'Foto für WhatsApp', crea: 'Kurzlink erstellen', spiega: 'Um diese Suche auf WhatsApp mit einem Foto deiner Wahl zu teilen.' },
  fr: { etichetta: 'Lien court de cette recherche', copia: 'Copier', copiato: 'Copié', foto: 'Photo pour WhatsApp', crea: 'Créer un lien court', spiega: 'Pour partager cette recherche sur WhatsApp avec la photo de ton choix.' },
  en: { etichetta: 'Short link for this search', copia: 'Copy', copiato: 'Copied', foto: 'WhatsApp photo', crea: 'Create short link', spiega: 'To share this search on WhatsApp with a photo of your choice.' },
}

export default function LinkBreveRicerca({ q, lang, risultati, foto, onSpazio }: { q: string; lang: Lang; risultati: number; foto: string[]; onSpazio?: (px: number) => void }) {
  const t = T[lang]
  const [stato, setStato] = useState<{ link: string | null; url: string } | null>(null)
  const [copiato, setCopiato] = useState(false)
  const chiaveFoto = foto.slice(0, 12).join('|')

  useEffect(() => {
    setStato(null)
    const testo = q.trim()
    if (testo.length < 2 || risultati === 0) return
    const membro = leggiMembro()
    if (!membro) return
    const chiaveNo = `${NO}-${String(membro.token || '').slice(-12)}`
    try { if (sessionStorage.getItem(chiaveNo) === '1') return } catch { /* */ }
    let vivo = true
    // si aspetta che la persona smetta di scrivere (e che l'indirizzo della pagina sia aggiornato)
    const timer = setTimeout(async () => {
      const url = window.location.pathname + window.location.search
      try {
        const r = await fetch(`${ADMIN}/api/pubblico/link-ricerca`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${membro.token}` },
          body: JSON.stringify({ url }),
        })
        if (r.status === 403) { try { sessionStorage.setItem(chiaveNo, '1') } catch { /* */ } return }
        if (r.status === 401) return
        const b = await r.json().catch(() => null)
        if (vivo && r.ok && b?.staff) setStato({ link: b.link || null, url })
      } catch { /* senza link breve la ricerca funziona uguale */ }
    }, 1200)
    return () => { vivo = false; clearTimeout(timer) }
  }, [q, lang, risultati, chiaveFoto])

  // Spazio da lasciare a destra nel campo di ricerca, perche' il testo non finisca sotto l'icona
  const largo = typeof window !== 'undefined' && window.matchMedia('(min-width: 640px)').matches
  const spazio = !stato ? 0 : stato.link && largo ? 200 : 48
  useEffect(() => { onSpazio?.(spazio) }, [spazio, onSpazio])

  if (!stato) return null
  const gestionale = `${ADMIN}/admin/sito/link-brevi`
  const nuovo = `${gestionale}?${new URLSearchParams({ nuovo: '1', url: stato.url, q: q.trim(), lang, risultati: String(risultati), foto: chiaveFoto })}`
  const catena = <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>
  return (
    <div className="absolute right-1.5 top-1/2 -translate-y-1/2 z-10">
      {stato.link ? (
        <span className="flex items-center gap-1 rounded-full border border-[#b9dcc8] bg-[#eef6f1] p-[3px] sm:pl-2.5 dark:bg-[#0a7343]/20 dark:border-[#0a7343]/50">
          <a href={gestionale} target="_blank" rel="noopener noreferrer" title={`${t.etichetta} · ${t.foto}`}
            className="hidden sm:inline font-mono text-[12.5px] text-[#0a5c36] dark:text-[rgb(var(--ev-verde))] hover:underline">{stato.link.replace(/^https?:\/\/(www\.)?tuttoitalia\.ch\//, '')}</a>
          <button type="button" aria-label={`${copiato ? t.copiato : t.copia}: ${stato.link}`} title={copiato ? t.copiato : `${t.copia} ${stato.link.replace('https://', '')}`}
            onClick={async () => { try { await navigator.clipboard.writeText(stato.link!); setCopiato(true); setTimeout(() => setCopiato(false), 1500) } catch { /* */ } }}
            className="grid h-7 w-7 place-items-center rounded-full bg-[#0a7343] text-white hover:bg-[#075c35] transition-colors">
            {copiato
              ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="m5 12 5 5 9-10" /></svg>
              : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>}
          </button>
        </span>
      ) : (
        <a href={nuovo} target="_blank" rel="noopener noreferrer" aria-label={`${t.crea}. ${t.spiega}`} title={t.crea}
          className="group relative grid h-[34px] w-[34px] place-items-center rounded-full border border-[#b9dcc8] bg-[#eef6f1] text-[#0a7343] hover:bg-[#0a7343] hover:text-white transition-colors dark:bg-[#0a7343]/20 dark:border-[#0a7343]/50 dark:text-[rgb(var(--ev-verde))]">
          {catena}
          <span aria-hidden className="pointer-events-none absolute right-[42px] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 font-sans text-[12.5px] text-page opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{t.crea}</span>
        </a>
      )}
    </div>
  )
}
