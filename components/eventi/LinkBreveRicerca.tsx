'use client'

// Link breve della ricerca nel calendario eventi (Cirano, 28.10.2026). Quando lo staff e' collegato
// al sito con il suo account e cerca qualcosa (es. «Morricone») con almeno un risultato, sotto i filtri
// compare il bottone «Crea link breve»: apre Regia del sito > Link brevi con la ricerca gia' pronta,
// dove si sceglie o si carica la foto per WhatsApp e si crea tuttoitalia.ch/r/<nome>. Niente piu' link
// creati da soli a ogni ricerca. Se il link di questa ricerca esiste gia', si vede con «Copia».
// Il gestionale qui risponde solo «sei della redazione?» e il link gia' fatto (/api/pubblico/link-ricerca):
// per tutti gli altri il componente non mostra nulla e alla prima risposta «solo per la redazione»
// smette di chiedere per tutta la visita.
import { useEffect, useState } from 'react'
import { leggiMembro } from '@/lib/membro'
import type { Lang } from '@/lib/content'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const NO = 'link-ricerca-no-2' // nuovo nome: chi era stato escluso per errore il 28.10.2026 riprova

const T: Record<Lang, { etichetta: string; copia: string; copiato: string; foto: string; crea: string; spiega: string }> = {
  it: { etichetta: 'Link breve di questa ricerca', copia: 'Copia', copiato: 'Copiato', foto: 'Foto per WhatsApp', crea: 'Crea link breve', spiega: 'Per condividere questa ricerca su WhatsApp con la foto che scegli tu.' },
  de: { etichetta: 'Kurzlink dieser Suche', copia: 'Kopieren', copiato: 'Kopiert', foto: 'Foto für WhatsApp', crea: 'Kurzlink erstellen', spiega: 'Um diese Suche auf WhatsApp mit einem Foto deiner Wahl zu teilen.' },
  fr: { etichetta: 'Lien court de cette recherche', copia: 'Copier', copiato: 'Copié', foto: 'Photo pour WhatsApp', crea: 'Créer un lien court', spiega: 'Pour partager cette recherche sur WhatsApp avec la photo de ton choix.' },
  en: { etichetta: 'Short link for this search', copia: 'Copy', copiato: 'Copied', foto: 'WhatsApp photo', crea: 'Create short link', spiega: 'To share this search on WhatsApp with a photo of your choice.' },
}

export default function LinkBreveRicerca({ q, lang, risultati, foto }: { q: string; lang: Lang; risultati: number; foto: string[] }) {
  const t = T[lang]
  const [stato, setStato] = useState<{ link: string | null; url: string } | null>(null)
  const [copiato, setCopiato] = useState(false)
  const chiaveFoto = foto.slice(0, 12).join('|')

  useEffect(() => {
    setStato(null)
    const testo = q.trim()
    if (testo.length < 2 || risultati === 0) return
    try { if (sessionStorage.getItem(NO) === '1') return } catch { /* */ }
    const membro = leggiMembro()
    if (!membro) return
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
        if (r.status === 401 || r.status === 403) { try { sessionStorage.setItem(NO, '1') } catch { /* */ } return }
        const b = await r.json().catch(() => null)
        if (vivo && r.ok && b?.staff) setStato({ link: b.link || null, url })
      } catch { /* senza link breve la ricerca funziona uguale */ }
    }, 1200)
    return () => { vivo = false; clearTimeout(timer) }
  }, [q, lang, risultati, chiaveFoto])

  if (!stato) return null
  const gestionale = `${ADMIN}/admin/sito/link-brevi`
  const nuovo = `${gestionale}?${new URLSearchParams({ nuovo: '1', url: stato.url, q: q.trim(), lang, risultati: String(risultati), foto: chiaveFoto })}`
  return (
    <div className="container-tt mt-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-[#0a7343]/30 bg-[#eef7f1] px-4 py-2.5 text-[14px]">
        {stato.link ? (
          <>
            <span className="font-semibold text-[#0a7343]">{t.etichetta}</span>
            <code className="font-sans font-bold text-ink break-all">{stato.link.replace('https://', '')}</code>
            <button type="button"
              onClick={async () => { try { await navigator.clipboard.writeText(stato.link!); setCopiato(true); setTimeout(() => setCopiato(false), 1500) } catch { /* */ } }}
              className="rounded-full border border-[#0a7343] bg-white px-3 py-1 text-[13px] font-semibold text-[#0a7343] hover:bg-[#0a7343] hover:text-white transition-colors">
              {copiato ? t.copiato : t.copia}
            </button>
            <a href={gestionale} target="_blank" rel="noopener noreferrer" className="text-[13px] font-semibold text-ink underline underline-offset-2 hover:text-primary">{t.foto}</a>
          </>
        ) : (
          <>
            <a href={nuovo} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0a7343] px-4 py-1.5 text-[13.5px] font-bold text-white hover:bg-[#075c35] transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>
              {t.crea}
            </a>
            <span className="text-[13px] text-corpo">{t.spiega}</span>
          </>
        )}
      </div>
    </div>
  )
}
