'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { apriAccesso } from '@/lib/community'
import { CITTA, type Citta } from '@/lib/guida-citta'
import {
  CRITERI, SEGNALATI, SONDAGGIO, VOTI_SONDAGGIO, chiaveGuida, leggiMedie, leggiMiei, salvaVoto,
  type Criterio, type Media, type MioVoto,
} from '@/lib/guida-voti'

// Voti dei lettori nella guida dei ristoranti (Cirano, 25.11.2026): accanto a ogni locale i voti del
// Sondaggio Birra Moretti e le stelle dei membri; il bottone «Classifica: i più votati» mette in fila
// tutti i locali (selezione della redazione + segnalati dai lettori). Vota chi ha un account del
// sito: stelle 1..5 obbligatorie, poi facoltativi ambiente, cucina e menu, servizio, prezzo. Chi non
// ha fatto l'accesso vede «Accedi per votare» (modale dell'header). Dati e regole: lib/guida-voti.ts.

type TV = {
  sondaggio: (n: number) => string; membri: (n: number) => string; vota: string; tuo: string; accedi: string
  titolo: string; stelle: string; facoltativi: string; salva: string; salvo: string; grazie: string; annulla: string
  criteri: Record<Criterio, string>; classifica: string; guida: string; segnalato: string; voti: (n: number) => string
  introClassifica: (n: number) => string; nessunaCitta: string; tutte: string; errore: string; altri: string
}
export const TV: Record<Lang, TV> = {
  it: {
    sondaggio: n => `${n} ${n === 1 ? 'voto' : 'voti'} dei lettori nel sondaggio`, membri: n => `${n} ${n === 1 ? 'membro' : 'membri'}`,
    vota: 'Vota', tuo: 'Il tuo voto', accedi: 'Accedi per votare', titolo: 'Il tuo voto', stelle: 'Voto generale', facoltativi: 'Se vuoi, dai un voto anche a:',
    salva: 'Salva il voto', salvo: 'Salvo…', grazie: 'Grazie, voto salvato.', annulla: 'Chiudi',
    criteri: { ambiente: 'Ambiente', cucina: 'Cucina e menu', servizio: 'Servizio', prezzo: 'Prezzo' },
    classifica: 'Classifica: i più votati', guida: 'Torna alla guida', segnalato: 'Segnalato dai lettori', voti: n => `${n} ${n === 1 ? 'voto' : 'voti'}`,
    introClassifica: n => `I locali italiani preferiti dai lettori di tuttoItalia: i voti del sondaggio di ${n} persone e le stelle dei membri. Hai un account? Vota anche tu.`,
    nessunaCitta: 'Città non indicata', tutte: 'Tutte le città', errore: 'Voto non salvato, riprova.', altri: 'Mostra altri locali',
  },
  de: {
    sondaggio: n => `${n} ${n === 1 ? 'Stimme' : 'Stimmen'} der Leser in der Umfrage`, membri: n => `${n} ${n === 1 ? 'Mitglied' : 'Mitglieder'}`,
    vota: 'Bewerten', tuo: 'Deine Bewertung', accedi: 'Zum Bewerten anmelden', titolo: 'Deine Bewertung', stelle: 'Gesamtnote', facoltativi: 'Wenn du willst, bewerte auch:',
    salva: 'Bewertung speichern', salvo: 'Wird gespeichert…', grazie: 'Danke, Bewertung gespeichert.', annulla: 'Schliessen',
    criteri: { ambiente: 'Ambiente', cucina: 'Küche und Menü', servizio: 'Service', prezzo: 'Preis' },
    classifica: 'Rangliste: die beliebtesten', guida: 'Zurück zum Führer', segnalato: 'Von Lesern empfohlen', voti: n => `${n} ${n === 1 ? 'Stimme' : 'Stimmen'}`,
    introClassifica: n => `Die italienischen Lokale, die die Leser von tuttoItalia am liebsten haben: die Stimmen der Umfrage mit ${n} Personen und die Sterne der Mitglieder. Hast du ein Konto? Bewerte auch du.`,
    nessunaCitta: 'Ort nicht angegeben', tutte: 'Alle Orte', errore: 'Bewertung nicht gespeichert, versuche es nochmals.', altri: 'Weitere Lokale zeigen',
  },
  fr: {
    sondaggio: n => `${n} ${n === 1 ? 'voix' : 'voix'} des lecteurs dans le sondage`, membri: n => `${n} ${n === 1 ? 'membre' : 'membres'}`,
    vota: 'Voter', tuo: 'Ton vote', accedi: 'Connecte-toi pour voter', titolo: 'Ton vote', stelle: 'Note générale', facoltativi: 'Si tu veux, note aussi :',
    salva: 'Enregistrer le vote', salvo: 'Enregistrement…', grazie: 'Merci, vote enregistré.', annulla: 'Fermer',
    criteri: { ambiente: 'Ambiance', cucina: 'Cuisine et menu', servizio: 'Service', prezzo: 'Prix' },
    classifica: 'Classement : les plus votés', guida: 'Retour au guide', segnalato: 'Recommandé par les lecteurs', voti: n => `${n} voix`,
    introClassifica: n => `Les adresses italiennes préférées des lecteurs de tuttoItalia : les voix du sondage de ${n} personnes et les étoiles des membres. Tu as un compte ? Vote toi aussi.`,
    nessunaCitta: 'Ville non indiquée', tutte: 'Toutes les villes', errore: 'Vote non enregistré, réessaie.', altri: "Afficher plus d'adresses",
  },
  en: {
    sondaggio: n => `${n} ${n === 1 ? 'reader vote' : 'reader votes'} in the survey`, membri: n => `${n} ${n === 1 ? 'member' : 'members'}`,
    vota: 'Rate', tuo: 'Your rating', accedi: 'Sign in to rate', titolo: 'Your rating', stelle: 'Overall', facoltativi: 'If you like, also rate:',
    salva: 'Save rating', salvo: 'Saving…', grazie: 'Thanks, rating saved.', annulla: 'Close',
    criteri: { ambiente: 'Atmosphere', cucina: 'Food and menu', servizio: 'Service', prezzo: 'Price' },
    classifica: 'Ranking: most voted', guida: 'Back to the guide', segnalato: 'Recommended by readers', voti: n => `${n} ${n === 1 ? 'vote' : 'votes'}`,
    introClassifica: n => `The Italian places tuttoItalia readers love most: votes from a survey of ${n} people and members’ stars. Have an account? Rate them too.`,
    nessunaCitta: 'City not given', tutte: 'All cities', errore: 'Rating not saved, please try again.', altri: 'Show more places',
  },
}

function useMembro() {
  const [m, setM] = useState<Membro>(null)
  useEffect(() => {
    const agg = () => setM(leggiMembro())
    agg()
    window.addEventListener('membro', agg); window.addEventListener('storage', agg)
    return () => { window.removeEventListener('membro', agg); window.removeEventListener('storage', agg) }
  }, [])
  return m
}

type Ctx = { medie: Record<string, Media>; miei: Record<string, MioVoto>; membro: Membro; vota: (chiave: string, v: MioVoto) => Promise<boolean> }
const VotiCtx = createContext<Ctx | null>(null)
export const useVoti = () => useContext(VotiCtx)

/** Carica le medie (uguali per tutti) e, per chi ha fatto l'accesso, i propri voti. */
export function VotiProvider({ children }: { children: ReactNode }) {
  const membro = useMembro()
  const [medie, setMedie] = useState<Record<string, Media>>({})
  const [miei, setMiei] = useState<Record<string, MioVoto>>({})
  useEffect(() => { leggiMedie().then(setMedie) }, [])
  useEffect(() => { if (membro) leggiMiei(membro.token).then(setMiei); else setMiei({}) }, [membro])
  const vota = useCallback(async (chiave: string, v: MioVoto) => {
    if (!membro) return false
    const r = await salvaVoto(membro.token, chiave, v)
    if (r.status === 401) { salvaMembro(null); return false }   // token scaduto: si torna ospiti
    if (!r.ok) return false
    setMiei(m => ({ ...m, [chiave]: v }))
    leggiMedie().then(setMedie)
    return true
  }, [membro])
  const val = useMemo(() => ({ medie, miei, membro, vota }), [medie, miei, membro, vota])
  return <VotiCtx.Provider value={val}>{children}</VotiCtx.Provider>
}

/** Voti totali di un locale: persone del sondaggio + membri che hanno votato. */
export const votiTotali = (chiave: string, medie: Record<string, Media>) => (VOTI_SONDAGGIO[chiave] || 0) + (medie[chiave]?.voti || 0)

function Stelle({ n, size = 15 }: { n: number; size?: number }) {
  return (
    <span className="inline-flex text-[#C9961A]" aria-hidden="true">
      {[1, 2, 3, 4, 5].map(i => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={n >= i - 0.5 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6">
          <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z" />
        </svg>
      ))}
    </span>
  )
}

function SceltaStelle({ valore, onScegli, etichetta, grande }: { valore: number; onScegli: (n: number) => void; etichetta: string; grande?: boolean }) {
  return (
    <div role="radiogroup" aria-label={etichetta} className={`flex min-w-0 gap-0.5 ${grande ? 'w-full max-w-[230px]' : 'w-full max-w-[188px]'}`}>
      {[1, 2, 3, 4, 5].map(i => (
        <button key={i} type="button" role="radio" aria-checked={valore === i} aria-label={`${i}/5`} onClick={() => onScegli(valore === i && !grande ? 0 : i)}
          className={`${grande ? 'h-11' : 'h-9'} flex min-w-0 flex-1 items-center justify-center rounded-lg text-[#C9961A] hover:bg-[#C9961A]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C9961A]`}>
          <svg className="max-w-full shrink" width={grande ? 30 : 22} height={grande ? 30 : 22} viewBox="0 0 24 24" fill={valore >= i ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6">
            <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z" />
          </svg>
        </button>
      ))}
    </div>
  )
}

function PannelloVoto({ chiave, nome, lang, chiudi }: { chiave: string; nome: string; lang: Lang; chiudi: () => void }) {
  const t = TV[lang], v = useVoti()!
  const mio = v.miei[chiave]
  const [stelle, setStelle] = useState(mio?.stelle || 0)
  const [crit, setCrit] = useState<Partial<Record<Criterio, number>>>(() => Object.fromEntries(CRITERI.map(c => [c, mio?.[c] || 0])))
  const [stato, setStato] = useState<'' | 'salvo' | 'ok' | 'errore'>('')
  async function salva() {
    if (!stelle) return
    setStato('salvo')
    const voto: MioVoto = { stelle, ...Object.fromEntries(CRITERI.map(c => [c, crit[c] || null])) }
    setStato((await v.vota(chiave, voto)) ? 'ok' : 'errore')
  }
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-line bg-card p-3.5 text-ink">
      <p className="font-cooper text-[17px] font-semibold">{t.titolo}: {nome}</p>
      <div>
        <p className="font-sans text-[13px] font-semibold text-corpo">{t.stelle}</p>
        <SceltaStelle grande valore={stelle} onScegli={setStelle} etichetta={t.stelle} />
      </div>
      <p className="font-sans text-[13px] text-corpo">{t.facoltativi}</p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,190px),1fr))] gap-x-5 gap-y-1.5">
        {CRITERI.map(c => (
          <div key={c} className="flex min-w-0 flex-wrap items-center justify-between gap-x-3">
            <span className="font-sans text-[14px]">{t.criteri[c]}</span>
            <SceltaStelle valore={crit[c] || 0} onScegli={n => setCrit(x => ({ ...x, [c]: n }))} etichetta={t.criteri[c]} />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={salva} disabled={!stelle || stato === 'salvo'}
          className="min-h-10 rounded-[10px] bg-[#3B2F1C] px-4 font-sans text-[14px] font-bold text-white disabled:opacity-50 dark:bg-[#DCCBB4] dark:text-[#2a2115]">{stato === 'salvo' ? t.salvo : t.salva}</button>
        <button type="button" onClick={chiudi} className="min-h-10 rounded-[10px] border border-line px-3.5 font-sans text-[14px] font-semibold text-ink hover:border-ink">{t.annulla}</button>
        {stato === 'ok' && <span role="status" className="font-sans text-[14px] font-semibold text-[#0B5A30] dark:text-[#7fd1a2]">{t.grazie}</span>}
        {stato === 'errore' && <span role="alert" className="font-sans text-[14px] font-semibold text-primary">{t.errore}</span>}
      </div>
    </div>
  )
}

/** Riga dei voti di un locale, con il bottone per votare. Fuori da VotiProvider non mostra nulla. */
export function VotiLocale({ chiave, nome, lang }: { chiave: string; nome: string; lang: Lang }) {
  const v = useVoti()
  const [apri, setApri] = useState(false)
  if (!v) return null
  const t = TV[lang]
  const sond = VOTI_SONDAGGIO[chiave] || 0
  const m = v.medie[chiave]
  const mio = v.miei[chiave]
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-sans text-[13.5px] text-corpo">
        {m?.stelle != null && m.voti > 0 && (
          <span className="inline-flex items-center gap-1.5 text-ink"><Stelle n={m.stelle} /><b className="tabular-nums">{m.stelle.toFixed(1)}</b><span className="text-corpo">({t.membri(m.voti)})</span></span>
        )}
        {sond > 0 && <span>{t.sondaggio(sond)}</span>}
        <button type="button" aria-expanded={apri}
          onClick={() => (v.membro ? setApri(a => !a) : apriAccesso('login', { tipo: 'servizio', s: 'voto' }))}
          className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#C9961A]/60 px-3 font-sans text-[13.5px] font-bold text-ink hover:border-[#C9961A]">
          <svg width="15" height="15" viewBox="0 0 24 24" fill={mio ? '#C9961A' : 'none'} stroke="#C9961A" strokeWidth="1.8" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z" /></svg>
          {v.membro ? (mio ? `${t.tuo}: ${mio.stelle}/5` : t.vota) : t.accedi}
        </button>
      </div>
      {apri && v.membro && <PannelloVoto chiave={chiave} nome={nome} lang={lang} chiudi={() => setApri(false)} />}
    </div>
  )
}

type Riga = { chiave: string; nome: string; citta: string | null; indirizzo?: string; guida: boolean; tipo?: 'ristoranti' | 'pizzerie' }
const NOME_AREA = (area: Citta, lang: Lang) => CITTA.find(c => c.k === area)?.nome[lang] || area

/** Tutti i locali (redazione + segnalati dai lettori) in fila per voti. */
export function ClassificaLettori({ lang, guida }: { lang: Lang; guida: { area: Citta; nome: string; tipo: 'ristoranti' | 'pizzerie' }[] }) {
  const t = TV[lang], v = useVoti()
  const [quanti, setQuanti] = useState(30)
  const [citta, setCitta] = useState('')
  const righe = useMemo(() => {
    const medie = v?.medie || {}
    const tutte: Riga[] = [
      ...guida.map(g => ({ chiave: chiaveGuida(g.area, g.nome), nome: g.nome, citta: NOME_AREA(g.area, lang), guida: true, tipo: g.tipo })),
      ...SEGNALATI.map(s => ({ chiave: s.chiave, nome: s.nome, citta: s.citta, indirizzo: s.indirizzo, guida: false })),
    ]
    return tutte.map(r => ({ ...r, tot: votiTotali(r.chiave, medie), media: medie[r.chiave]?.stelle ?? null }))
      .filter(r => r.tot > 0 || r.guida)
      .sort((a, b) => b.tot - a.tot || (b.media ?? 0) - (a.media ?? 0) || a.nome.localeCompare(b.nome))
  }, [v?.medie, guida, lang])
  const elencoCitta = useMemo(() => [...new Set(righe.map(r => r.citta).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b)), [righe])
  const visibili = citta ? righe.filter(r => r.citta === citta) : righe
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b-[1.5px] border-black pb-3 dark:border-white/40">
        <h2 className="font-cooper text-[28px] font-semibold leading-tight text-ink sm:text-[32px]">{t.classifica}</h2>
        <label className="font-sans text-[14px] text-corpo">
          <span className="sr-only">{t.tutte}</span>
          <select value={citta} onChange={e => { setCitta(e.target.value); setQuanti(30) }}
            className="min-h-10 max-w-[70vw] rounded-[10px] border border-line bg-card px-2.5 font-sans text-[15px] text-ink">
            <option value="">{t.tutte}</option>
            {elencoCitta.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <p className="max-w-[70ch] font-sans text-[15px] leading-[1.55] text-corpo">{t.introClassifica(SONDAGGIO.persone)}</p>
      <ol className="flex flex-col divide-y divide-line rounded-[18px] border border-line bg-card">
        {visibili.slice(0, quanti).map((r, i) => (
          <li key={r.chiave} className="flex flex-col gap-2 px-4 py-3.5 sm:px-5">
            <div className="flex items-start gap-3">
              <span className="w-8 shrink-0 font-cooper text-[22px] font-bold leading-7 tabular-nums text-primary">{righe.indexOf(r) + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="font-cooper text-[19px] font-semibold leading-7 text-ink">{r.nome}</p>
                <p className="font-sans text-[13px] text-corpo">
                  {r.indirizzo ? `${r.indirizzo}, ${r.citta}` : r.citta || t.nessunaCitta}
                  {' · '}
                  {r.guida
                    ? <span className="font-semibold text-[#0B5A30] dark:text-[#7fd1a2]">tuttoItalia</span>
                    : <span>{t.segnalato}</span>}
                </p>
              </div>
              <span className="shrink-0 text-right font-sans text-[14px] font-bold tabular-nums text-ink">{t.voti(r.tot)}</span>
            </div>
            <div className="pl-11"><VotiLocale chiave={r.chiave} nome={r.nome} lang={lang} /></div>
          </li>
        ))}
      </ol>
      {visibili.length > quanti && (
        <button type="button" onClick={() => setQuanti(q => q + 30)}
          className="min-h-11 self-start rounded-[10px] border-[1.5px] border-line px-5 font-sans text-[15px] font-semibold text-ink hover:border-ink">{t.altri}</button>
      )}
      <p className="font-sans text-[13px] text-corpo">{SONDAGGIO.fonte}</p>
    </section>
  )
}
