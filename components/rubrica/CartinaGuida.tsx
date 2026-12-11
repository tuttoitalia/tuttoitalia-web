'use client'

import CampoScelta from '@/components/CampoScelta'
import { type ReactNode, useLayoutEffect, useEffect, useMemo, useRef, useState } from 'react'
import CartinaSvizzera from '@/components/CartinaSvizzera'
import { CANTONI, type Cantone, datiCantone } from '@/lib/cartina-svizzera'
import type { Lang } from '@/lib/i18n'
import type { LocaleVicino } from './RistorantiCitta'

// Cornice della guida ristoranti (Cirano, 25.11.2026, stile in guida-stile.ts): cartina a sinistra e colonna con
// titolo e ricerca (barra), classifica e cantoni. Con un cantone scelto, una ricerca o la classifica dei lettori la
// cartina scivola a destra in miniatura (resta cliccabile e segue lo scorrimento) e l'elenco (children) prende
// il suo posto. Dove la guida non ha ancora locali si vedono i piu' vicini al capoluogo. I puntini dei locali
// segnalati dai lettori sono stati tolti: si leggono in «Classifica: i più votati».
const T: Record<Lang, {
  titolo: string; tutti: string; tutta: string; locali: (n: number) => string; vuoto: string; vuotoLungo: string
  ristoranti: (n: number) => string; pizzerie: (n: number) => string; lettori: (n: number) => string; soloLettori: string; mappa: string
}> = {
  it: { titolo: 'Scegli il cantone', tutti: 'Tutti i cantoni', tutta: 'Tutta la Svizzera', locali: n => (n === 1 ? '1 locale' : `${n} locali`), vuoto: 'Vedi i più vicini', vuotoLungo: 'La guida non ha ancora locali in questo cantone. Ecco i più vicini al capoluogo.', ristoranti: n => (n === 1 ? '1 ristorante' : `${n} ristoranti`), pizzerie: n => (n === 1 ? '1 pizzeria' : `${n} pizzerie`), lettori: n => (n === 1 ? '1 segnalato dai lettori' : `${n} segnalati dai lettori`), soloLettori: 'La selezione della redazione non ha ancora locali in questo cantone. Ecco quelli segnalati dai lettori.', mappa: 'Cartina dei cantoni svizzeri' },
  de: { titolo: 'Wähle den Kanton', tutti: 'Alle Kantone', tutta: 'Ganze Schweiz', locali: n => (n === 1 ? '1 Lokal' : `${n} Lokale`), vuoto: 'Die nächsten ansehen', vuotoLungo: 'Der Führer hat in diesem Kanton noch keine Lokale. Hier sind die nächsten rund um den Hauptort.', ristoranti: n => (n === 1 ? '1 Restaurant' : `${n} Restaurants`), pizzerie: n => (n === 1 ? '1 Pizzeria' : `${n} Pizzerien`), lettori: n => `${n} von Lesern empfohlen`, soloLettori: 'Die Auswahl der Redaktion hat in diesem Kanton noch keine Lokale. Hier sind die von den Lesern empfohlenen.', mappa: 'Karte der Schweizer Kantone' },
  fr: { titolo: 'Choisis le canton', tutti: 'Tous les cantons', tutta: 'Toute la Suisse', locali: n => (n === 1 ? '1 adresse' : `${n} adresses`), vuoto: 'Voir les plus proches', vuotoLungo: "Le guide n'a pas encore d'adresses dans ce canton. Voici les plus proches du chef-lieu.", ristoranti: n => (n === 1 ? '1 restaurant' : `${n} restaurants`), pizzerie: n => (n === 1 ? '1 pizzeria' : `${n} pizzerias`), lettori: n => (n === 1 ? '1 recommandé par les lecteurs' : `${n} recommandés par les lecteurs`), soloLettori: "La sélection de la rédaction n'a pas encore d'adresses dans ce canton. Voici celles des lecteurs.", mappa: 'Carte des cantons suisses' },
  en: { titolo: 'Choose the canton', tutti: 'All cantons', tutta: 'All of Switzerland', locali: n => (n === 1 ? '1 place' : `${n} places`), vuoto: 'See the nearest', vuotoLungo: 'The guide has no places in this canton yet. Here are the nearest ones to its capital.', ristoranti: n => (n === 1 ? '1 restaurant' : `${n} restaurants`), pizzerie: n => (n === 1 ? '1 pizzeria' : `${n} pizzerias`), lettori: n => `${n} recommended by readers`, soloLettori: 'The editors’ selection has no places in this canton yet. Here are the ones recommended by readers.', mappa: 'Map of the Swiss cantons' },
}
const useLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

export default function CartinaGuida({ lang, perCantone, totali, scelto, conta, onScegli, barra, classifica, ricerca, bottoneClassifica, cercaLocale, children }: {
  lang: Lang
  /** Selezione della redazione */
  perCantone: Map<Cantone, LocaleVicino[]>
  /** Tutti i locali: redazione e segnalati dai lettori */
  totali: Map<Cantone, number>
  scelto: Cantone | null
  /** Ristoranti e pizzerie in elenco con il filtro attuale */
  conta: { ristoranti: number; pizzerie: number; lettori: number }
  onScegli: (k: Cantone | null) => void
  /** Titolo, ricerca e filtri (BarraGuida) */
  barra: ReactNode
  /** Classifica dei lettori aperta: al posto dell'elenco c'e' children */
  classifica: boolean
  /** Luogo appena cercato e il suo cantone (null = fuori dalla Svizzera): cartina in miniatura, zona in rosso */
  ricerca: { nome: string; zona: Cantone | null } | null
  bottoneClassifica: ReactNode
  /** Campo «Cerca locale» (Cirano, 11.12.2026) */
  cercaLocale?: ReactNode
  /** Elenco dei locali del cantone scelto, o la classifica */
  children?: ReactNode
}) {
  const t = T[lang]
  const c = classifica ? undefined : datiCantone(scelto)
  const pieni = useMemo(() => new Set(totali.keys()), [totali])
  const quanti = (k: Cantone) => totali.get(k) || 0
  const info = (k: Cantone) => (quanti(k) ? t.locali(quanti(k)) : t.vuoto)
  const ordine = [...CANTONI].sort((a, b) => a.nome[lang].localeCompare(b.nome[lang], lang))
  // In colonna i primi otto, gli altri sulla cartina e nel menu
  const conLocali = [...totali].sort((a, b) => b[1] - a[1]).slice(0, 8)
  const [daElenco, setDaElenco] = useState<Cantone | null>(null)
  const [daCartina, setDaCartina] = useState<Cantone | null>(null)

  // La cartina scivola tra grande e miniatura: a ogni disegno si ricorda dov'era, al cambio si anima da li'
  const cornice = useRef<HTMLDivElement>(null), mappa = useRef<HTMLDivElement>(null), lato = useRef<HTMLDivElement>(null)
  const prima = useRef<DOMRect | null>(null)
  const ultima = useRef<{ left: number; top: number; width: number } | null>(null)   // dall'ultimo disegno, in coordinate della pagina
  const ricorda = () => { prima.current = mappa.current?.getBoundingClientRect() ?? null }
  const scegli = (k: Cantone | null) => { ricorda(); setDaElenco(null); onScegli(k) }
  const grande = !scelto && !classifica && !ricerca
  const rossa = classifica ? null : scelto ?? ricerca?.zona ?? null
  useLayout(() => {
    const m = mappa.current, u = ultima.current
    // La ricerca arriva dalla barra e non passa da ricorda(): si parte dall'ultima posizione disegnata
    const p = prima.current ?? (u && { left: u.left, top: u.top - window.scrollY, width: u.width })
    prima.current = null
    if (!p || !m) return
    if (!grande && (cornice.current?.getBoundingClientRect().top ?? 0) < 0) cornice.current?.scrollIntoView({ block: 'start' })
    const d = m.getBoundingClientRect()
    if (!m.animate || Math.abs(d.width - p.width) < 4 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    m.animate([
      { transformOrigin: '0 0', transform: `translate(${p.left - d.left}px,${p.top - d.top}px) scale(${p.width / d.width})` },
      { transformOrigin: '0 0', transform: 'none' },
    ], { duration: 520, easing: 'cubic-bezier(.22,.8,.24,1)' })
    lato.current?.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' })
  }, [grande])
  useLayout(() => {
    const d = mappa.current?.getBoundingClientRect()
    if (d) ultima.current = { left: d.left, top: d.top + window.scrollY, width: mappa.current!.offsetWidth }
  })

  const menu = (id: string, prima: string) => (
    <CampoScelta id={id} ariaLabel={t.tutti} contenitore="gg-scelta" className="gg-menu font-sans" placeholder={prima} valore={classifica ? '' : scelto || ''} onScegli={v => scegli((v || null) as Cantone | null)} voci={ordine.map(x => ({ id: x.k, nome: `${x.nome[lang]}${quanti(x.k) ? ` (${quanti(x.k)})` : ''}` }))} />
  )
  return (
    <div className={`gg ${grande ? '' : 'gg-ridotta'}`}>
      <section ref={cornice} aria-label={t.titolo} className="gg-cornice">
        {barra}
        <div className="gg-mappa">
          <div ref={mappa}>
            <CartinaSvizzera lang={lang} tinte="avorio" etichetta={t.mappa} pieni={pieni} scelto={rossa} info={info} mini={!grande}
              evidenzia={daElenco} onSopra={setDaCartina} onScegli={k => scegli(k === scelto && !classifica ? null : k)} />
          </div>
          {!grande && (
            <div className="gg-comandi">
              {cercaLocale}
              {menu('cantone-mini', ricerca ? t.tutti : t.tutta)}
              <button type="button" onClick={() => scegli(null)} className="gg-btn font-sans">{t.tutta}</button>
              <div className="grid" onClickCapture={ricorda}>{bottoneClassifica}</div>
            </div>
          )}
        </div>
        <div ref={lato} className="gg-lato">
          {classifica ? children : c ? (
            <>
              <div className="mb-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <h2 className="font-cooper text-[34px] font-semibold leading-[1.1] text-ink">{c.nome[lang]}</h2>
                {quanti(c.k) > 0 && <p aria-live="polite" className="font-sans text-[15px] text-corpo">{[conta.ristoranti && t.ristoranti(conta.ristoranti), conta.pizzerie && t.pizzerie(conta.pizzerie), conta.lettori && t.lettori(conta.lettori)].filter(Boolean).join(' · ')}</p>}
              </div>
              {quanti(c.k) > 0 && !perCantone.has(c.k) && <p className="mb-3.5 rounded-[10px] bg-[#F3EFE8] px-3.5 py-2.5 font-sans text-[14px] text-[#2B2B2B] dark:bg-[#2b2926] dark:text-ink">{t.soloLettori}</p>}
              {!quanti(c.k) && <p aria-live="polite" className="mb-3.5 rounded-[10px] bg-[#F3EFE8] px-3.5 py-2.5 font-sans text-[14px] text-[#2B2B2B] dark:bg-[#2b2926] dark:text-ink">{t.vuotoLungo}</p>}
              {children}
            </>
          ) : ricerca ? (
            <>
              <div className="mb-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <h2 className="min-w-0 font-cooper text-[34px] font-semibold leading-[1.1] text-ink [overflow-wrap:anywhere]">{ricerca.nome}</h2>
                {ricerca.zona && datiCantone(ricerca.zona)?.nome[lang] !== ricerca.nome && <p aria-live="polite" className="font-sans text-[15px] text-corpo">{datiCantone(ricerca.zona)?.nome[lang]}</p>}
              </div>
              {children}
            </>
          ) : (
            <>
              <h2 className="font-cooper text-[24px] font-semibold leading-[1.1] text-ink">{t.titolo}</h2>
              <div className="gg-azioni">
                <span className="contents" onClickCapture={ricorda}>{bottoneClassifica}</span>
                {menu('cantone-grande', t.tutti)}
              </div>
              {cercaLocale}
              <ul className="gg-voci font-sans">
                {conLocali.map(([k, l]) => (
                  <li key={k}>
                    <button type="button" onClick={() => scegli(k)} onPointerEnter={e => { if (e.pointerType !== 'touch') setDaElenco(k) }} onPointerLeave={() => setDaElenco(null)}
                      className={daCartina === k || daElenco === k ? 'gg-on' : undefined}>
                      <b className="font-cooper">{datiCantone(k)?.nome[lang]}</b>
                      <span>{t.locali(l)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
