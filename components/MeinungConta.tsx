'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath } from '@/lib/i18n'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

const T: Record<string, { titolo: string; sotto: string; grazie: string; su: string; giu: string; lab: string; domanda: string; gradimento: (p: number, n: number) => string; spunto: string; invito: string }> = {
  it: { titolo: 'La tua opinione conta', sotto: 'Cosa ne pensi di questo articolo?', grazie: 'Grazie per la tua opinione.', su: 'Mi piace', giu: 'Non mi piace', lab: 'La tua opinione', domanda: 'Ti è piaciuto l’articolo?', gradimento: (p, n) => `${p}% dei ${n} lettori l’ha apprezzato`, spunto: 'Lo spunto della redazione', invito: 'Cosa ne pensi? Raccontaci la tua esperienza e il tuo punto di vista.' },
  de: { titolo: 'Deine Meinung zählt', sotto: 'Was hältst du von diesem Artikel?', grazie: 'Danke für deine Meinung.', su: 'Gefällt mir', giu: 'Gefällt mir nicht', lab: 'Deine Meinung', domanda: 'Hat dir der Artikel gefallen?', gradimento: (p, n) => `${p}% von ${n} Lesern hat er gefallen`, spunto: 'Der Anstoss der Redaktion', invito: 'Was meinst du? Erzähl uns deine Erfahrung und deine Sicht.' },
  fr: { titolo: 'Votre avis compte', sotto: 'Que pensez-vous de cet article?', grazie: 'Merci pour votre avis.', su: "J'aime", giu: "Je n'aime pas", lab: 'Votre avis', domanda: 'Cet article vous a plu ?', gradimento: (p, n) => `${p} % des ${n} lecteurs l’ont apprécié`, spunto: 'Le point de départ de la rédaction', invito: "Qu'en pensez-vous? Partagez votre expérience et votre point de vue." },
  en: { titolo: 'Your opinion counts', sotto: 'What do you think of this article?', grazie: 'Thanks for your feedback.', su: 'Like', giu: 'Dislike', lab: 'Your opinion', domanda: 'Did you like this article?', gradimento: (p, n) => `${p}% of ${n} readers liked it`, spunto: "The newsroom's prompt", invito: 'What do you think? Tell us your experience and your point of view.' },
}

type Voto = 'su' | 'giu' | null
type Agg = { su: number; giu: number } | null

// "La tua opinione conta": due pollici (su/giù) come su 20min. Il voto
// dell'utente resta nel suo browser (una sola volta per articolo). Se il
// gestionale espone l'aggregato (/api/pubblico/reazioni) mostriamo le
// percentuali reali; finché non c'è, niente numeri inventati: solo il voto
// e un ringraziamento.
// colonna: la versione nella colonna a destra dei commenti (proposta B, 20.10.2026). Il riquadro
// «Lo spunto della redazione» sotto il gradimento e' stato tolto (Cirano, 04.11.2026).
// sorelle: gli slug delle traduzioni. I pollici si sommano su tutte le lingue (Cirano, 20.11.2026):
// 10 sull'italiano e 4 sul tedesco fanno 14 ovunque. Chi ha votato in una lingua non rivota nelle altre.
export default function MeinungConta({ slug, lang: langProp, colonna, sorelle = [] }: { slug: string; lang?: string; colonna?: boolean; sorelle?: string[] }) {
  const pathname = usePathname()
  // gli articoli stanno su /news/<slug> senza prefisso: la lingua arriva dalla pagina
  const lang = langProp || langFromPath(pathname || '/')
  const t = T[lang] || T.it
  const key = `reazione:${slug}`

  const [voto, setVoto] = useState<Voto>(null)
  const [agg, setAgg] = useState<Agg>(null)
  useEffect(() => {
    const tutti = [slug, ...sorelle]
    try {
      for (const s of tutti) { const v = localStorage.getItem(`reazione:${s}`); if (v === 'su' || v === 'giu') { setVoto(v); break } }
    } catch {}
    let alive = true
    Promise.all(tutti.map(s => fetch(`${ADMIN}/api/pubblico/reazioni?articolo=${encodeURIComponent(s)}`)
      .then(r => (r.ok ? r.json() : null)).catch(() => null)))
      .then((lista: Agg[]) => {
        const valide = lista.filter((d): d is { su: number; giu: number } => !!d && typeof d.su === 'number' && typeof d.giu === 'number')
        if (alive && valide.length) setAgg(valide.reduce((acc, d) => ({ su: acc.su + d.su, giu: acc.giu + d.giu }), { su: 0, giu: 0 }))
      })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, slug, sorelle.join('|')])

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

  const pollice = (scelta: 'su' | 'giu') => scelta === 'su'
    ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 10v11" /><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" /></svg>
    : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M17 14V3" /><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" /></svg>

  if (colonna) return (
    <div>
      <p className="font-sans font-bold text-[11.5px] tracking-[.14em] uppercase text-[#c8102e] dark:text-primary">{t.lab}</p>
      <h2 className="font-sans font-extrabold text-ink text-[19px] tracking-[-.02em] leading-tight mt-1">{t.domanda}</h2>
      <div className="grid grid-cols-2 gap-2 mt-3.5">
        {(['su', 'giu'] as const).map(sc => (
          <button key={sc} type="button" onClick={() => vota(sc)} disabled={!!voto} aria-label={sc === 'su' ? t.su : t.giu} aria-pressed={voto === sc}
            className={`h-[64px] rounded-[14px] border flex flex-col items-center justify-center gap-1 font-sans font-bold text-[13px] transition-colors ${
              voto === sc ? 'border-ink bg-ink text-[rgb(var(--bg))]' : voto ? 'border-line text-meta opacity-60' : 'border-line bg-card text-ink hover:border-ink'}`}>
            {pollice(sc)}{sc === 'su' ? t.su : t.giu}
          </button>
        ))}
      </div>
      {tot > 0 && pctSu !== null ? (
        <>
          <div className="mt-3.5 h-2 rounded-full bg-[#ece8df] dark:bg-white/10 overflow-hidden"><div className="h-full rounded-full bg-[#0a7343]" style={{ width: `${pctSu}%` }} /></div>
          <p className="font-sans text-[12.5px] text-meta mt-1.5">{t.gradimento(pctSu, tot)}</p>
        </>
      ) : voto ? <p className="font-sans text-[12.5px] text-meta mt-3">{t.grazie}</p> : null}
    </div>
  )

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
