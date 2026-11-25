'use client'

import { type ReactNode, useLayoutEffect, useEffect, useMemo, useRef, useState } from 'react'
import CartinaSvizzera, { type PuntoCartina } from '@/components/CartinaSvizzera'
import { SEGNALATI } from '@/lib/guida-voti'
import { CANTONI, type Cantone, datiCantone, puntoCartina } from '@/lib/cartina-svizzera'
import type { Lang } from '@/lib/i18n'
import type { LocaleVicino } from './RistorantiCitta'

// Cartina dei cantoni in cima alla guida ristoranti (Cirano, 25.11.2026, soluzione «Avorio»). Senza scelta:
// cartina da 676 px e accanto i cantoni della guida. Con un cantone scelto la cartina scivola a destra in
// miniatura (resta cliccabile e segue lo scorrimento) e l'elenco dei locali (children) prende il suo posto.
// Dove la guida non ha ancora locali si vedono i piu' vicini al capoluogo.
const T: Record<Lang, {
  titolo: string; intro: string; tutti: string; tutta: string; locali: (n: number) => string; vuoto: string; vuotoLungo: string
  ristoranti: (n: number) => string; pizzerie: (n: number) => string; mappa: string
  segnalati: string; voti: (n: number) => string; altri: (n: number) => string; centro: string
}> = {
  it: { titolo: 'Scegli il cantone', intro: 'Tocca un cantone sulla cartina per vedere i suoi ristoranti italiani e le sue pizzerie.', tutti: 'Tutti i cantoni', tutta: 'Tutta la Svizzera', locali: n => (n === 1 ? '1 locale' : `${n} locali`), vuoto: 'Vedi i più vicini', vuotoLungo: 'La guida non ha ancora locali in questo cantone. Ecco i più vicini al capoluogo.', ristoranti: n => (n === 1 ? '1 ristorante' : `${n} ristoranti`), pizzerie: n => (n === 1 ? '1 pizzeria' : `${n} pizzerie`), mappa: 'Cartina dei cantoni svizzeri', segnalati: 'Segnalati dai lettori', voti: n => (n === 1 ? '1 voto' : `${n} voti`), altri: n => `e altri ${n}`, centro: 'posizione indicativa' },
  de: { titolo: 'Wähle den Kanton', intro: 'Tippe auf der Karte auf einen Kanton, um seine italienischen Restaurants und Pizzerien zu sehen.', tutti: 'Alle Kantone', tutta: 'Ganze Schweiz', locali: n => (n === 1 ? '1 Lokal' : `${n} Lokale`), vuoto: 'Die nächsten ansehen', vuotoLungo: 'Der Führer hat in diesem Kanton noch keine Lokale. Hier sind die nächsten rund um den Hauptort.', ristoranti: n => (n === 1 ? '1 Restaurant' : `${n} Restaurants`), pizzerie: n => (n === 1 ? '1 Pizzeria' : `${n} Pizzerien`), mappa: 'Karte der Schweizer Kantone', segnalati: 'Von Lesern empfohlen', voti: n => (n === 1 ? '1 Stimme' : `${n} Stimmen`), altri: n => `und ${n} weitere`, centro: 'ungefähre Lage' },
  fr: { titolo: 'Choisis le canton', intro: 'Touche un canton sur la carte pour voir ses restaurants italiens et ses pizzerias.', tutti: 'Tous les cantons', tutta: 'Toute la Suisse', locali: n => (n === 1 ? '1 adresse' : `${n} adresses`), vuoto: 'Voir les plus proches', vuotoLungo: "Le guide n'a pas encore d'adresses dans ce canton. Voici les plus proches du chef-lieu.", ristoranti: n => (n === 1 ? '1 restaurant' : `${n} restaurants`), pizzerie: n => (n === 1 ? '1 pizzeria' : `${n} pizzerias`), mappa: 'Carte des cantons suisses', segnalati: 'Signalés par les lecteurs', voti: n => (n === 1 ? '1 voix' : `${n} voix`), altri: n => `et ${n} autres`, centro: 'position indicative' },
  en: { titolo: 'Choose the canton', intro: 'Tap a canton on the map to see its Italian restaurants and pizzerias.', tutti: 'All cantons', tutta: 'All of Switzerland', locali: n => (n === 1 ? '1 place' : `${n} places`), vuoto: 'See the nearest', vuotoLungo: 'The guide has no places in this canton yet. Here are the nearest ones to its capital.', ristoranti: n => (n === 1 ? '1 restaurant' : `${n} restaurants`), pizzerie: n => (n === 1 ? '1 pizzeria' : `${n} pizzerias`), mappa: 'Map of the Swiss cantons', segnalati: 'Recommended by readers', voti: n => (n === 1 ? '1 vote' : `${n} votes`), altri: n => `and ${n} more`, centro: 'approximate location' },
}
// Locali segnalati dai lettori con una posizione in Svizzera: un puntino per luogo (molti hanno solo il
// centro del paese), nel fumetto nome e voti.
function puntiLettori(lang: Lang): PuntoCartina[] {
  const t = T[lang]
  // puntini piu' vicini di 14 unita' della cartina (circa 5 km) diventano uno solo, se no a Zurigo si coprono
  const g: { x: number; y: number; l: typeof SEGNALATI }[] = []
  for (const s of [...SEGNALATI].sort((a, b) => b.voti - a.voti)) {
    if (s.lat == null || s.lon == null || s.chiuso || s.estero) continue
    const [x, y] = puntoCartina([s.lat, s.lon])
    const vicino = g.find(p => Math.hypot(p.x - x, p.y - y) < 14)
    if (vicino) vicino.l.push(s)
    else g.push({ x, y, l: [s] })
  }
  return g.map(({ l }) => {
    const k = l[0].chiave
    const righe = l.slice(0, 6).map(s => `${s.nome} · ${t.voti(s.voti)}`)
    if (l.length > 6) righe.push(t.altri(l.length - 6))
    if (l.every(s => s.approx)) righe.push(`(${t.centro})`)
    const titolo = l[0].citta || ''
    return { k, lat: l[0].lat!, lon: l[0].lon!, titolo: l.every(s => s.approx) ? titolo : `${titolo}${l.length === 1 && l[0].indirizzo ? `, ${l[0].indirizzo}` : ''}`, righe, etichetta: `${t.segnalati}: ${titolo}, ${l.map(s => s.nome).join(', ')}` }
  })
}
const useLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

export default function CartinaGuida({ lang, perCantone, scelto, conta, onScegli, children }: {
  lang: Lang
  perCantone: Map<Cantone, LocaleVicino[]>
  scelto: Cantone | null
  /** Ristoranti e pizzerie in elenco con il filtro attuale */
  conta: { ristoranti: number; pizzerie: number }
  onScegli: (k: Cantone | null) => void
  /** Elenco dei locali del cantone scelto */
  children?: ReactNode
}) {
  const t = T[lang]
  const punti = useMemo(() => puntiLettori(lang), [lang])
  const c = datiCantone(scelto)
  const pieni = useMemo(() => new Set(perCantone.keys()), [perCantone])
  const quanti = (k: Cantone) => perCantone.get(k)?.length || 0
  const info = (k: Cantone) => (quanti(k) ? t.locali(quanti(k)) : t.vuoto)
  const ordine = [...CANTONI].sort((a, b) => a.nome[lang].localeCompare(b.nome[lang], lang))
  const conLocali = [...perCantone].sort((a, b) => b[1].length - a[1].length)
  const [daElenco, setDaElenco] = useState<Cantone | null>(null)
  const [daCartina, setDaCartina] = useState<Cantone | null>(null)

  // La cartina scivola tra grande e miniatura: si misura prima del cambio e si anima dalla vecchia posizione
  const scena = useRef<HTMLElement>(null), mappa = useRef<HTMLDivElement>(null), lato = useRef<HTMLDivElement>(null)
  const prima = useRef<DOMRect | null>(null)
  const scegli = (k: Cantone | null) => {
    if (!k !== !scelto) prima.current = mappa.current?.getBoundingClientRect() ?? null
    setDaElenco(null)
    onScegli(k)
  }
  const grande = !scelto
  useLayout(() => {
    const p = prima.current, m = mappa.current
    prima.current = null
    if (!p || !m) return
    if (!grande && (scena.current?.getBoundingClientRect().top ?? 0) < 0) scena.current?.scrollIntoView({ block: 'start' })
    if (!m.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const d = m.getBoundingClientRect()
    m.animate([
      { transformOrigin: '0 0', transform: `translate(${p.left - d.left}px,${p.top - d.top}px) scale(${p.width / d.width})` },
      { transformOrigin: '0 0', transform: 'none' },
    ], { duration: 520, easing: 'cubic-bezier(.22,.8,.24,1)' })
    lato.current?.animate([{ opacity: 0.15, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' })
  }, [grande])

  const menu = (id: string, etichetta: boolean) => (
    <select id={id} aria-label={etichetta ? undefined : t.tutti} value={scelto || ''} onChange={e => scegli((e.target.value || null) as Cantone | null)}
      className="min-h-[46px] w-full min-w-0 cursor-pointer rounded-[10px] border-[1.5px] border-[#D4CEC2] bg-card px-3 font-sans text-[16px] font-semibold text-ink dark:border-line">
      <option value="">{t.tutta}</option>
      {ordine.map(x => <option key={x.k} value={x.k}>{x.nome[lang]}{quanti(x.k) ? ` (${quanti(x.k)})` : ''}</option>)}
    </select>
  )
  return (
    <section ref={scena} aria-label={t.titolo}
      className={`grid scroll-mt-28 grid-cols-1 gap-6 border-y border-line lg:scroll-mt-36 ${grande
        ? 'items-center py-6 sm:py-8 lg:grid-cols-[minmax(0,676px)_minmax(0,1fr)] lg:gap-14'
        : 'items-start pb-8 pt-5 sm:pt-7 lg:grid-cols-[minmax(0,1fr)_270px] lg:gap-12'}`}>
      <div className={grande ? 'min-w-0' : 'grid min-w-0 grid-cols-[minmax(0,1fr)_130px] items-center gap-4 lg:sticky lg:top-[150px] lg:col-start-2 lg:row-start-1 lg:grid-cols-1'}>
        <div ref={mappa} className={grande ? 'mx-auto max-w-[676px]' : 'col-start-2 row-start-1 lg:col-start-1'}>
          <CartinaSvizzera lang={lang} tinte="avorio" etichetta={t.mappa} pieni={pieni} scelto={scelto} info={info} mini={!grande}
            evidenzia={daElenco} onSopra={setDaCartina} punti={punti} onScegli={k => scegli(k === scelto ? null : k)} />
          {grande && (
            <p className="mt-2 flex items-center gap-2 font-sans text-[13px] text-corpo">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.5" className="fill-[#1f5fa8] stroke-white dark:fill-[#6fa8ff]" strokeWidth="1.5" /></svg>
              {t.segnalati}
            </p>
          )}
        </div>
        {!grande && (
          <div className="col-start-1 row-start-1 flex min-w-0 flex-col gap-2.5 lg:row-start-2">
            {menu('cantone-mini', false)}
            <button type="button" onClick={() => scegli(null)}
              className="min-h-11 rounded-[10px] border-[1.5px] border-ink px-3 font-sans text-[15px] font-semibold text-ink hover:bg-ink hover:text-white dark:hover:text-[#131313]">{t.tutta}</button>
          </div>
        )}
      </div>
      <div ref={lato} className={grande ? 'min-w-0' : 'min-w-0 lg:col-start-1 lg:row-start-1'}>
        {c ? (
          <>
            <div className="mb-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="font-cooper text-[38px] font-semibold leading-[1.1] text-ink sm:text-[46px]">{c.nome[lang]}</h2>
              {quanti(c.k) > 0 && <p aria-live="polite" className="font-sans text-[16px] text-corpo">{[conta.ristoranti && t.ristoranti(conta.ristoranti), conta.pizzerie && t.pizzerie(conta.pizzerie)].filter(Boolean).join(' · ')}</p>}
            </div>
            {!quanti(c.k) && <p aria-live="polite" className="mb-6 rounded-[10px] bg-[#EFEBE4] px-4 py-3 font-sans text-[15px] text-[#2B2B2B] dark:bg-[#2b2926] dark:text-ink">{t.vuotoLungo}</p>}
            {children}
          </>
        ) : (
          <>
            <h2 className="font-cooper text-[34px] font-semibold leading-[1.1] text-ink">{t.titolo}</h2>
            <p className="mb-4 mt-2 max-w-[44ch] font-sans text-[16px] leading-[1.5] text-corpo">{t.intro}</p>
            <ul className="border-t border-line">
              {conLocali.map(([k, l]) => (
                <li key={k}>
                  <button type="button" onClick={() => scegli(k)} onPointerEnter={e => { if (e.pointerType !== 'touch') setDaElenco(k) }} onPointerLeave={() => setDaElenco(null)}
                    className={`flex w-full items-baseline justify-between gap-3 border-b border-line py-3 pr-2 text-left transition-all ${daCartina === k || daElenco === k ? 'bg-[#EFEBE4] pl-4 dark:bg-[#2b2926]' : 'pl-2'}`}>
                    <span className="font-cooper text-[19px] font-semibold leading-6 text-ink">{datiCantone(k)?.nome[lang]}</span>
                    <span className="shrink-0 font-sans text-[14px] tabular-nums text-corpo">{t.locali(l.length)}</span>
                  </button>
                </li>
              ))}
            </ul>
            <label htmlFor="cantone-grande" className="mt-4 block font-sans text-[13px] font-semibold text-corpo">{t.tutti}</label>
            <div className="mt-1">{menu('cantone-grande', true)}</div>
          </>
        )}
      </div>
    </section>
  )
}
