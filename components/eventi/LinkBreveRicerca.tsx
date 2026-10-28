'use client'

// Link breve della ricerca nel calendario eventi (Cirano, 28.10.2026). Quando lo staff e' collegato
// al sito con il suo account e cerca qualcosa (es. «Morricone») con almeno un risultato, il gestionale
// crea tuttoitalia.ch/r/<nome> (o ritrova quello gia' fatto) e lo salva in Regia del sito > Link brevi,
// dove si sceglie la foto dell'anteprima di WhatsApp. Per tutti gli altri il componente non mostra nulla:
// alla prima risposta «solo per la redazione» smette di chiedere per tutta la visita.
import { useEffect, useState } from 'react'
import { leggiMembro } from '@/lib/membro'
import type { Lang } from '@/lib/content'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const NO = 'link-ricerca-no-2' // nuovo nome: chi era stato escluso per errore il 28.10.2026 riprova

const T: Record<Lang, { etichetta: string; copia: string; copiato: string; foto: string }> = {
  it: { etichetta: 'Link breve di questa ricerca', copia: 'Copia', copiato: 'Copiato', foto: 'Scegli la foto per WhatsApp' },
  de: { etichetta: 'Kurzlink dieser Suche', copia: 'Kopieren', copiato: 'Kopiert', foto: 'Foto für WhatsApp wählen' },
  fr: { etichetta: 'Lien court de cette recherche', copia: 'Copier', copiato: 'Copié', foto: 'Choisir la photo pour WhatsApp' },
  en: { etichetta: 'Short link for this search', copia: 'Copy', copiato: 'Copied', foto: 'Choose the WhatsApp photo' },
}

export default function LinkBreveRicerca({ q, lang, risultati, foto }: { q: string; lang: Lang; risultati: number; foto: string[] }) {
  const t = T[lang]
  const [link, setLink] = useState<string | null>(null)
  const [copiato, setCopiato] = useState(false)
  const chiaveFoto = foto.slice(0, 12).join('|')

  useEffect(() => {
    setLink(null)
    const testo = q.trim()
    if (testo.length < 2 || risultati === 0) return
    try { if (sessionStorage.getItem(NO) === '1') return } catch { /* */ }
    const membro = leggiMembro()
    if (!membro) return
    let vivo = true
    // si aspetta che la persona smetta di scrivere (e che l'indirizzo della pagina sia aggiornato)
    const timer = setTimeout(async () => {
      try {
        const r = await fetch(`${ADMIN}/api/pubblico/link-ricerca`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${membro.token}` },
          body: JSON.stringify({ url: window.location.pathname + window.location.search, q: testo, lang, risultati, foto: chiaveFoto ? chiaveFoto.split('|') : [] }),
        })
        if (r.status === 401 || r.status === 403) { try { sessionStorage.setItem(NO, '1') } catch { /* */ } return }
        const b = await r.json().catch(() => null)
        if (vivo && r.ok && b?.link) setLink(b.link)
      } catch { /* senza link breve la ricerca funziona uguale */ }
    }, 1500)
    return () => { vivo = false; clearTimeout(timer) }
  }, [q, lang, risultati, chiaveFoto])

  if (!link) return null
  return (
    <div className="container-tt mt-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-[#0a7343]/30 bg-[#eef7f1] px-4 py-2.5 text-[14px]">
        <span className="font-semibold text-[#0a7343]">{t.etichetta}</span>
        <code className="font-sans font-bold text-ink break-all">{link.replace('https://', '')}</code>
        <button type="button"
          onClick={async () => { try { await navigator.clipboard.writeText(link); setCopiato(true); setTimeout(() => setCopiato(false), 1500) } catch { /* */ } }}
          className="rounded-full border border-[#0a7343] bg-white px-3 py-1 text-[13px] font-semibold text-[#0a7343] hover:bg-[#0a7343] hover:text-white transition-colors">
          {copiato ? t.copiato : t.copia}
        </button>
        <a href={`${ADMIN}/admin/sito/link-brevi`} target="_blank" rel="noopener noreferrer" className="text-[13px] font-semibold text-ink underline underline-offset-2 hover:text-primary">{t.foto}</a>
      </div>
    </div>
  )
}
