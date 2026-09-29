'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { LEGGI, type Lang } from '@/lib/i18n'
import { type Zona, ZONE, ZONA_LABEL, DALLA_TUA_REGIONE, LA_TUA_ZONA, zonaDaProfilo, isZona } from '@/lib/regioni'
import { leggiMembro } from '@/lib/membro'

// Card leggera (niente body): solo cio' che serve alla fascia.
export type CardRegione = { id: string; slug: string; title: string; thumb: string | null; category_name: string | null; pos?: string | null }

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
// La scelta fatta a mano dal menu vale solo per la sessione in corso: alla visita
// successiva torna la zona reale del visitatore (chi si collega da Zurigo vede la
// Svizzera tedesca). La vecchia chiave permanente 'zona-scelta' non viene piu' letta.
const SS_KEY = 'zona-sessione'

// Fascia «Dalla tua regione» in cima alla home. La zona del visitatore si risolve nel
// browser, in ordine di priorita': (0) parametro URL ?zona= (solo per quella pagina),
// (1) scelta manuale fatta in questa sessione, (2) profilo dell'utente loggato (CAP/cantone),
// (3) geo IP. Se non si risolve nessuna zona, o non ci sono notizie locali, la fascia non compare.
export default function DallaTuaRegione({ lang, perZona }: { lang: Lang; perZona: Record<Zona, CardRegione[]> }) {
  const [zona, setZona] = useState<Zona | null>(null)
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    let annulla = false
    const applica = (z: Zona) => { if (!annulla) { setZona(z); setPronto(true) } }

    async function risolvi() {
      // 0) link regionale ?zona=
      try {
        const q = new URLSearchParams(window.location.search).get('zona')
        if (isZona(q)) { applica(q); return }
      } catch {}
      // 1) scelta manuale fatta in questa sessione
      try {
        try { localStorage.removeItem('zona-scelta') } catch {}
        const s = sessionStorage.getItem(SS_KEY)
        if (isZona(s)) { applica(s); return }
      } catch {}
      // 2) profilo loggato (CAP/cantone di residenza)
      try {
        const m = leggiMembro()
        if (m?.token) {
          const r = await fetch(`${ADMIN}/api/pubblico/preferenze`, { headers: { Authorization: `Bearer ${m.token}` } })
          if (r.ok) {
            const p = await r.json()
            const z = zonaDaProfilo({ cap: p?.cap, cantone: p?.cantone })
            if (z) { applica(z); return }
          }
        }
      } catch {}
      // 3) geo IP
      try {
        const r = await fetch(`${ADMIN}/api/pubblico/geo`)
        if (r.ok) { const g = await r.json(); if (isZona(g?.zona)) { applica(g.zona); return } }
      } catch {}
      if (!annulla) setPronto(true) // risolto = "nessuna zona": la fascia resta nascosta
    }

    risolvi()
    return () => { annulla = true }
  }, [])

  function scegli(z: Zona) {
    setZona(z)
    try { sessionStorage.setItem(SS_KEY, z) } catch {}
  }

  if (!pronto || !zona) return null
  const cards = (perZona[zona] || []).slice(0, 4)
  if (!cards.length) return null

  return (
    <section className="container-tt mb-14">
      <div className="bordered-title flex items-center justify-between gap-3 flex-wrap">
        <h3 className="bt-heading">{DALLA_TUA_REGIONE[lang]}</h3>
        <label className="flex items-center gap-1.5 text-[13px] text-corpo">
          <span className="hidden sm:inline">{LA_TUA_ZONA[lang]}:</span>
          <select value={zona} onChange={e => scegli(e.target.value as Zona)} aria-label={LA_TUA_ZONA[lang]}
            className="border border-line rounded-lg px-2 py-1 bg-transparent text-ink text-[13px] font-medium">
            {ZONE.map(z => <option key={z} value={z}>{ZONA_LABEL[z][lang]}</option>)}
          </select>
        </label>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_1fr] gap-x-[37px] gap-y-10">
        {cards.map(a => (
          <div key={a.id}>
            <Link href={`/news/${a.slug}`} className="block zoom-foto">
              {a.thumb && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={a.thumb} alt={a.title} loading="lazy" className="w-full h-[158px] object-cover" style={a.pos ? { objectPosition: a.pos } : undefined} />
              )}
            </Link>
            <div className="mt-1.5">
              {a.category_name && (
                <span className="uppercase-cat">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</span>
              )}
              <Link href={`/news/${a.slug}`} className="block group">
                <h4 className="card-title-sm !font-normal mt-1 group-hover:text-primary transition-colors">{a.title}</h4>
              </Link>
              <Link href={`/news/${a.slug}`} className="leggi mt-2 inline-block">{LEGGI[lang]}</Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
