'use client'

import { useEffect, useMemo, useState } from 'react'
import { type Cantone, cantoneDi, datiCantone } from '@/lib/cartina-svizzera'
import { NOME_GUIDA } from '@/lib/guida-citta'
import type { Lang } from '@/lib/i18n'
import { usePosizioneLettore, type PosLettore } from './posizione-lettore'
import CartinaGuida from './CartinaGuida'
import LocaliLettori, { LETTORI } from './LocaliLettori'
import { STILE_GUIDA } from './guida-stile'
import { ClassificaLettori, TV, VotiProvider } from './VotiGuida'
import {
  BarraGuida, BottoneClassifica, CITTA, DISPONIBILI, GUIDE_CITTA, LONTANO_KM, ListaLocali, PASSO, RigaPosizione, SS_RICERCA, T, TITOLO_CITTA, TUTTI,
  distanza, idLocale, nomePos, partenza, piuVicini, zurigo, type Citta, type LocaleVicino, type Posizione,
} from './RistorantiCitta'

const CL: Record<Lang, { nessuno: string; trovati: (n: number) => string }> = {
  it: { nessuno: 'Nessun locale con questo nome.', trovati: n => (n === 1 ? '1 locale trovato' : `${n} locali trovati`) },
  de: { nessuno: 'Kein Lokal mit diesem Namen.', trovati: n => (n === 1 ? '1 Lokal gefunden' : `${n} Lokale gefunden`) },
  fr: { nessuno: 'Aucune adresse avec ce nom.', trovati: n => (n === 1 ? '1 adresse trouvée' : `${n} adresses trouvées`) },
  en: { nessuno: 'No place with this name.', trovati: n => (n === 1 ? '1 place found' : `${n} places found`) },
}

// Pagina della guida ristoranti (generale e delle citta). Sta in un file suo perche' la cartina con i
// confini dei cantoni pesa: il riquadro delle rubriche (RistorantiVicini) usa solo RistorantiCitta.
export default function GuidaRistoranti({ lang, citta, slug, titolo }: { lang: Lang; citta?: Citta; slug?: string; titolo?: string }) {
  const fissa = CITTA.find(c => c.k === citta)
  const iniziale: PosLettore = fissa ? { c: fissa.c, nome: fissa.nome[lang], fonte: 'predefinita' } : zurigo(lang)
  // Il consenso alla posizione si chiede solo quando il lettore tocca «Vicino a me» (27.10.2026):
  // all'apertura si usa il dispositivo solo se il permesso c'era gia'.
  const p = usePosizioneLettore(lang, iniziale, false, partenza, !!fissa)
  const [tipo, setTipo] = useState<'tutti' | 'ristoranti' | 'pizzerie'>('tutti')
  const [quanti, setQuanti] = useState(PASSO)
  // «Classifica: i più votati» (25.11.2026): al posto degli elenchi per distanza, tutti i locali in fila per voti
  const [classifica, setClassifica] = useState(false)
  // Cartina (solo guida generale): il cantone scelto vale finche' non si cerca un altro luogo nella barra
  const [cantone, setCantone] = useState<Cantone | null>(null)
  // Ricerca appena fatta (CAP, localita, citta del menu o «Vicino a me», Cirano 25.11.2026): la cartina va in
  // miniatura come con un cantone, con in rosso il cantone del luogo cercato, e l'elenco prende il suo posto
  const [ricerca, setRicerca] = useState(false)
  // «Cerca locale» (Cirano, 11.12.2026): per nome o localita, i locali trovati al posto dell'elenco
  const [nome, setNome] = useState('')
  useEffect(() => {
    if (fissa) return
    try { if (sessionStorage.getItem(SS_RICERCA)) { sessionStorage.removeItem(SS_RICERCA); setRicerca(true) } } catch { /* storage non disponibile */ }
  }, [fissa])
  // Link della Ricerca del sito a un locale (#locale-…, Cirano 11.12.2026): allunga l'elenco fino a lui e ci scorre
  useEffect(() => {
    const h = decodeURIComponent(window.location.hash.slice(1))
    if (!h.startsWith('locale-')) return
    const pos = Math.max(...(['ristoranti', 'pizzerie'] as const).map(tp => piuVicini(iniziale.c, tp).findIndex(l => idLocale(l) === h)))
    if (pos >= PASSO) setQuanti(pos + 1)
    // al centro: in alto la barra fissa la copriva; ripetuto perche' cartina e foto spostano la pagina mentre caricano
    const vai = () => document.getElementById(h)?.scrollIntoView({ block: 'center' })
    for (const ms of [50, 600, 1500]) setTimeout(vai, ms)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const perCantone = useMemo(() => {
    const m = new Map<Cantone, LocaleVicino[]>()
    if (fissa) return m
    for (const l of TUTTI) {
      const k = Number.isFinite(l.lat) && Number.isFinite(l.lon) ? cantoneDi([l.lat!, l.lon!]) : null
      if (k) m.set(k, [...(m.get(k) || []), l])
    }
    return m
  }, [fissa])
  const totali = useMemo(() => {
    const m = new Map<Cantone, number>([...perCantone].map(([k, l]) => [k, l.length]))
    if (!fissa) for (const l of LETTORI) m.set(l.cantone, (m.get(l.cantone) || 0) + 1)
    return m
  }, [perCantone, fissa])
  if (!DISPONIBILI.length) return null
  const t = T[lang]
  const suoi = cantone ? perCantone.get(cantone) : undefined
  const suoiId = suoi && new Set(suoi.map(idLocale))
  // Cantone con soli locali dei lettori: niente elenchi della redazione
  const soloLettori = !!cantone && !suoi && totali.has(cantone)
  // Cantone senza locali: i piu' vicini al capoluogo
  const da = cantone && !suoi ? datiCantone(cantone)!.c : p.pos.c
  const scelti = (tp: LocaleVicino['tipo']) => (soloLettori ? [] : piuVicini(da, tp).filter(l => !suoiId || suoiId.has(idLocale(l))))
  const r = scelti('ristoranti'), pz = scelti('pizzerie')
  const mostra = suoi ? suoi.length : cantone ? 3 : quanti
  const cercato = (si: boolean) => { setCantone(null); setClassifica(false); setQuanti(PASSO); setRicerca(si) }
  const zona = ricerca && !cantone ? cantoneDi(p.pos.c) : null
  const barra: Posizione = {
    ...p,
    scegli: l => { cercato(true); p.scegli(l) },
    scegliTesto: async x => { const ok = await p.scegliTesto(x); if (ok) cercato(true); return ok },
    usaDispositivo: async () => { const ok = await p.usaDispositivo(); if (ok) cercato(true); return ok },
    automatica: () => { cercato(false); p.automatica() },
  }
  const tot = tipo === 'ristoranti' ? r.length : tipo === 'pizzerie' ? pz.length : Math.max(r.length, pz.length)
  const vicino = Math.min(r[0]?.km ?? Infinity, pz[0]?.km ?? Infinity)

  const vediR = tipo !== 'pizzerie' && r.length > 0, vediP = tipo !== 'ristoranti' && pz.length > 0
  // Ristoranti a sinistra, pizzerie a destra; con un solo elenco le schede prendono le due colonne
  const elenco = (
    <div className="flex min-w-0 flex-col gap-5">
      <div className={`gg-elenchi ${vediR && vediP ? 'gg-due' : ''}`}>
        {vediR && <ListaLocali titolo={t.ristoranti} sotto={cantone ? '' : t.vicini(Math.min(quanti, r.length))} locali={r.slice(0, mostra)} lang={lang} largo={!vediP} />}
        {vediP && <ListaLocali titolo={t.pizzerie} sotto={cantone ? '' : t.vicine(Math.min(quanti, pz.length))} locali={pz.slice(0, mostra)} lang={lang} largo={!vediR} />}
      </div>
      {!cantone && mostra < tot && (
        <button type="button" onClick={() => setQuanti(q => q + PASSO)}
          className="min-h-11 self-start rounded-[10px] border-[1.5px] border-line px-5 font-sans text-[15px] font-semibold text-ink hover:border-ink">{t.altri}</button>
      )}
    </div>
  )

  const avviso = !cantone && p.pronta && Number.isFinite(vicino) && vicino > LONTANO_KM && (
    <p className="mb-3.5 rounded-xl bg-[#FFF4D6] dark:bg-[#e5c07b]/10 px-4 py-3 font-sans text-[14px] leading-[1.5] text-[#17140F] dark:text-ink">{t.lontano(distanza(vicino), nomePos(p.pos, lang))}</p>
  )
  // I lettori non dicono se e' un ristorante o una pizzeria: con un filtro attivo restano solo dove non c'e' altro
  const conLettori = !fissa && (tipo === 'tutti' || soloLettori)
  const tuttiLocali = (
    <div className="flex min-w-0 flex-col gap-7">
      {(vediR || vediP) && elenco}
      {conLettori && <LocaliLettori key={cantone || 'vicini'} lang={lang} cantone={cantone} da={da} />}
    </div>
  )
  const piano = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const q = piano(nome.trim())
  const trovati = q.length >= 2 ? TUTTI.filter(l => piano(`${l.nome} ${l.localita}`).includes(q)) : null
  const risultati = trovati && (
    trovati.length
      ? <div className="gg-elenchi"><ListaLocali titolo={CL[lang].trovati(trovati.length)} sotto="" locali={trovati.slice(0, 40)} lang={lang} largo /></div>
      : <p aria-live="polite" className="rounded-[10px] bg-[#F3EFE8] px-3.5 py-2.5 font-sans text-[14px] text-[#2B2B2B] dark:bg-[#2b2926] dark:text-ink">{CL[lang].nessuno}</p>
  )
  const testata = <BarraGuida lang={lang} p={barra} titolo={titolo || NOME_GUIDA} citta={citta} slug={slug} tipo={tipo} setTipo={setTipo} nome={fissa ? undefined : { testo: nome, onTesto: v => { setNome(v); setCantone(null); setClassifica(false); setRicerca(false) }, trovati }} />
  const bottone = <BottoneClassifica attiva={classifica} onCambia={() => setClassifica(c => !c)} testo={classifica ? TV[lang].guida : TV[lang].classifica} />
  const lettori = <ClassificaLettori lang={lang} guida={TUTTI.filter(l => !fissa || l.area === fissa.k)} />

  return (
    <VotiProvider>
    <style dangerouslySetInnerHTML={{ __html: STILE_GUIDA }} />
    <div className="container-tt flex flex-col gap-4 pb-12">
      {fissa ? (
        <>
          <div className="gg gg-riga">{testata}</div>
          <div className="gg flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5">
            <div className="min-w-0 flex-[1_1_420px]"><RigaPosizione lang={lang} p={p} /></div>
            {bottone}
          </div>
          {classifica ? lettori : elenco}
        </>
      ) : (
        <>
          <CartinaGuida lang={lang} perCantone={perCantone} totali={totali} scelto={cantone} classifica={classifica} barra={testata} bottoneClassifica={bottone}
            conta={{ ristoranti: vediR ? r.length : 0, pizzerie: vediP ? pz.length : 0, lettori: conLettori && cantone ? LETTORI.filter(l => l.cantone === cantone).length : 0 }}
            ricerca={trovati ? { nome: `«${nome.trim()}»`, zona: null } : ricerca && !cantone ? { nome: nomePos(p.pos, lang), zona } : null}
            onScegli={k => { setNome(''); setCantone(k); setClassifica(false); setRicerca(false); setQuanti(PASSO) }}>
            {trovati ? risultati : classifica ? lettori : cantone ? tuttiLocali : ricerca && <>{avviso}{tuttiLocali}</>}
          </CartinaGuida>
          <RigaPosizione lang={lang} p={p} />
        </>
      )}

      {!classifica && !ricerca && avviso}

      {!fissa && !trovati && !classifica && !cantone && !ricerca && <div className="gg">{tuttiLocali}</div>}

      {slug && (
        <nav aria-label={GUIDE_CITTA[lang]} className="flex flex-col gap-3 border-t border-line pt-5">
          <h2 className="font-cooper text-[20px] font-semibold text-ink">{GUIDE_CITTA[lang]}</h2>
          <ul className="flex flex-wrap gap-2">
            {DISPONIBILI.map(c => (
              <li key={c.k}>
                <a href={`/rubrica/${slug}/guida/${c.k}`} aria-current={c.k === citta ? 'page' : undefined}
                  className={`inline-flex min-h-10 items-center rounded-full border-[1.5px] px-3.5 font-sans text-[14px] font-semibold ${c.k === citta ? 'border-[#3B2F1C] bg-[#3B2F1C] text-white dark:border-[#DCCBB4] dark:bg-[#DCCBB4] dark:text-[#2a2115]' : 'border-line text-ink hover:border-ink'}`}>
                  {TITOLO_CITTA[lang](c.a[lang])}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <p className="border-t border-line pt-5 font-sans text-[14px] leading-[1.6] text-corpo">{t.nota}</p>
    </div>
    </VotiProvider>
  )
}
