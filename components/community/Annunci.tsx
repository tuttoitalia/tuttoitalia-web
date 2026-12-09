'use client'

import CampoScelta, { Tendina } from '@/components/CampoScelta'
import { useCallback, useEffect, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { HOME_HREF } from '@/lib/i18n'
import { leggiMembro, type Membro } from '@/lib/membro'
import { api, apriAccesso, caricaFoto, formatPrezzo, dataBreve, CANTONI, REGIONI_IT } from '@/lib/community'
import VerificaInline, { useIdentita, identitaPronta } from './VerificaInline'
import { CampoSuggerito } from './CampiProfilo'
import { cercaCitta, regioneItalia, type LuogoTrovato } from '@/lib/luoghi'
import { TC, type TipoAnnuncio, type TestiCommunity } from '@/lib/community-testi'
import { TV, type TestiVetrina } from '@/lib/annunci-vetrina-testi'
import { TP } from '@/lib/promozione-testi'
import CercoLavoro from '@/components/lavoro/CercoLavoro'
import { CartinaRegioni, CartinaZoom, CartinaContesto, chiaveRegione, useCoordinate } from '@/components/community/CartinaItalia'

export type Annuncio = {
  id: string; tipo: TipoAnnuncio; titolo: string; descrizione?: string; categoria: string
  prezzo: number | null; valuta: string; prezzo_unita: string | null; paese: string; regione: string | null; localita: string | null
  dettagli: Record<string, string | number>; foto: string[]; pubblicato_at: string | null
  autore?: string | null; email?: string | null; telefono?: string | null; mio?: boolean; visite?: number
  evidenza?: boolean; stato?: string; nota_moderazione?: string | null; scade_at?: string | null; mostra_email?: boolean
}

// campi extra per tipo (le chiavi coincidono con l'API)
const CAMPI: Record<TipoAnnuncio, { k: string; tipo: 'testo' | 'numero' | 'scelta'; opz?: string }[]> = {
  // il tipo lavoro qui è solo "cerco lavoro": le offerte delle aziende stanno nella bacheca /lavoro
  lavoro: [{ k: 'contratto', tipo: 'scelta', opz: 'contratto' }, { k: 'percentuale', tipo: 'testo' }, { k: 'lingue', tipo: 'testo' }],
  mercatino: [{ k: 'condizione', tipo: 'scelta', opz: 'condizione' }],
  immobiliare: [{ k: 'tipologia', tipo: 'scelta', opz: 'tipologia' }, { k: 'locali', tipo: 'numero' }, { k: 'mq', tipo: 'numero' }],
  casa_vacanza: [{ k: 'tipologia', tipo: 'scelta', opz: 'tipologia' }, { k: 'ospiti', tipo: 'numero' }, { k: 'camere', tipo: 'numero' }, { k: 'servizi', tipo: 'testo' }],
}
const TIPOLOGIE: Record<string, string[]> = {
  immobiliare: ['appartamento', 'casa', 'villa', 'rustico', 'terreno', 'locale'],
  casa_vacanza: ['appartamento', 'casa', 'villa', 'trullo', 'rustico', 'camera'],
}
const UNITA: Record<TipoAnnuncio, string[]> = { lavoro: ['mese', 'ora', 'anno'], mercatino: ['totale'], immobiliare: ['totale', 'mese'], casa_vacanza: ['notte', 'settimana'] }
const LABEL_CAMPO: Record<string, keyof TestiCommunity['dettagli']> = {
  offro_cerco: 'offroCerco', azienda: 'azienda', contratto: 'contratto', percentuale: 'percentuale', lingue: 'lingue', condizione: 'condizione',
  tipologia: 'tipologia', locali: 'locali', mq: 'mq', ospiti: 'ospiti', camere: 'camere', servizi: 'servizi',
}

export const campo = 'w-full rounded-xl border border-line bg-card px-3 py-2 font-sans text-[15px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'
export const btnPieno = 'inline-flex items-center justify-center rounded-full bg-primary text-white font-cooper font-semibold text-[14px] px-5 py-2.5 hover:bg-primary/90 transition-colors disabled:opacity-50'
export const btnVuoto = 'inline-flex items-center justify-center rounded-full border border-line text-ink font-cooper font-semibold text-[14px] px-5 py-2.5 hover:border-primary hover:text-primary transition-colors disabled:opacity-50'
const etichetta = 'meta-text block mb-1'

/** Valore leggibile di un dettaglio (scelte tradotte, numeri così come sono). */
function valoreDettaglio(t: TestiCommunity, k: string, v: string | number) {
  const opz = CAMPI.lavoro.concat(CAMPI.mercatino, CAMPI.immobiliare, CAMPI.casa_vacanza).find(c => c.k === k)?.opz as keyof TestiCommunity['opzioni'] | undefined
  if (opz && typeof v === 'string') return t.opzioni[opz][v] || v
  if (k === 'mq') return `${v} m²`
  return String(v)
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
export { useMembro }

function leggiId(): string | null {
  try { return new URLSearchParams(window.location.search).get('id') } catch { return null }
}

const ombra = 'shadow-[0_18px_40px_-18px_rgba(19,19,19,.28)]'
const etichettaCampo = 'font-cooper font-bold text-[11.5px] tracking-[.08em] uppercase text-ink'

export default function Annunci({ lang, tipi }: { lang: Lang; tipi: TipoAnnuncio[] }) {
  const t = TC[lang] || TC.it
  const v = TV[lang] || TV.it
  const membro = useMembro()
  const [tipo, setTipo] = useState<TipoAnnuncio>(tipi[0])
  const [id, setId] = useState<string | null>(null)
  const [form, setForm] = useState(false)

  // dettaglio via ?id= (il sito è statico: niente route dinamiche per i contenuti degli utenti)
  useEffect(() => {
    const agg = () => setId(leggiId())
    agg()
    window.addEventListener('popstate', agg)
    return () => window.removeEventListener('popstate', agg)
  }, [])
  const apri = (nuovo: string | null) => {
    const url = new URL(window.location.href)
    if (nuovo) url.searchParams.set('id', nuovo); else url.searchParams.delete('id')
    window.history.pushState({}, '', url.toString())
    setId(nuovo)
    window.scrollTo({ top: 0 })
  }

  const pubblica = () => { if (!membro) apriAccesso('registra', { tipo: 'servizio', s: tipo }); else setForm(true) }
  const tt = t.tipi[tipo]
  // le case vacanza hanno la vetrina completa: apertura con foto, come funziona, invito ai proprietari
  const vetrina = tipo === 'casa_vacanza' && !id
  const fotoVetrina = useFotoVetrina(vetrina)
  const soloCerco = tipi.length === 1 && tipi[0] === 'lavoro'

  return (
    <div className={`container-tt ${soloCerco && !id ? 'pb-8' : 'py-8 sm:py-10'}`}>
      {id ? <Dettaglio id={id} lang={lang} t={t} v={v} membro={membro} onIndietro={() => apri(null)} onApri={apri} />
        // «Cerco lavoro»: stessa struttura della bacheca offerte (components/lavoro/CercoLavoro.tsx, 28.10.2026)
        : soloCerco ? <CercoLavoro lang={lang} onApri={apri} onPubblica={pubblica} /> : (
        <>
          {vetrina ? <Apertura v={v} foto={fotoVetrina} onProponi={pubblica} /> : (
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div className="max-w-2xl">
                <h1 className="font-cooper font-bold text-ink text-[30px] sm:text-[40px] leading-tight">{tipi.length > 1 ? t.tipi[tipi[0]].titolo : tt.titolo}</h1>
                <p className="font-sans text-[16px] leading-7 text-corpo mt-2">{tt.intro}</p>
              </div>
              <button type="button" onClick={pubblica} className={btnPieno}>+ {tt.nuovo}</button>
            </div>
          )}
          <Lista key={tipo} tipo={tipo} tipi={tipi} onTipo={setTipo} lang={lang} t={t} v={v} onApri={apri} sospesa={vetrina && fotoVetrina.foto.length > 0} />
          {vetrina && <ComeFunziona v={v} />}
          {vetrina && <Banda v={v} foto={fotoVetrina.foto[3] || fotoVetrina.foto[0]} onProponi={pubblica} />}
        </>
      )}
      {form && <FormAnnuncio tipo={tipo} lang={lang} t={t} onChiudi={() => setForm(false)} />}
    </div>
  )
}

/** Foto per l'apertura: la prima di ogni casa online, completate con le altre della prima casa. */
function useFotoVetrina(attivo: boolean) {
  const [d, setD] = useState<{ foto: string[]; luogo: string }>({ foto: [], luogo: '' })
  useEffect(() => {
    if (!attivo) return
    let vivo = true
    api('annunci?tipo=casa_vacanza').then(r => {
      const l: Annuncio[] = (r.dati.annunci || []).filter((a: Annuncio) => a.foto?.length)
      if (!vivo || !l.length) return
      const foto = [...new Set([...l.map(a => a.foto[0]), ...l[0].foto.slice(1)])].slice(0, 4)
      setD({ foto, luogo: [l[0].localita, l[0].regione].filter(Boolean).join(', ') })
    }).catch(() => {})
    return () => { vivo = false }
  }, [attivo])
  return d
}

function Apertura({ v, foto, onProponi }: { v: TestiVetrina; foto: { foto: string[]; luogo: string }; onProponi: () => void }) {
  const f = foto.foto
  return (
    <section className={`grid gap-8 lg:gap-11 items-center pt-2 ${f.length ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] pb-16' : 'pb-8'}`}>
      <div>
        <div className="font-cooper font-bold text-[12px] tracking-[.12em] uppercase text-primary">{v.heroOcchiello}</div>
        <h1 className="font-cooper font-bold text-ink text-[36px] sm:text-[46px] lg:text-[56px] leading-[1.03] mt-3 [text-wrap:balance]">
          {v.heroTitolo} <span className="text-primary">{v.heroTitoloRosso}</span>
        </h1>
        <p className="font-sans text-[17px] sm:text-[18px] leading-[1.6] text-corpo mt-4 max-w-[46ch]">{v.heroLead}</p>
        <div className="flex flex-wrap gap-2.5 mt-6">
          <a href="#case" className={btnPieno}>{v.scopri}</a>
          <button type="button" onClick={onProponi} className={`${btnVuoto} bg-card`}>{v.proponi}</button>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 mt-6 font-sans text-[13.5px] text-meta">
          <span className="inline-flex items-center gap-1.5"><IcoOk className="text-[#0a7343] dark:text-[#54cd96]" />{v.controllato}</span>
          <span className="inline-flex items-center gap-1.5"><IcoOk className="text-[#0a7343] dark:text-[#54cd96]" />{v.nessunaCommissione}</span>
        </div>
      </div>
      {f.length > 0 && (
        <div className={`grid gap-2.5 aspect-[5/4] ${f.length >= 3 ? 'grid-cols-[1.5fr_1fr] grid-rows-2' : ''}`}>
          {f.slice(0, 3).map((u, i) => (
            <figure key={u} className={`relative m-0 rounded-[18px] overflow-hidden bg-line/40 min-h-0 ${i === 0 && f.length >= 3 ? 'row-span-2' : ''}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u} alt="" className="w-full h-full object-cover" />
              {i === 0 && foto.luogo && <figcaption className="absolute left-3 bottom-3 rounded-full bg-black/70 text-white text-[12.5px] px-2.5 py-1">{foto.luogo}</figcaption>}
            </figure>
          ))}
        </div>
      )}
    </section>
  )
}

function ComeFunziona({ v }: { v: TestiVetrina }) {
  return (
    <section className="pt-14 pb-10">
      <h2 className="font-cooper font-bold text-ink text-[28px] mb-6">{v.come}</h2>
      <ol className="grid gap-6 sm:grid-cols-3 list-none p-0 m-0">
        {v.passi.map((p, i) => (
          <li key={p.t} className="border-t-2 border-ink pt-3.5">
            <span className="block font-cooper font-bold text-primary text-[30px] leading-none mb-2">{i + 1}</span>
            <b className="block font-cooper font-bold text-ink text-[18px] mb-1">{p.t}</b>
            <span className="font-sans text-[14.5px] leading-6 text-corpo">{p.d}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Banda({ v, foto, onProponi }: { v: TestiVetrina; foto?: string; onProponi: () => void }) {
  return (
    <section className={`mt-4 mb-6 rounded-[26px] overflow-hidden bg-[#131313] dark:bg-[#1f2127] text-[#f4f1ea] grid ${foto ? 'md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]' : ''}`}>
      <div className="p-7 sm:p-10 grid gap-3.5 content-center">
        <div className="font-cooper font-bold text-[12px] tracking-[.12em] uppercase text-[#ff8a8a]">{v.bandaOcchiello}</div>
        <h2 className="font-cooper font-bold text-[#f4f1ea] text-[26px] sm:text-[34px] leading-[1.1]">{v.bandaTitolo}</h2>
        <p className="font-sans text-[15px] leading-6 text-[#f4f1ea]/85 max-w-[48ch] m-0">{v.bandaTesto}</p>
        <ul className="list-none p-0 m-0 grid gap-1.5 font-sans text-[14.5px]">
          {v.bandaPunti.map(x => <li key={x} className="flex gap-2 items-center"><IcoOk className="text-[#7fd6a6]" />{x}</li>)}
        </ul>
        <div className="mt-1.5"><button type="button" onClick={onProponi} className={btnPieno}>{v.proponi}</button></div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {foto && <img src={foto} alt="" className="w-full h-full min-h-[240px] object-cover" />}
    </section>
  )
}

function Lista({ tipo, tipi, onTipo, lang, t, v, onApri, sospesa }: {
  tipo: TipoAnnuncio; tipi: TipoAnnuncio[]; onTipo: (x: TipoAnnuncio) => void; lang: Lang; t: TestiCommunity; v: TestiVetrina; onApri: (id: string) => void; sospesa: boolean
}) {
  const [q, setQ] = useState(''); const [categoria, setCategoria] = useState(''); const [paese, setPaese] = useState('')
  const [regione, setRegione] = useState(''); const [min, setMin] = useState(''); const [max, setMax] = useState(''); const [ordine, setOrdine] = useState('')
  const [righe, setRighe] = useState<Annuncio[] | null>(null); const [totale, setTotale] = useState(0); const [pagina, setPagina] = useState(0)
  const [attivo, setAttivo] = useState(true); const [errore, setErrore] = useState(false)
  const conPaese = tipo === 'immobiliare' || tipo === 'casa_vacanza'
  const conPrezzo = tipo !== 'lavoro'
  const regioni = paese === 'IT' ? REGIONI_IT : paese === 'CH' ? CANTONI : conPaese ? [] : CANTONI
  const conMappa = conPaese && paese !== 'CH'

  const carica = useCallback(async (pag: number) => {
    const p = new URLSearchParams({ tipo, pagina: String(pag) })
    if (q.trim()) p.set('q', q.trim()); if (categoria) p.set('categoria', categoria); if (paese) p.set('paese', paese)
    if (regione) p.set('regione', regione); if (min) p.set('min', min); if (max) p.set('max', max); if (ordine) p.set('ordine', ordine)
    try {
      const r = await api(`annunci?${p}`)
      // tabella assente o API non ancora pubblicata: il servizio risulta "in arrivo", non in errore
      const spento = r.dati.attivo === false || r.status === 404 || r.status === 503
      if (spento) setAttivo(false)
      const nuovi: Annuncio[] = r.dati.annunci || []
      setRighe(prev => (pag === 0 ? nuovi : [...(prev || []), ...nuovi]))
      setTotale(r.dati.totale || 0); setPagina(pag); setErrore(!r.ok && !spento)
    } catch { setErrore(true); setRighe(prev => prev || []) }
  }, [tipo, q, categoria, paese, regione, min, max, ordine])

  // i filtri a scelta ricaricano subito; il testo solo con Invio o "Cerca"
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { carica(0) }, [tipo, categoria, paese, regione, ordine])

  // conteggi per regione dagli annunci in Italia gia' caricati: colorano la cartina
  const conteggi: Record<string, number> = {}
  for (const a of righe || []) if (a.paese === 'IT' && a.regione) conteggi[chiaveRegione(a.regione)] = (conteggi[chiaveRegione(a.regione)] || 0) + 1
  const scegliRegione = (nome: string) => {
    const val = REGIONI_IT.find(r => chiaveRegione(r) === chiaveRegione(nome))
    if (!val) return
    setPaese('IT'); setRegione(val)
  }
  const elencoRegioni = Object.entries(conteggi).sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([k, n]) => [REGIONI_IT.find(r => chiaveRegione(r) === k) || k, n] as const)

  const campoBox = 'px-4 py-2.5 border-b lg:border-b-0 lg:border-r border-line min-w-0 grid gap-0.5'
  const input = 'w-full min-w-0 bg-transparent border-0 p-0 py-0.5 font-sans text-[15px] text-ink placeholder:text-meta focus:outline-none'
  return (
    <>
      <form onSubmit={e => { e.preventDefault(); carica(0) }}
        className={`relative rounded-[22px] border border-line bg-card p-3.5 grid gap-3 mb-10 ${ombra} ${sospesa ? '-mt-8 lg:-mt-10' : ''}`}>
        {tipi.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {tipi.map(x => (
              <button key={x} type="button" onClick={() => onTipo(x)} aria-pressed={tipo === x}
                className={`font-cooper font-semibold text-[14px] px-3.5 py-1.5 rounded-full transition-colors ${tipo === x ? 'bg-ink text-page' : 'text-meta hover:text-ink'}`}>
                {x === 'casa_vacanza' ? t.immTab.vacanza : t.tipi[x].titolo}
              </button>
            ))}
          </div>
        )}
        <div className="flex flex-col lg:flex-row rounded-2xl border border-line overflow-hidden">
          <label className={`${campoBox} lg:flex-[1.4]`}><span className={etichettaCampo}>{t.cerca}</span>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder={t.cercaPh} className={input} /></label>
          {conPaese && (
            <label className={`${campoBox} lg:flex-1`}><span className={etichettaCampo}>{t.paese}</span>
              <select value={paese} onChange={e => { setPaese(e.target.value); setRegione('') }} className={input}>
                <option value="">{t.tutte}</option><option value="IT">{t.italia}</option><option value="CH">{t.svizzera}</option>
              </select></label>
          )}
          <label className={`${campoBox} lg:flex-1`}><span className={etichettaCampo}>{t.regione}</span>
            <CampoScelta voci={regioni.map(r => ({ id: r, nome: r }))} valore={regione} onScegli={setRegione} placeholder={t.tutte} className={input} disabled={!regioni.length} /></label>
          {conPrezzo && (
            <div className={`${campoBox} lg:flex-[1.2]`}><span className={etichettaCampo}>{v.budget}</span>
              <div className="flex gap-2">
                <input value={min} onChange={e => setMin(e.target.value.replace(/[^\d]/g, ''))} inputMode="numeric" placeholder={t.prezzoMin} aria-label={t.prezzoMin} className={input} />
                <input value={max} onChange={e => setMax(e.target.value.replace(/[^\d]/g, ''))} inputMode="numeric" placeholder={t.prezzoMax} aria-label={t.prezzoMax} className={input} />
              </div></div>
          )}
          <button type="submit" className="m-1.5 rounded-xl bg-primary text-white font-cooper font-semibold text-[15px] px-6 py-3 inline-flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors">
            <IcoCerca />{t.cerca}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {[['', t.tutte] as const, ...Object.entries(t.tipi[tipo].categorie)].map(([k, l]) => (
            <button key={k || 'tutte'} type="button" onClick={() => setCategoria(k)} aria-pressed={categoria === k}
              className={`rounded-full border px-3.5 py-1.5 font-sans text-[14px] transition-colors ${categoria === k ? 'border-primary text-primary bg-primary/5' : 'border-line text-ink hover:border-primary/50'}`}>
              {l}
            </button>
          ))}
          {conPrezzo && (
            <select value={ordine} onChange={e => setOrdine(e.target.value)} aria-label={t.ordina}
              className="ml-auto rounded-full border border-line bg-card px-3.5 py-1.5 font-sans text-[14px] text-ink focus:outline-none focus:border-primary">
              <option value="">{t.recenti}</option><option value="prezzo_su">{t.prezzoSu}</option><option value="prezzo_giu">{t.prezzoGiu}</option>
            </select>
          )}
        </div>
      </form>

      {!attivo && <div className="rounded-xl border border-line bg-card p-4 mb-5 font-sans text-[15px] text-corpo">{t.inArrivo}</div>}
      <div id="case" className={`grid gap-8 items-start scroll-mt-28 ${conMappa ? 'lg:grid-cols-[minmax(0,1fr)_320px]' : ''}`}>
        <div className="min-w-0">
          {righe === null ? <p className="text-meta">{t.caricamento}</p>
            : righe.length === 0 ? <div className="rounded-2xl border border-dashed border-line p-10 text-center text-meta font-sans">{errore ? t.errGen : t.nessuno}</div>
            : (
              <>
                <h2 className="font-cooper font-bold text-ink text-[24px] mb-4">{totale} {t.risultati}</h2>
                <div className={`grid gap-6 sm:grid-cols-2 ${conMappa ? '' : 'lg:grid-cols-3'}`}>
                  {righe.map(a => <Card key={a.id} a={a} t={t} v={v} lang={lang} onApri={onApri} />)}
                </div>
                {righe.length < totale && <div className="text-center mt-8"><button type="button" onClick={() => carica(pagina + 1)} className={btnVuoto}>{t.altri}</button></div>}
              </>
            )}
        </div>
        {conMappa && (
          <aside className="grid gap-4 lg:sticky lg:top-[calc(var(--hdr-h,64px)+16px)]">
            <div className="rounded-[20px] border border-line bg-line/20 p-5">
              <h3 className="font-cooper font-bold text-ink text-[18px]">{v.doveSono}</h3>
              <p className="font-sans text-[13.5px] text-meta mt-1 mb-3">{v.doveSonoSub}</p>
              <CartinaRegioni conteggi={conteggi} scelta={paese === 'IT' ? regione : null} onScegli={scegliRegione} etichetta={v.doveSono} />
              {elencoRegioni.length > 0 && (
                <ul className="list-none p-0 m-0 mt-3 grid gap-1.5">
                  {elencoRegioni.map(([r, n]) => (
                    <li key={r}>
                      <button type="button" onClick={() => scegliRegione(r)}
                        className={`w-full flex justify-between border-t border-line pt-1.5 font-sans text-[14px] hover:text-primary ${chiaveRegione(regione) === chiaveRegione(r) ? 'text-primary' : 'text-ink'}`}>
                        {r}<span className="text-meta tabular-nums">{n}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {regione && paese === 'IT' && (
                <button type="button" onClick={() => setRegione('')} className="leggi mt-3">{v.tuttaItalia}</button>
              )}
            </div>
            <p className="font-sans text-[13px] leading-5 text-meta border-l-[3px] border-[#0a7343] pl-3 m-0">{t.sicurezza}</p>
          </aside>
        )}
      </div>
    </>
  )
}

/** Righe di sintesi della scheda: tipologia, ospiti, camere... con la loro icona. */
function fatti(a: Annuncio, t: TestiCommunity, v: TestiVetrina) {
  const d = a.dettagli || {}
  const r: { ico: 'casa' | 'ospiti' | 'letto' | 'mq' | null; testo: string }[] = []
  if (a.tipo === 'immobiliare' || a.tipo === 'casa_vacanza') {
    if (d.tipologia) r.push({ ico: 'casa', testo: valoreDettaglio(t, 'tipologia', d.tipologia) })
    if (d.ospiti) r.push({ ico: 'ospiti', testo: `${d.ospiti} ${v.ospitiN}` })
    if (d.camere) r.push({ ico: 'letto', testo: `${d.camere} ${Number(d.camere) === 1 ? v.cameraN : v.camereN}` })
    if (d.locali) r.push({ ico: 'letto', testo: `${d.locali} ${v.localiN}` })
    if (d.mq) r.push({ ico: 'mq', testo: `${d.mq} m²` })
  } else if (a.tipo === 'lavoro') {
    if (d.contratto) r.push({ ico: null, testo: valoreDettaglio(t, 'contratto', d.contratto) })
    if (d.percentuale) r.push({ ico: null, testo: String(d.percentuale) })
    if (d.lingue) r.push({ ico: null, testo: String(d.lingue) })
  } else if (d.condizione) r.push({ ico: null, testo: valoreDettaglio(t, 'condizione', d.condizione) })
  return r
}

/** "Wifi, parcheggio privato e giardino" → ["Wifi", "Parcheggio privato", "Giardino"]. */
function serviziDi(a: Annuncio): string[] {
  const s = a.dettagli?.servizi
  if (!s || typeof s !== 'string') return []
  return s.split(/\s*[,;/]\s*|\s+(?:e|und|et|and)\s+/i).map(x => x.trim()).filter(Boolean).map(x => x[0].toUpperCase() + x.slice(1))
}

function luogoDi(a: Annuncio, t: TestiCommunity) {
  const loc = a.localita ? a.localita[0].toUpperCase() + a.localita.slice(1) : null
  return [loc, a.regione, a.paese === 'CH' ? t.svizzera : null].filter(Boolean).join(' · ')
}

function Card({ a, t, v, lang, onApri }: { a: Annuncio; t: TestiCommunity; v: TestiVetrina; lang: Lang; onApri: (id: string) => void }) {
  const [i, setI] = useState(0)
  const foto = a.foto || []
  const regalo = a.tipo === 'mercatino' && a.dettagli?.regalo === 'si'
  const prezzo = regalo ? t.regalo : formatPrezzo(a.prezzo, a.valuta, a.prezzo_unita, t.perUnita)
  const [cifra, ...unita] = (prezzo || '').split(' / ')
  const servizi = serviziDi(a).slice(0, 3)
  const vai = (d: number) => setI(x => (x + d + foto.length) % foto.length)
  const freccia = 'w-8 h-8 rounded-full bg-white/90 text-[#131313] grid place-items-center shadow hover:bg-white'
  return (
    <article className={`group rounded-[20px] border border-line bg-card overflow-hidden flex flex-col transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-18px_rgba(19,19,19,.28)]`}>
      {foto.length > 0 ? (
        <div className="relative aspect-[4/3] bg-line/40">
          <button type="button" onClick={() => onApri(a.id)} className="block w-full h-full" aria-label={a.titolo}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={foto[i]} alt="" loading="lazy" className="w-full h-full object-cover" />
          </button>
          <span className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-card text-ink font-cooper font-semibold text-[13px] px-3 py-1">{t.tipi[a.tipo].categorie[a.categoria] || a.categoria}</span>
            {a.evidenza && <span className="rounded-full bg-[#fde8ec] text-primary font-cooper font-semibold text-[13px] px-3 py-1">{(TP[lang] || TP.it).etichetta}</span>}
          </span>
          {foto.length > 1 && (
            <>
              <div className="absolute inset-x-2 top-1/2 -translate-y-1/2 flex justify-between sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <button type="button" onClick={() => vai(-1)} aria-label={v.prec} className={freccia}><IcoFreccia dir={-1} /></button>
                <button type="button" onClick={() => vai(1)} aria-label={v.succ} className={freccia}><IcoFreccia dir={1} /></button>
              </div>
              <span className="absolute right-3 bottom-3 rounded-full bg-black/70 text-white text-[12px] px-2 py-0.5 tabular-nums">{i + 1}/{foto.length}</span>
            </>
          )}
        </div>
      ) : a.tipo !== 'lavoro' && <div className="w-full aspect-[4/3] bg-line/50" />}
      <button type="button" onClick={() => onApri(a.id)} className="text-left p-4 sm:p-5 flex-1 flex flex-col gap-2">
        {foto.length === 0 && <div className="font-cooper font-bold text-[11.5px] tracking-[.08em] uppercase text-primary">{t.tipi[a.tipo].categorie[a.categoria] || a.categoria}</div>}
        {(a.localita || a.regione) && <div className="flex items-center gap-1.5 font-sans text-[13.5px] text-meta"><IcoPin className="text-primary flex-none" />{luogoDi(a, t)}</div>}
        <h3 className="font-cooper font-bold text-ink text-[19px] leading-[1.2] line-clamp-2 group-hover:text-primary transition-colors">{a.titolo}</h3>
        {fatti(a, t, v).length > 0 && (
          <div className="flex flex-wrap gap-x-3.5 gap-y-1 font-sans text-[14px] text-corpo">
            {fatti(a, t, v).map(f => <span key={f.testo} className="inline-flex items-center gap-1.5">{f.ico && <IcoFatto nome={f.ico} />}{f.testo}</span>)}
          </div>
        )}
        {servizi.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {servizi.map(s => <span key={s} className="rounded-lg border border-line bg-line/25 px-2 py-0.5 font-sans text-[12.5px] text-corpo">{s}</span>)}
          </div>
        )}
        <div className="mt-auto pt-3.5 border-t border-line flex items-end justify-between gap-3">
          <div className="leading-tight">
            {prezzo && <div className="font-cooper text-ink"><b className="text-[22px] font-bold tabular-nums">{cifra}</b>{unita.length > 0 && <span className="font-sans text-[13px] text-meta"> / {unita.join(' / ')}</span>}</div>}
            <div className="font-sans text-[12px] text-meta mt-1">{dataBreve(a.pubblicato_at, lang)}</div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f4ec] dark:bg-[#17302a] text-[#0a7343] dark:text-[#54cd96] px-2.5 py-1 font-sans text-[12px] whitespace-nowrap"><IcoOk />{v.verificato}</span>
        </div>
      </button>
    </article>
  )
}

function Dettaglio({ id, lang, t, v, membro, onIndietro, onApri }: { id: string; lang: Lang; t: TestiCommunity; v: TestiVetrina; membro: Membro; onIndietro: () => void; onApri: (id: string) => void }) {
  const [a, setA] = useState<Annuncio | null>(null); const [errore, setErrore] = useState(false)
  const [galleria, setGalleria] = useState<number | null>(null)
  const [testo, setTesto] = useState(''); const [invio, setInvio] = useState(false); const [esito, setEsito] = useState<{ ok?: boolean; err?: string }>({})
  const [altre, setAltre] = useState<Annuncio[]>([])

  useEffect(() => {
    let vivo = true
    setA(null); setErrore(false); setEsito({}); setAltre([])
    api(`annunci?id=${encodeURIComponent(id)}`).then(r => { if (!vivo) return; if (r.ok) setA(r.dati.annuncio); else setErrore(true) }).catch(() => vivo && setErrore(true))
    return () => { vivo = false }
  }, [id, membro?.token])

  // altri annunci dello stesso tipo, nella stessa regione se c'e'
  useEffect(() => {
    if (!a) return
    let vivo = true
    const p = new URLSearchParams({ tipo: a.tipo }); if (a.regione) p.set('regione', a.regione)
    api(`annunci?${p}`).then(r => { if (vivo) setAltre(((r.dati.annunci || []) as Annuncio[]).filter(x => x.id !== a.id).slice(0, 3)) }).catch(() => {})
    return () => { vivo = false }
  }, [a])

  const conCartina = !!a && (a.tipo === 'casa_vacanza' || a.tipo === 'immobiliare') && a.paese === 'IT' && !!a.regione
  const coord = useCoordinate(a?.localita, a?.regione, conCartina)

  async function invia() {
    if (!membro) { apriAccesso('registra', { tipo: 'servizio', s: 'messaggio' }); return }
    setInvio(true); setEsito({})
    try {
      const r = await api('messaggi', { method: 'POST', body: JSON.stringify({ annuncio_id: id, testo, lang }) })
      if (r.ok) { setEsito({ ok: true }); setTesto('') } else setEsito({ err: r.dati.error || t.errGen })
    } catch { setEsito({ err: t.errGen }) } finally { setInvio(false) }
  }

  if (errore) return <div><button type="button" onClick={onIndietro} className="leggi mb-6">{t.indietro}</button><p className="text-corpo">{t.nessuno}</p></div>
  if (!a) return <p className="text-meta">{t.caricamento}</p>
  const regalo = a.tipo === 'mercatino' && a.dettagli?.regalo === 'si'
  const prezzo = regalo ? t.regalo : formatPrezzo(a.prezzo, a.valuta, a.prezzo_unita, t.perUnita)
  const [cifra, ...unita] = (prezzo || '').split(' / ')
  const casa = a.tipo === 'casa_vacanza' || a.tipo === 'immobiliare'
  const sintesi = fatti(a, t, v)
  const servizi = serviziDi(a)
  // i dettagli che non finiscono nella sintesi (azienda, lingue...) restano in una griglia semplice
  const altriDettagli = Object.entries(a.dettagli || {}).filter(([k]) => k !== 'regalo' && k !== 'offro_cerco' && LABEL_CAMPO[k] && !(casa && ['tipologia', 'ospiti', 'camere', 'locali', 'mq', 'servizi'].includes(k)) && a.tipo !== 'lavoro')
  const foto = a.foto || []
  const loc = a.localita ? a.localita[0].toUpperCase() + a.localita.slice(1) : null
  const linkMappa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([loc, a.regione, a.paese === 'IT' ? 'Italia' : 'Svizzera'].filter(Boolean).join(', '))}`
  const titoloSez = 'font-cooper font-bold text-ink text-[22px]'
  const sezione = 'py-7 border-b border-line grid gap-4'

  return (
    <div>
      <nav className="font-sans text-[13px] text-meta mb-4 flex flex-wrap gap-1.5">
        <button type="button" onClick={onIndietro} className="hover:text-primary">{a.tipo === 'casa_vacanza' ? t.immTab.vacanza : t.tipi[a.tipo].titolo}</button>
        {a.regione && <><span>›</span><span>{a.regione}</span></>}
        {loc && <><span>›</span><span className="text-ink font-medium">{loc}</span></>}
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div className="min-w-0">
          <div className="font-cooper font-bold text-[12px] tracking-[.12em] uppercase text-primary">{a.tipo === 'casa_vacanza' ? t.immTab.vacanza : t.tipi[a.tipo].titolo} · {t.tipi[a.tipo].categorie[a.categoria] || a.categoria}</div>
          <h1 className="font-cooper font-bold text-ink text-[28px] sm:text-[40px] leading-[1.08] mt-2 max-w-[26ch] [text-wrap:balance]">{a.titolo}</h1>
          {(loc || a.regione) && (
            <div className="flex flex-wrap items-center gap-2 mt-2.5 font-sans text-[15px] text-corpo">
              <IcoPin className="text-primary" />{[loc, a.regione, a.paese === 'IT' ? t.italia : t.svizzera].filter(Boolean).join(', ')}
              {conCartina && <> · <a href="#dove" className="text-ink font-medium underline underline-offset-[3px] hover:text-primary">{v.vediCartina}</a></>}
            </div>
          )}
        </div>
        <button type="button" onClick={onIndietro} className="leggi">{t.indietro}</button>
      </div>

      {foto.length > 0 && (
        <div className={`relative grid gap-2 rounded-[22px] overflow-hidden mb-2 ${foto.length >= 5 ? 'grid-cols-2 md:grid-cols-[2fr_1fr_1fr] grid-rows-[240px_120px] md:grid-rows-[210px_210px]' : foto.length >= 3 ? 'grid-cols-[2fr_1fr] grid-rows-[200px_200px]' : 'grid-cols-1'}`}>
          {foto.slice(0, foto.length >= 5 ? 5 : foto.length >= 3 ? 3 : 1).map((f, i) => (
            <button key={f} type="button" onClick={() => setGalleria(i)} className={`relative overflow-hidden bg-line/40 min-h-0 group ${casellaFoto(i, foto.length)}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
            </button>
          ))}
          {foto.length > 1 && (
            <button type="button" onClick={() => setGalleria(0)} className="absolute right-3.5 bottom-3.5 rounded-full border border-line bg-card text-ink font-cooper font-semibold text-[14px] px-3.5 py-2 hover:border-primary hover:text-primary">
              {v.tutteFoto} ({foto.length})
            </button>
          )}
        </div>
      )}

      <div className="grid gap-10 lg:gap-12 lg:grid-cols-[minmax(0,1fr)_370px] items-start mt-4">
        <div className="min-w-0">
          {sintesi.length > 0 && (
            <section className={`${sezione} pt-2`}>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {sintesi.map(f => (
                  <div key={f.testo} className="rounded-2xl border border-line bg-line/20 p-3.5 grid gap-1">
                    {f.ico && <span className="text-primary"><IcoFatto nome={f.ico} /></span>}
                    <b className="font-cooper font-bold text-ink text-[18px] leading-tight">{f.testo}</b>
                  </div>
                ))}
              </div>
            </section>
          )}
          {servizi.length > 0 && (
            <section className={sezione}>
              <h2 className={titoloSez}>{v.cosaOffre}</h2>
              <ul className="list-none p-0 m-0 grid sm:grid-cols-2 gap-x-6 gap-y-3">
                {servizi.map(s => <li key={s} className="flex items-center gap-3 font-sans text-[15px] text-ink"><IcoServizio nome={s} />{s}</li>)}
              </ul>
            </section>
          )}
          {altriDettagli.length > 0 && (
            <section className={sezione}>
              <h2 className={titoloSez}>{v.dettagli}</h2>
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 m-0">
                {altriDettagli.map(([k, val]) => (
                  <div key={k} className="rounded-xl border border-line bg-card p-3">
                    <dt className="meta-text !text-[12px]">{t.dettagli[LABEL_CAMPO[k]].replace(/ \(.*\)$/, '')}</dt>
                    <dd className="font-cooper font-semibold text-ink text-[15px] mt-0.5 m-0">{valoreDettaglio(t, k, val)}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          <section className={sezione}>
            <h2 className={titoloSez}>{a.tipo === 'casa_vacanza' ? v.laCasa : v.descrizione}</h2>
            <div className="font-sans text-[16px] leading-[1.75] text-corpo whitespace-pre-line max-w-[68ch]">{a.descrizione}</div>
          </section>
          {casa && (a.localita || a.regione) && (
            <section id="dove" className={`${sezione} scroll-mt-28`}>
              <h2 className={titoloSez}>{v.doveSiTrova}</h2>
              {conCartina ? (
                <div className="grid gap-3.5 sm:grid-cols-[minmax(0,1fr)_150px]">
                  <div className="relative rounded-[20px] overflow-hidden border border-line">
                    <CartinaZoom regione={a.regione!} localita={loc} coord={coord} />
                    <a href={linkMappa} target="_blank" rel="noopener" className="absolute left-3 bottom-3 rounded-full bg-white text-[#131313] font-cooper font-semibold text-[13px] px-3.5 py-1.5 shadow-md hover:text-primary">{v.apriMappa}</a>
                  </div>
                  <div className="grid grid-cols-[110px_1fr] sm:grid-cols-1 gap-3 content-start items-center">
                    <div className="rounded-2xl border border-line bg-line/20 p-2"><CartinaContesto regione={a.regione!} /></div>
                    <p className="m-0 font-sans text-[13px] leading-5 text-meta"><span className="text-ink font-medium">{loc || a.regione}</span>{loc && a.regione ? `, ${a.regione}` : ''}. {v.doveNota}</p>
                  </div>
                </div>
              ) : (
                <p className="m-0 font-sans text-[15px] text-corpo">{[loc, a.regione, t.svizzera].filter(Boolean).join(', ')} · <a href={linkMappa} target="_blank" rel="noopener" className="text-primary hover:underline">{v.apriMappa}</a></p>
              )}
            </section>
          )}
          <section className="py-7 flex items-center gap-3.5">
            <span className="w-[52px] h-[52px] rounded-full bg-primary/10 text-primary grid place-items-center font-cooper font-bold text-[22px] flex-none">{(a.autore || '?')[0].toUpperCase()}</span>
            <div>
              <b className="block font-cooper font-bold text-ink text-[17px]">{v.propostaDa} {a.autore || 'tuttoItalia'}</b>
              <span className="font-sans text-[13.5px] text-meta">{t.pubblicatoIl} {dataBreve(a.pubblicato_at, lang)} · {v.controllatoRed}</span>
            </div>
          </section>
        </div>

        <aside className="grid gap-4 lg:sticky lg:top-[calc(var(--hdr-h,64px)+16px)]">
          <div className={`rounded-[22px] border border-line bg-card p-5 sm:p-6 grid gap-3.5 ${ombra}`}>
            {prezzo && <div className="font-cooper text-ink leading-tight"><b className="text-[30px] font-bold tabular-nums">{cifra}</b>{unita.length > 0 && <span className="font-sans text-[14px] text-meta"> / {unita.join(' / ')}</span>}</div>}
            {a.mio ? (
              <>
                <p className="font-sans text-[15px] text-corpo m-0">{t.stati[a.stato || 'pubblicato']}{a.visite ? ` · ${a.visite} ${t.visite}` : ''}</p>
                <a href={`${HOME_HREF[lang]}account?tab=annunci`} className={`${btnVuoto} w-full`}>{t.modifica}</a>
              </>
            ) : (
              <>
                {(a.telefono || a.email) && (
                  <div className="grid gap-2">
                    {a.telefono && <a href={`tel:${a.telefono.replace(/\s/g, '')}`} className="flex items-center gap-2.5 rounded-xl border border-line px-3.5 py-2.5 font-sans text-[15px] text-ink hover:border-primary hover:text-primary"><IcoTel />{a.telefono}</a>}
                    {a.email && <a href={`mailto:${a.email}`} className="flex items-center gap-2.5 rounded-xl border border-line px-3.5 py-2.5 font-sans text-[15px] text-ink hover:border-primary hover:text-primary break-all"><IcoMail />{a.email}</a>}
                  </div>
                )}
                <div className={etichettaCampo}>{a.autore ? `${v.scriviA} ${a.autore}` : t.contatta}</div>
                {esito.ok ? (
                  <div className="font-sans text-[14px] text-green-700 dark:text-[rgb(var(--ev-verde-testo))]">{t.inviato} <a href={`${HOME_HREF[lang]}account?tab=messaggi`} className="underline">{t.vaiMessaggi}</a></div>
                ) : membro ? (
                  <>
                    <textarea value={testo} onChange={e => setTesto(e.target.value)} rows={5} placeholder={a.tipo === 'casa_vacanza' ? v.msgPh : t.scriviMessaggio} className={`${campo} !rounded-2xl`} maxLength={2000} />
                    {esito.err && <p className="text-[13px] text-primary m-0">{esito.err}</p>}
                    <button type="button" onClick={invia} disabled={invio || testo.trim().length < 2} className={`${btnPieno} w-full`}>{t.invia}</button>
                  </>
                ) : (
                  <>
                    <p className="font-sans text-[14px] text-corpo m-0">{t.accediPer}</p>
                    <button type="button" onClick={() => apriAccesso('registra', { tipo: 'servizio', s: 'messaggio' })} className={`${btnPieno} w-full`}>{t.registratiGratis}</button>
                    <button type="button" onClick={() => apriAccesso('login', { tipo: 'servizio', s: 'messaggio' })} className="w-full font-sans text-[14px] text-meta hover:text-primary">{t.accedi}</button>
                  </>
                )}
                <Segnala tipo="annuncio" id={a.id} t={t} />
              </>
            )}
          </div>
          <p className="font-sans text-[13px] leading-5 text-meta border-l-[3px] border-[#0a7343] pl-3 m-0">{t.sicurezza}</p>
        </aside>
      </div>

      {altre.length > 0 && (
        <section className="pt-10 pb-4">
          <h2 className="font-cooper font-bold text-ink text-[24px] mb-5">{a.regione && casa ? `${v.altreIn} ${a.regione}` : v.altre}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {altre.map(x => <Card key={x.id} a={x} t={t} v={v} lang={lang} onApri={onApri} />)}
          </div>
        </section>
      )}

      {galleria !== null && <Galleria foto={foto} inizio={galleria} v={v} onChiudi={() => setGalleria(null)} />}
    </div>
  )
}

/** Posto di ogni foto nella galleria: la prima grande, le altre ai lati (sul telefono solo 3). */
function casellaFoto(i: number, n: number) {
  if (n >= 5) return i === 0 ? 'col-span-2 md:col-span-1 md:row-span-2' : i >= 3 ? 'hidden md:block' : ''
  if (n >= 3) return i === 0 ? 'row-span-2' : ''
  return 'aspect-[16/9] max-h-[520px]'
}

/** Foto a tutto schermo: frecce, tasti ← → ed Esc. */
function Galleria({ foto, inizio, v, onChiudi }: { foto: string[]; inizio: number; v: TestiVetrina; onChiudi: () => void }) {
  const [i, setI] = useState(inizio)
  const vai = useCallback((d: number) => setI(x => (x + d + foto.length) % foto.length), [foto.length])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onChiudi(); if (e.key === 'ArrowLeft') vai(-1); if (e.key === 'ArrowRight') vai(1) }
    window.addEventListener('keydown', k)
    const prima = document.body.style.overflow; document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prima }
  }, [onChiudi, vai])
  const tondo = 'w-11 h-11 rounded-full bg-white/90 text-[#131313] grid place-items-center hover:bg-white'
  return (
    <div className="fixed inset-0 z-[95] bg-black/90 flex flex-col" role="dialog" aria-modal="true" onClick={onChiudi}>
      <div className="flex justify-between items-center p-4 text-white font-sans text-[14px]" onClick={e => e.stopPropagation()}>
        <span className="tabular-nums">{i + 1} / {foto.length}</span>
        <button type="button" onClick={onChiudi} className="rounded-full border border-white/40 px-4 py-1.5 hover:bg-white/10">{v.chiudi}</button>
      </div>
      <div className="flex-1 min-h-0 flex items-center justify-center gap-3 px-3 pb-4" onClick={e => e.stopPropagation()}>
        {foto.length > 1 && <button type="button" onClick={() => vai(-1)} aria-label={v.prec} className={tondo}><IcoFreccia dir={-1} /></button>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={foto[i]} alt="" className="max-w-[min(100%,1200px)] max-h-full object-contain rounded-lg min-w-0" />
        {foto.length > 1 && <button type="button" onClick={() => vai(1)} aria-label={v.succ} className={tondo}><IcoFreccia dir={1} /></button>}
      </div>
    </div>
  )
}

const sv = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
function IcoOk({ className = '' }: { className?: string }) { return <svg width="14" height="14" viewBox="0 0 24 24" {...sv} strokeWidth={2.6} className={`flex-none ${className}`}><path d="M20 6 9 17l-5-5" /></svg> }
function IcoPin({ className = '' }: { className?: string }) { return <svg width="15" height="15" viewBox="0 0 24 24" {...sv} strokeWidth={2.2} className={className}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg> }
function IcoCerca() { return <svg width="17" height="17" viewBox="0 0 24 24" {...sv} strokeWidth={2.4}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg> }
function IcoFreccia({ dir }: { dir: number }) { return <svg width="16" height="16" viewBox="0 0 24 24" {...sv} strokeWidth={2.4}><path d={dir < 0 ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} /></svg> }
function IcoTel() { return <svg width="17" height="17" viewBox="0 0 24 24" {...sv} className="text-primary flex-none"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" /></svg> }
function IcoMail() { return <svg width="17" height="17" viewBox="0 0 24 24" {...sv} className="text-primary flex-none"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg> }
function IcoFatto({ nome }: { nome: 'casa' | 'ospiti' | 'letto' | 'mq' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...sv} className="flex-none">
      {nome === 'casa' && <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z" />}
      {nome === 'ospiti' && <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6 6 0 0 1 3.5 5.5" /></>}
      {nome === 'letto' && <><path d="M3 18V6M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3" /><circle cx="7" cy="10" r="1.6" /></>}
      {nome === 'mq' && <path d="M3 3h18v18H3zM3 9h6M9 3v6" />}
    </svg>
  )
}
/** Icona del servizio scelta dalle parole del testo (wifi, parcheggio, giardino...). */
function IcoServizio({ nome }: { nome: string }) {
  const n = nome.toLowerCase()
  const k = /wi-?fi|wlan|internet/.test(n) ? 'wifi' : /parchegg|parking|parkplatz|garage|box auto/.test(n) ? 'auto' : /piscin|pool|schwimm/.test(n) ? 'onda'
    : /giardin|patio|terrazz|garten|terrasse|jardin|garden|balcon|veranda/.test(n) ? 'albero' : /biancher|asciugam|lenzuol|bettw|linge|linen/.test(n) ? 'lenzuola'
    : /aria cond|clima|klima/.test(n) ? 'neve' : /mare|spiaggia|strand|plage|beach/.test(n) ? 'onda' : 'ok'
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" {...sv} className="flex-none text-meta">
      {k === 'wifi' && <><path d="M2 8.8a15 15 0 0 1 20 0M5 12.6a10 10 0 0 1 14 0M8.5 16.3a5 5 0 0 1 7 0" /><circle cx="12" cy="19.6" r=".8" fill="currentColor" /></>}
      {k === 'auto' && <><path d="M5 16V11l2-5h10l2 5v5M3 16h18v3h-3v-2M6 19H3M5 11h14" /><circle cx="7.5" cy="13.5" r=".9" /><circle cx="16.5" cy="13.5" r=".9" /></>}
      {k === 'albero' && <path d="M12 22v-6M8 16h8a4 4 0 0 0 1-7.9A5 5 0 0 0 7 8.1 4 4 0 0 0 8 16Z" />}
      {k === 'lenzuola' && <path d="M4 5h16v14H4zM4 9h16M9 13h6" />}
      {k === 'onda' && <path d="M2 12c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M2 18c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" />}
      {k === 'neve' && <path d="M12 2v20M4.9 4.9l14.2 14.2M2 12h20M4.9 19.1 19.1 4.9" />}
      {k === 'ok' && <path d="M20 6 9 17l-5-5" />}
    </svg>
  )
}

export function Segnala({ tipo, id, t }: { tipo: 'annuncio' | 'profilo' | 'messaggio'; id: string; t: TestiCommunity }) {
  const [aperto, setAperto] = useState(false); const [motivo, setMotivo] = useState(''); const [ok, setOk] = useState(false); const [err, setErr] = useState('')
  async function invia() {
    setErr('')
    const r = await api('segnala', { method: 'POST', body: JSON.stringify({ tipo, id, motivo }) }).catch(() => null)
    if (r?.ok) setOk(true); else setErr(r?.dati?.error || t.errGen)
  }
  if (ok) return <p className="font-sans text-[13px] text-green-700 dark:text-[rgb(var(--ev-verde-testo))]">{t.segnalato}</p>
  if (!aperto) return <button type="button" onClick={() => setAperto(true)} className="font-sans text-[13px] text-meta hover:text-primary">⚑ {t.segnala}</button>
  return (
    <div className="rounded-xl border border-line bg-card p-3">
      <textarea value={motivo} onChange={e => setMotivo(e.target.value)} rows={3} placeholder={t.segnalaMotivo} className={`${campo} text-[14px]`} />
      {err && <p className="text-[13px] text-primary mt-1">{err}</p>}
      <div className="flex gap-2 mt-2">
        <button type="button" onClick={invia} disabled={motivo.trim().length < 3} className={`${btnPieno} !py-1.5 !px-4 !text-[13px]`}>{t.invia}</button>
        <button type="button" onClick={() => setAperto(false)} className="font-sans text-[13px] text-meta hover:text-ink">{t.annulla}</button>
      </div>
    </div>
  )
}

/** Modulo di pubblicazione/modifica. `esistente` = annuncio da modificare (dal pannello account). */
export function FormAnnuncio({ tipo: tipoIniziale, lang, t, onChiudi, esistente, onSalvato }: {
  tipo: TipoAnnuncio; lang: Lang; t: TestiCommunity; onChiudi: () => void; esistente?: Annuncio; onSalvato?: () => void
}) {
  const [tipo] = useState<TipoAnnuncio>(esistente?.tipo || tipoIniziale)
  const [titolo, setTitolo] = useState(esistente?.titolo || '')
  const [descrizione, setDescrizione] = useState(esistente?.descrizione || '')
  const [categoria, setCategoria] = useState(esistente?.categoria || '')
  const [paese, setPaese] = useState(esistente?.paese || (tipoIniziale === 'casa_vacanza' || tipoIniziale === 'immobiliare' ? 'IT' : 'CH'))
  const [regione, setRegione] = useState(esistente?.regione || '')
  const [localita, setLocalita] = useState(esistente?.localita || '')
  const [prezzo, setPrezzo] = useState(esistente?.prezzo != null ? String(esistente.prezzo) : '')
  const [valuta, setValuta] = useState(esistente?.valuta || (paese === 'IT' ? 'EUR' : 'CHF'))
  const [unita, setUnita] = useState(esistente?.prezzo_unita || UNITA[tipoIniziale][0])
  const [dettagli, setDettagli] = useState<Record<string, string | number>>(esistente?.dettagli || {})
  const [foto, setFoto] = useState<string[]>(esistente?.foto || [])
  const [mostraEmail, setMostraEmail] = useState(!!esistente?.mostra_email)
  const [telefono, setTelefono] = useState(esistente?.telefono || '')
  const [caricando, setCaricando] = useState(false); const [invio, setInvio] = useState(false)
  const identita = useIdentita()
  const [err, setErr] = useState(''); const [ok, setOk] = useState(false)
  const conPaese = tipo === 'immobiliare' || tipo === 'casa_vacanza'
  const regioni = paese === 'IT' ? REGIONI_IT : CANTONI

  async function aggiungiFoto(files: FileList | null) {
    if (!files?.length) return
    setCaricando(true); setErr('')
    try {
      for (const f of Array.from(files).slice(0, 8 - foto.length)) {
        const url = await caricaFoto(f, 'annunci')
        setFoto(prev => [...prev, url].slice(0, 8))
      }
    } catch (e) { setErr(e instanceof Error && e.message !== 'foto' ? e.message : t.errGen) } finally { setCaricando(false) }
  }

  async function invia() {
    setInvio(true); setErr('')
    const corpo = {
      id: esistente?.id, tipo, titolo, descrizione, categoria, paese, regione, localita, prezzo, valuta, prezzo_unita: unita,
      dettagli: tipo === 'lavoro' ? { ...dettagli, offro_cerco: 'cerco' } : dettagli, foto, mostra_email: mostraEmail, telefono, lang,
    }
    try {
      const r = await api('annunci', { method: esistente ? 'PATCH' : 'POST', body: JSON.stringify(corpo) })
      if (r.ok) { setOk(true); onSalvato?.() } else setErr(r.dati.error || t.errGen)
    } catch { setErr(t.errGen) } finally { setInvio(false) }
  }

  const setD = (k: string, v: string) => setDettagli(d => { const n = { ...d }; if (v === '') delete n[k]; else n[k] = v; return n })

  return (
    <div className="fixed inset-0 z-[90] bg-black/50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-card rounded-2xl border border-line shadow-xl w-full max-w-[640px] my-8 p-6 relative" onClick={e => e.stopPropagation()}>
        <button type="button" onClick={onChiudi} aria-label={t.chiudi} className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-meta hover:text-ink hover:bg-gray-100">×</button>
        <h2 className="font-cooper font-bold text-ink text-[22px] mb-5 pr-8">{esistente ? t.modifica : t.tipi[tipo].nuovo}</h2>
        {ok ? (
          <>
            <p className="font-sans text-[15px] leading-6 text-corpo">{t.modOk}</p>
            <div className="flex gap-2 mt-5">
              <a href={`${HOME_HREF[lang]}account?tab=annunci`} className={btnPieno}>{t.acc.annunci}</a>
              <button type="button" onClick={onChiudi} className={btnVuoto}>{t.chiudi}</button>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <label className="block"><span className={etichetta}>{t.categoria}</span>
              <Tendina voci={Object.entries(t.tipi[tipo].categorie).map(([k, v]) => ({ id: k, nome: v }))} valore={categoria} onScegli={setCategoria} placeholder="…" className={campo} /></label>
            <label className="block"><span className={etichetta}>{t.titolo}</span>
              <input value={titolo} onChange={e => setTitolo(e.target.value)} maxLength={120} className={campo} /></label>
            <label className="block"><span className={etichetta}>{t.descrizione}</span>
              <textarea value={descrizione} onChange={e => setDescrizione(e.target.value)} rows={6} maxLength={4000} className={campo} /></label>

            <div className="grid sm:grid-cols-2 gap-4">
              {CAMPI[tipo].map(c => (
                <label key={c.k} className="block"><span className={etichetta}>{t.dettagli[LABEL_CAMPO[c.k]]}</span>
                  {c.tipo === 'scelta' ? (
                    <select value={String(dettagli[c.k] ?? '')} onChange={e => setD(c.k, e.target.value)} className={campo}>
                      <option value="">…</option>
                      {Object.entries(t.opzioni[c.opz as keyof TestiCommunity['opzioni']])
                        .filter(([k]) => c.k !== 'tipologia' || TIPOLOGIE[tipo]?.includes(k))
                        .map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  ) : (
                    <input value={String(dettagli[c.k] ?? '')} onChange={e => setD(c.k, c.tipo === 'numero' ? e.target.value.replace(/[^\d]/g, '') : e.target.value)}
                      inputMode={c.tipo === 'numero' ? 'numeric' : undefined} maxLength={120} className={campo} />
                  )}
                </label>
              ))}
              {tipo === 'mercatino' && (
                <label className="flex items-center gap-2 font-sans text-[14px] text-ink sm:mt-6">
                  <input type="checkbox" checked={dettagli.regalo === 'si'} onChange={e => setD('regalo', e.target.checked ? 'si' : '')} /> {t.regalo}
                </label>
              )}
            </div>

            {tipo !== 'lavoro' && !(tipo === 'mercatino' && dettagli.regalo === 'si') && (
              <div className="grid grid-cols-[1fr_auto_auto] gap-2 items-end">
                <label className="block"><span className={etichetta}>{t.prezzo}</span>
                  <input value={prezzo} onChange={e => setPrezzo(e.target.value.replace(/[^\d.,]/g, ''))} inputMode="decimal" className={campo} /></label>
                <select value={valuta} onChange={e => setValuta(e.target.value)} className={`${campo} !w-auto`} aria-label={t.valuta}>
                  <option value="CHF">CHF</option><option value="EUR">EUR</option>
                </select>
                {UNITA[tipo].length > 1 ? (
                  <select value={unita} onChange={e => setUnita(e.target.value)} className={`${campo} !w-auto`} aria-label={t.prezzo}>
                    {UNITA[tipo].map(u => <option key={u} value={u}>{t.unita[u]}</option>)}
                  </select>
                ) : <span />}
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-4">
              {conPaese && (
                <label className="block"><span className={etichetta}>{tipo === 'casa_vacanza' ? t.paeseCasa : t.paese}</span>
                  <select value={paese} onChange={e => { setPaese(e.target.value); setRegione(''); setValuta(e.target.value === 'IT' ? 'EUR' : 'CHF') }} className={campo}>
                    <option value="IT">{t.italia}</option><option value="CH">{t.svizzera}</option>
                  </select></label>
              )}
              <label className="block"><span className={etichetta}>{t.regione}</span>
                <CampoScelta voci={regioni.map(r => ({ id: r, nome: r }))} valore={regione} onScegli={setRegione} placeholder="…" className={campo} /></label>
              <div className={`block ${conPaese ? '' : 'sm:col-span-2'}`}><label htmlFor="an-localita" className={etichetta}>{t.localita}</label>
                {/* suggerimenti mentre si scrive (17.11.2026): scelta la località, regione o cantone si compilano da soli */}
                <CampoSuggerito<LuogoTrovato> id="an-localita" valore={localita} onChange={setLocalita} maxLength={80}
                  cerca={(q, sg) => cercaCitta(q, conPaese ? paese : 'CH', lang, sg)} testoDi={l => l.etichetta}
                  onScegli={l => {
                    setLocalita(l.citta)
                    if (l.paese === 'CH') setRegione(l.zona)
                    else if (l.paese === 'IT') setRegione(regioneItalia(l.stato))
                  }} /></div>
            </div>
            {/* chi vive in Svizzera tende a scegliere il proprio paese: la casa vacanza di solito e' in Italia */}
            {tipo === 'casa_vacanza' && paese === 'CH' && (
              <p className="rounded-xl border border-[#f0d78a] bg-[#fff7e0] px-3 py-2 font-sans text-[14px] leading-5 text-[#5a4300] dark:border-[#e5c07b]/40 dark:bg-[#e5c07b]/10 dark:text-[#e5c07b]">{t.avvisoCasaCH}</p>
            )}

            <div>
              <span className={etichetta}>{t.foto} ({foto.length}/8)</span>
              <div className="flex flex-wrap gap-2">
                {foto.map(f => (
                  <div key={f} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f} alt="" className="w-24 h-20 object-cover rounded-lg border border-line" />
                    <button type="button" onClick={() => setFoto(l => l.filter(x => x !== f))} aria-label={t.togli}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-ink text-white text-[13px] leading-none">×</button>
                  </div>
                ))}
                {foto.length < 8 && (
                  <label className={`w-24 h-20 rounded-lg border border-dashed border-line flex items-center justify-center text-center text-[12px] text-meta cursor-pointer hover:border-primary hover:text-primary ${caricando ? 'opacity-50 pointer-events-none' : ''}`}>
                    {caricando ? t.caricoFoto : `+ ${t.aggiungiFoto}`}
                    <input type="file" accept="image/*" multiple className="hidden" onChange={e => { aggiungiFoto(e.target.files); e.target.value = '' }} />
                  </label>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 items-end">
              <label className="block"><span className={etichetta}>{t.telefono}</span>
                <input value={telefono} onChange={e => setTelefono(e.target.value)} type="tel" maxLength={30} className={campo} /></label>
              <label className="flex items-center gap-2 font-sans text-[14px] text-ink pb-2">
                <input type="checkbox" checked={mostraEmail} onChange={e => setMostraEmail(e.target.checked)} /> {t.mostraEmail}
              </label>
            </div>

            <VerificaInline lang={lang} stato={identita.stato} onCambio={identita.leggi} />
            {err && <p className="text-[14px] text-primary">{err}</p>}
            <div className="flex flex-wrap gap-2 pt-2">
              <button type="button" onClick={invia} disabled={invio || caricando || (!esistente && !identitaPronta(identita.stato)) || !categoria || titolo.trim().length < 5 || descrizione.trim().length < 20} className={btnPieno}>{t.inviaModerazione}</button>
              <button type="button" onClick={onChiudi} className={btnVuoto}>{t.annulla}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
