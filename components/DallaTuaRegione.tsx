'use client'

import { colonneGriglia } from '@/lib/griglia'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { LEGGI, type Lang } from '@/lib/i18n'
import { type Zona, type ZonaFascia, ZONE, ZONA_LABEL, DALLA_TUA_REGIONE, DALL_ITALIA, LA_TUA_ZONA, zonaDaProfilo, isZona } from '@/lib/regioni'
import { leggiMembro } from '@/lib/membro'
import { imgProps } from '@/lib/img'
import { SS_KEY, LS_AUTO, FUSI_ITALIA } from '@/lib/zona-head'

// Card leggera (niente body): solo cio' che serve alla fascia.
export type CardRegione = { id: string; slug: string; title: string; thumb: string | null; category_name: string | null; pos?: string | null }

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

// Etichetta "rilevato dal tuo indirizzo IP" per l'indicatore di posizione.
const ITALIA: Record<Lang, string> = { it: 'Italia', de: 'Italien', fr: 'Italie', en: 'Italy' }
const DAL_FUSO: Record<Lang, string> = {
  it: "Dal fuso orario del dispositivo", de: 'Anhand der Zeitzone deines Geräts', fr: 'Selon le fuseau horaire de ton appareil', en: "From your device's time zone",
}
const DAL_TUO_IP: Record<Lang, string> = {
  it: 'Rilevato dal tuo indirizzo IP', de: 'Anhand deiner IP-Adresse', fr: 'Selon ton adresse IP', en: 'From your IP address',
}

// Zona decisa (menu o profilo): da qui in poi il geo IP ancora in volo non la tocca piu'.
function mostra(z: Zona) {
  document.documentElement.removeAttribute('data-zona-provvisoria')
  document.documentElement.setAttribute('data-zona', z)
}

// Fascia «Dalla tua regione» in cima alla home. Le tre zone svizzere (piu' la fascia
// «Dall'Italia» per chi si collega dall'Italia) sono gia' nell'HTML statico; quale si vede lo decide l'attributo data-zona messo dallo script nel <head> (lib/zona-head.ts).
// Se non si risolve nessuna zona, o una zona non ha notizie locali, non compare nulla.
export default function DallaTuaRegione({ lang, perZona, quante = 4 }: { lang: Lang; perZona: Record<ZonaFascia, CardRegione[]>; quante?: number }) {
  // Posizione rilevata dall'IP, solo da mostrare (come "Dal tuo indirizzo IP" di Google).
  const [luogo, setLuogo] = useState('')

  // Il profilo dell'utente loggato (CAP/cantone) vale piu' del geo IP, ma meno di
  // ?zona= e della scelta manuale di sessione: si controlla dopo il caricamento.
  // Solo se il visitatore e' in Svizzera: chi abita a Zurigo ma si collega dall'Italia
  // vede le notizie sull'Italia (o niente), mai la sua zona svizzera.
  useEffect(() => {
    let annulla = false
    ;(async () => {
      try {
        const g = await fetch(`${ADMIN}/api/pubblico/geo`).then(r => (r.ok ? r.json() : null)).catch(() => null)
        if (annulla) return
        // SIM svizzera in roaming in Italia: IP svizzero ma fuso orario italiano (lib/zona-head.ts).
        // La citta dell'IP e' quella dell'uscita dell'operatore (es. Losanna): non la si mostra.
        let roaming = false
        try { roaming = g?.country === 'CH' && FUSI_ITALIA.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '') } catch {}
        const nome = roaming ? ITALIA[lang] : g ? [g.city, g.country && g.country !== 'CH' ? g.country : ''].filter(Boolean).join(', ') : ''
        if (nome) setLuogo(nome)
        if (roaming || (g?.country && g.country !== 'CH')) return
        { const q = new URLSearchParams(window.location.search).get('zona'); if (isZona(q) || q === 'italia') return }
        try { localStorage.removeItem('zona-scelta') } catch {}
        try { if (isZona(sessionStorage.getItem(SS_KEY))) return } catch {}
        const m = leggiMembro()
        if (!m?.token) return
        const r = await fetch(`${ADMIN}/api/pubblico/preferenze`, { headers: { Authorization: `Bearer ${m.token}` } })
        if (!r.ok || annulla) return
        const p = await r.json()
        const z = zonaDaProfilo({ cap: p?.cap, cantone: p?.cantone })
        if (!z || annulla) return
        mostra(z)
        try { localStorage.setItem(LS_AUTO, JSON.stringify({ z, t: Date.now() })) } catch {}
      } catch {}
    })()
    return () => { annulla = true }
  }, [lang])

  function scegli(z: Zona) {
    mostra(z)
    try { sessionStorage.setItem(SS_KEY, z) } catch {}
  }

  return (
    <>
      {[...ZONE, 'italia' as const].map(zona => {
        const cards = (perZona[zona] || []).slice(0, quante)
        if (!cards.length) return null
        return (
          <section key={zona} data-z={zona} className="zona-band container-tt mb-14">
            <div className="bordered-title flex items-center justify-between gap-3 flex-wrap">
              <h3 className="bt-heading">{zona === 'italia' ? DALL_ITALIA[lang] : DALLA_TUA_REGIONE[lang]}</h3>
              <label className="flex items-center gap-1.5 text-[13px] text-corpo">
                {zona !== 'italia' && (<>
                <span className="hidden sm:inline">{LA_TUA_ZONA[lang]}:</span>
                <select value={zona} onChange={e => scegli(e.target.value as Zona)} aria-label={LA_TUA_ZONA[lang]}
                  className="border border-line rounded-lg px-2 py-1 bg-transparent text-ink text-[13px] font-medium">
                  {ZONE.map(z => <option key={z} value={z}>{ZONA_LABEL[z][lang]}</option>)}
                </select>
                </>)}
                {luogo && (
                  <span className="inline-flex items-center gap-1 text-[12px] text-corpo/55" title={luogo === ITALIA[lang] ? DAL_FUSO[lang] : DAL_TUO_IP[lang]}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2" /></svg>
                    {luogo}
                  </span>
                )}
              </label>
            </div>
            <div className={`grid sm:grid-cols-2 ${colonneGriglia(quante)} gap-x-[37px] gap-y-10`}>
              {cards.map((a, i) => (
                <div key={a.id}>
                  <Link href={`/news/${a.slug}`} className="block zoom-foto">
                    {a.thumb && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img {...imgProps(a.thumb, '(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw', [320, 480, 640])} alt={a.title} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" className="w-full h-[158px] object-cover" style={a.pos ? { objectPosition: a.pos } : undefined} />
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
      })}
    </>
  )
}
