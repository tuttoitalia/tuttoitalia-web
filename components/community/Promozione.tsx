'use client'

// Finestra «Metti in evidenza» di I miei annunci: le offerte a pagamento con Stripe Checkout.
// Offerte, prezzi e attivazione: my.tuttoitalia.ch/api/pubblico/community/promozione.
import { useEffect, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { api } from '@/lib/community'
import { TP, type CodiceOfferta } from '@/lib/promozione-testi'
import type { Annuncio } from './Annunci'

export type OffertaPromo = { codice: CodiceOfferta; prezzo: number; giorni: number }
export type FasciaNewsletter = { lettori: number; prezzo: number }
export type StatoPromo = { disponibile: boolean; offerte: OffertaPromo[]; newsletter?: FasciaNewsletter[]; evidenza: Record<string, string>; attivata: string | null }

const chf = (c: number) => (c / 100).toLocaleString('de-CH', { minimumFractionDigits: c % 100 ? 2 : 0 })

export default function Promozione({ annuncio, offerte: tutte, fasce = [], lang, onChiudi }: { annuncio: Annuncio; offerte: OffertaPromo[]; fasce?: FasciaNewsletter[]; lang: Lang; onChiudi: () => void }) {
  // la newsletter si mostra solo se l'API manda le fasce (prezzo secondo i lettori scelti)
  const offerte = tutte.filter(o => o.codice !== 'newsletter' || fasce.length)
  const [lettori, setLettori] = useState(() => (fasce.find(f => f.lettori >= 2500) || fasce[0])?.lettori || 0)
  const prezzoDi = (o: OffertaPromo) => o.codice === 'newsletter' ? fasce.find(f => f.lettori === lettori)?.prezzo || 0 : o.prezzo
  const tp = TP[lang] || TP.it
  const [scelta, setScelta] = useState<CodiceOfferta>('social')
  const [lavoro, setLavoro] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onChiudi() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onChiudi])

  async function paga() {
    setLavoro(true); setErr('')
    const r = await api('promozione', { method: 'POST', body: JSON.stringify({ annuncio_id: annuncio.id, offerta: scelta, lang, ...(scelta === 'newsletter' ? { lettori } : {}) }) }).catch(() => null)
    if (r?.ok && r.dati.url) { window.location.href = r.dati.url; return }
    setErr(r?.dati?.error || tp.errore); setLavoro(false)
  }

  return (
    <div className="fixed inset-0 z-[80] bg-black/50 overflow-y-auto flex items-start justify-center p-4" onClick={onChiudi}>
      <div role="dialog" aria-modal="true" aria-labelledby="promo-titolo" className="bg-card rounded-2xl border border-line shadow-xl w-full max-w-[720px] my-8 p-5 sm:p-6 relative" onClick={e => e.stopPropagation()}>
        <button type="button" onClick={onChiudi} aria-label={tp.chiudi} className="absolute top-3 right-3 w-11 h-11 grid place-items-center rounded-full text-meta hover:text-ink text-[22px] leading-none">×</button>
        <h2 id="promo-titolo" className="font-cooper font-bold text-ink text-[22px] leading-tight pr-10">{tp.titolo}</h2>
        <p className="font-sans text-[14px] text-meta mt-1 mb-4 truncate">{annuncio.titolo}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-labelledby="promo-titolo">
          {offerte.map(o => {
            const on = scelta === o.codice
            const testi = tp.offerte[o.codice]
            return (
              <div key={o.codice} role="radio" aria-checked={on} tabIndex={0} onClick={() => setScelta(o.codice)}
                onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setScelta(o.codice) } }}
                className={`text-left rounded-2xl border p-4 transition-colors cursor-pointer ${on ? 'border-primary ring-2 ring-primary/20 bg-primary/5' : 'border-line hover:border-primary/60'}`}>
                <span className="flex items-start justify-between gap-2">
                  <span className="font-cooper font-semibold text-ink text-[16px] leading-snug">{testi.nome}</span>
                  {o.codice === 'social' && <span className="flex-none text-[11px] font-cooper font-semibold px-2 py-0.5 rounded-full bg-[#fde8ec] text-primary dark:bg-primary/20 whitespace-nowrap">{tp.consigliata}</span>}
                </span>
                <span className="block font-cooper text-ink mt-2 whitespace-nowrap"><b className="text-[24px] font-bold tabular-nums">CHF {chf(prezzoDi(o))}</b>
                  <span className="font-sans text-[13px] text-meta"> {o.codice.startsWith('evidenza') ? `/ ${o.giorni} ${tp.giorni}` : o.codice === 'newsletter' ? tp.invio : tp.unaTantum}</span></span>
                {o.codice === 'newsletter' && (
                  <select value={lettori} aria-label={tp.lettori} onClick={e => { e.stopPropagation(); setScelta('newsletter') }} onKeyDown={e => e.stopPropagation()}
                    onChange={e => { setLettori(Number(e.target.value)); setScelta('newsletter') }}
                    className="mt-2 w-full rounded-xl border border-line bg-card text-ink font-sans text-[16px] px-3 py-2">
                    {fasce.map(f => <option key={f.lettori} value={f.lettori}>{f.lettori.toLocaleString('de-CH')} {tp.lettori} · CHF {chf(f.prezzo)}</option>)}
                  </select>
                )}
                <ul className="mt-2 space-y-1 font-sans text-[13px] text-corpo list-disc pl-4">
                  {testi.voci.map(x => <li key={x}>{x}</li>)}
                </ul>
              </div>
            )
          })}
        </div>
        {err && <p className="font-sans text-[13px] text-primary mt-3">{err}</p>}
        <div className="flex flex-wrap justify-end gap-3 mt-5">
          <button type="button" onClick={onChiudi} className="inline-flex items-center justify-center rounded-full border border-line text-ink font-cooper font-semibold text-[14px] px-5 py-2.5 hover:border-primary hover:text-primary">{tp.chiudi}</button>
          <button type="button" onClick={paga} disabled={lavoro} className="inline-flex items-center justify-center rounded-full bg-primary text-white font-cooper font-semibold text-[14px] px-5 py-2.5 hover:bg-primary/90 disabled:opacity-50 whitespace-nowrap">
            {lavoro ? tp.attendi : `${tp.scegli} · CHF ${chf((o => o ? prezzoDi(o) : 0)(offerte.find(o => o.codice === scelta)))}`}
          </button>
        </div>
      </div>
    </div>
  )
}
