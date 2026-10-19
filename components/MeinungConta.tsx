'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath } from '@/lib/i18n'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

const T: Record<string, { titolo: string; sotto: string; grazie: string; su: string; giu: string }> = {
  it: { titolo: 'La tua opinione conta', sotto: 'Cosa ne pensi di questo articolo?', grazie: 'Grazie per la tua opinione.', su: 'Mi piace', giu: 'Non mi piace' },
  de: { titolo: 'Deine Meinung zählt', sotto: 'Was hältst du von diesem Artikel?', grazie: 'Danke für deine Meinung.', su: 'Gefällt mir', giu: 'Gefällt mir nicht' },
  fr: { titolo: 'Votre avis compte', sotto: 'Que pensez-vous de cet article?', grazie: 'Merci pour votre avis.', su: "J'aime", giu: "Je n'aime pas" },
  en: { titolo: 'Your opinion counts', sotto: 'What do you think of this article?', grazie: 'Thanks for your feedback.', su: 'Like', giu: 'Dislike' },
}

type Voto = 'su' | 'giu' | null
type Agg = { su: number; giu: number } | null

// "La tua opinione conta": due pollici (su/giù) come su 20min. Il voto
// dell'utente resta nel suo browser (una sola volta per articolo). Se il
// gestionale espone l'aggregato (/api/pubblico/reazioni) mostriamo le
// percentuali reali; finché non c'è, niente numeri inventati: solo il voto
// e un ringraziamento.
export default function MeinungConta({ slug, lang: langProp }: { slug: string; lang?: string }) {
  const pathname = usePathname()
  // gli articoli stanno su /news/<slug> senza prefisso: la lingua arriva dalla pagina
  const lang = langProp || langFromPath(pathname || '/')
  const t = T[lang] || T.it
  const key = `reazione:${slug}`

  const [voto, setVoto] = useState<Voto>(null)
  const [agg, setAgg] = useState<Agg>(null)

  useEffect(() => {
    try { const v = localStorage.getItem(key); if (v === 'su' || v === 'giu') setVoto(v) } catch {}
    let alive = true
    fetch(`${ADMIN}/api/pubblico/reazioni?articolo=${encodeURIComponent(slug)}`)
      .then(r => (r.ok ? r.json() : null))
      .then((d: Agg) => { if (alive && d && typeof d.su === 'number' && typeof d.giu === 'number') setAgg(d) })
      .catch(() => {})
    return () => { alive = false }
  }, [key, slug])

  function vota(scelta: 'su' | 'giu') {
    if (voto) return
    setVoto(scelta)
    try { localStorage.setItem(key, scelta) } catch {}
    // aggiorna subito il conteggio locale se abbiamo l'aggregato
    setAgg(a => (a ? { ...a, [scelta]: a[scelta] + 1 } : a))
    fetch(`${ADMIN}/api/pubblico/reazioni?articolo=${encodeURIComponent(slug)}&voto=${scelta}`, { method: 'POST', keepalive: true }).catch(() => {})
  }

  const tot = agg ? agg.su + agg.giu : 0
  const pctSu = tot ? Math.round((agg!.su / tot) * 100) : null

  // Compatto (19.10.2026): una riga sola, domanda a sinistra e due pulsanti a destra;
  // sul telefono i pulsanti vanno sotto. Stessa colonna (760px) dei commenti che seguono.
  const btn = (scelta: 'su' | 'giu') => `flex items-center gap-2 h-10 px-4 rounded-full border font-sans text-[14px] transition-colors
    ${voto === scelta ? (scelta === 'su' ? 'border-primary bg-primary/5 text-primary' : 'border-ink bg-ink/5 text-ink')
      : voto ? 'border-line text-meta opacity-60'
      : scelta === 'su' ? 'border-line text-ink hover:border-primary hover:text-primary' : 'border-line text-ink hover:border-ink'}`

  return (
    <section className="container-tt mt-10">
      <div className="max-w-[760px] mx-auto rounded-2xl border border-line px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="text-center sm:text-left">
          <div className="font-cooper font-bold text-ink text-[18px] leading-6">{t.titolo}</div>
          <p className="meta-text">{voto ? t.grazie : t.sotto}</p>
        </div>
        <div className="flex justify-center gap-2 shrink-0">
          <button type="button" onClick={() => vota('su')} disabled={!!voto} aria-label={t.su} aria-pressed={voto === 'su'} className={btn('su')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M7 10v11" /><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
            </svg>
            <span>{t.su}{pctSu !== null ? ` · ${pctSu}%` : ''}</span>
          </button>
          <button type="button" onClick={() => vota('giu')} disabled={!!voto} aria-label={t.giu} aria-pressed={voto === 'giu'} className={btn('giu')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M17 14V3" /><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
            </svg>
            <span>{t.giu}{pctSu !== null ? ` · ${100 - pctSu}%` : ''}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
