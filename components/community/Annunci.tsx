'use client'

import { useCallback, useEffect, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { HOME_HREF } from '@/lib/i18n'
import { leggiMembro, type Membro } from '@/lib/membro'
import { api, apriAccesso, caricaFoto, formatPrezzo, dataBreve, CANTONI, REGIONI_IT } from '@/lib/community'
import { TC, type TipoAnnuncio, type TestiCommunity } from '@/lib/community-testi'

export type Annuncio = {
  id: string; tipo: TipoAnnuncio; titolo: string; descrizione?: string; categoria: string
  prezzo: number | null; valuta: string; prezzo_unita: string | null; paese: string; regione: string | null; localita: string | null
  dettagli: Record<string, string | number>; foto: string[]; pubblicato_at: string | null
  autore?: string | null; email?: string | null; telefono?: string | null; mio?: boolean; visite?: number
  stato?: string; nota_moderazione?: string | null; scade_at?: string | null; mostra_email?: boolean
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

export default function Annunci({ lang, tipi }: { lang: Lang; tipi: TipoAnnuncio[] }) {
  const t = TC[lang] || TC.it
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

  const pubblica = () => { if (!membro) apriAccesso('registra'); else setForm(true) }
  const tt = t.tipi[tipo]

  return (
    <div className="container-tt py-10 max-w-6xl">
      {id ? <Dettaglio id={id} lang={lang} t={t} membro={membro} onIndietro={() => apri(null)} /> : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div className="max-w-2xl">
              <h1 className="font-cooper font-bold text-ink text-[30px] sm:text-[36px] leading-tight">{tipi.length > 1 ? t.tipi[tipi[0]].titolo : tt.titolo}</h1>
              <p className="font-sans text-[16px] leading-7 text-corpo mt-2">{tt.intro}</p>
            </div>
            <button type="button" onClick={pubblica} className={btnPieno}>+ {tt.nuovo}</button>
          </div>
          {tipi.length > 1 && (
            <div className="flex flex-wrap gap-2 mb-5">
              {tipi.map(x => (
                <button key={x} type="button" onClick={() => setTipo(x)}
                  className={`font-cooper font-semibold text-[14px] px-4 py-2 rounded-full border transition-colors ${tipo === x ? 'border-primary text-primary bg-primary/5' : 'border-line text-meta hover:text-ink'}`}>
                  {x === 'casa_vacanza' ? t.immTab.vacanza : t.tipi[x].titolo}
                </button>
              ))}
            </div>
          )}
          <Lista key={tipo} tipo={tipo} lang={lang} t={t} onApri={apri} />
        </>
      )}
      {form && <FormAnnuncio tipo={tipo} lang={lang} t={t} onChiudi={() => setForm(false)} />}
    </div>
  )
}

function Lista({ tipo, lang, t, onApri }: { tipo: TipoAnnuncio; lang: Lang; t: TestiCommunity; onApri: (id: string) => void }) {
  const [q, setQ] = useState(''); const [categoria, setCategoria] = useState(''); const [paese, setPaese] = useState('')
  const [regione, setRegione] = useState(''); const [min, setMin] = useState(''); const [max, setMax] = useState(''); const [ordine, setOrdine] = useState('')
  const [righe, setRighe] = useState<Annuncio[] | null>(null); const [totale, setTotale] = useState(0); const [pagina, setPagina] = useState(0)
  const [attivo, setAttivo] = useState(true); const [errore, setErrore] = useState(false)
  const conPaese = tipo === 'immobiliare' || tipo === 'casa_vacanza'
  const conPrezzo = tipo !== 'lavoro'
  const regioni = paese === 'IT' ? REGIONI_IT : paese === 'CH' ? CANTONI : conPaese ? [] : CANTONI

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

  const sel = `${campo} !py-2 text-[14px]`
  return (
    <>
      <form onSubmit={e => { e.preventDefault(); carica(0) }} className="rounded-2xl border border-line bg-card p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6 mb-6">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={t.cercaPh} className={`${sel} lg:col-span-2`} aria-label={t.cerca} />
        <select value={categoria} onChange={e => setCategoria(e.target.value)} className={sel} aria-label={t.categoria}>
          <option value="">{t.categoria}: {t.tutte}</option>
          {Object.entries(t.tipi[tipo].categorie).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        {conPaese && (
          <select value={paese} onChange={e => { setPaese(e.target.value); setRegione('') }} className={sel} aria-label={t.paese}>
            <option value="">{t.paese}: {t.tutte}</option><option value="IT">{t.italia}</option><option value="CH">{t.svizzera}</option>
          </select>
        )}
        <select value={regione} onChange={e => setRegione(e.target.value)} className={sel} aria-label={t.regione} disabled={!regioni.length}>
          <option value="">{t.regione}: {t.tutte}</option>
          {regioni.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        {conPrezzo && (
          <select value={ordine} onChange={e => setOrdine(e.target.value)} className={sel} aria-label={t.ordina}>
            <option value="">{t.recenti}</option><option value="prezzo_su">{t.prezzoSu}</option><option value="prezzo_giu">{t.prezzoGiu}</option>
          </select>
        )}
        {conPrezzo && (
          <div className={`flex gap-2 ${conPaese ? 'lg:col-span-4' : 'lg:col-span-5'}`}>
            <input value={min} onChange={e => setMin(e.target.value.replace(/[^\d]/g, ''))} inputMode="numeric" placeholder={t.prezzoMin} className={sel} aria-label={t.prezzoMin} />
            <input value={max} onChange={e => setMax(e.target.value.replace(/[^\d]/g, ''))} inputMode="numeric" placeholder={t.prezzoMax} className={sel} aria-label={t.prezzoMax} />
          </div>
        )}
        <button type="submit" className={`${btnPieno} !py-2`}>{t.cerca}</button>
      </form>

      {!attivo && <div className="rounded-xl border border-line bg-card p-4 mb-5 font-sans text-[15px] text-corpo">{t.inArrivo}</div>}
      {righe === null ? <p className="text-meta">{t.caricamento}</p>
        : righe.length === 0 ? <div className="rounded-2xl border border-dashed border-line p-10 text-center text-meta font-sans">{errore ? t.errGen : t.nessuno}</div>
        : (
          <>
            <p className="meta-text mb-3">{totale} {t.risultati}</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {righe.map(a => <Card key={a.id} a={a} t={t} lang={lang} onApri={onApri} />)}
            </div>
            {righe.length < totale && <div className="text-center mt-6"><button type="button" onClick={() => carica(pagina + 1)} className={btnVuoto}>{t.altri}</button></div>}
          </>
        )}
    </>
  )
}

function Card({ a, t, lang, onApri }: { a: Annuncio; t: TestiCommunity; lang: Lang; onApri: (id: string) => void }) {
  const regalo = a.tipo === 'mercatino' && a.dettagli?.regalo === 'si'
  const prezzo = regalo ? t.regalo : formatPrezzo(a.prezzo, a.valuta, a.prezzo_unita, t.perUnita)
  const sotto = a.tipo === 'lavoro' ? [a.dettagli?.contratto && valoreDettaglio(t, 'contratto', a.dettagli.contratto), a.dettagli?.percentuale, a.dettagli?.lingue].filter(Boolean).join(' · ')
    : a.tipo === 'immobiliare' || a.tipo === 'casa_vacanza' ? [a.dettagli?.tipologia && valoreDettaglio(t, 'tipologia', a.dettagli.tipologia), a.dettagli?.locali && `${a.dettagli.locali} ${t.dettagli.locali.toLowerCase()}`, a.dettagli?.ospiti && `${a.dettagli.ospiti} ${t.dettagli.ospiti.toLowerCase()}`].filter(Boolean).join(' · ')
    : a.dettagli?.condizione ? valoreDettaglio(t, 'condizione', a.dettagli.condizione) : ''
  return (
    <button type="button" onClick={() => onApri(a.id)} className="text-left rounded-2xl border border-line bg-card overflow-hidden hover:border-primary transition-colors flex flex-col">
      {a.foto?.[0]
        ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={a.foto[0]} alt="" loading="lazy" className="w-full aspect-[4/3] object-cover bg-line" />
        : a.tipo !== 'lavoro' && <div className="w-full aspect-[4/3] bg-line/50" />}
      <div className="p-4 flex-1 flex flex-col">
        <div className="meta-text !text-[12px] uppercase tracking-[.06em]">{t.tipi[a.tipo].categorie[a.categoria] || a.categoria}</div>
        <div className="card-title mt-1 line-clamp-2">{a.titolo}</div>
        {sotto && <div className="font-sans text-[14px] text-corpo mt-1">{sotto}</div>}
        <div className="mt-auto pt-3 flex items-end justify-between gap-3">
          <span className="font-sans text-[13px] text-meta">{[a.localita, a.regione].filter(Boolean).join(', ')}{a.paese === 'IT' ? ` · ${t.italia}` : ''}</span>
          {prezzo && <span className="font-cooper font-bold text-ink text-[16px] whitespace-nowrap">{prezzo}</span>}
        </div>
        <div className="meta-text !text-[12px] mt-1">{dataBreve(a.pubblicato_at, lang)}</div>
      </div>
    </button>
  )
}

function Dettaglio({ id, lang, t, membro, onIndietro }: { id: string; lang: Lang; t: TestiCommunity; membro: Membro; onIndietro: () => void }) {
  const [a, setA] = useState<Annuncio | null>(null); const [errore, setErrore] = useState(false)
  const [foto, setFoto] = useState(0)
  const [testo, setTesto] = useState(''); const [invio, setInvio] = useState(false); const [esito, setEsito] = useState<{ ok?: boolean; err?: string }>({})

  useEffect(() => {
    let vivo = true
    api(`annunci?id=${encodeURIComponent(id)}`).then(r => { if (!vivo) return; if (r.ok) setA(r.dati.annuncio); else setErrore(true) }).catch(() => vivo && setErrore(true))
    return () => { vivo = false }
  }, [id, membro?.token])

  async function invia() {
    if (!membro) { apriAccesso('registra'); return }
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
  const dettagli = Object.entries(a.dettagli || {}).filter(([k]) => k !== 'regalo' && k !== 'offro_cerco' && LABEL_CAMPO[k])

  return (
    <div>
      <button type="button" onClick={onIndietro} className="leggi mb-6">{t.indietro}</button>
      <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        <div className="min-w-0">
          {a.foto?.length > 0 && (
            <div className="mb-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.foto[foto]} alt="" className="w-full max-h-[520px] object-contain bg-line/40 rounded-2xl" />
              {a.foto.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto">
                  {a.foto.map((f, i) => (
                    <button key={f} type="button" onClick={() => setFoto(i)} className={`flex-none rounded-lg overflow-hidden border-2 ${i === foto ? 'border-primary' : 'border-transparent'}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={f} alt="" className="w-20 h-16 object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="meta-text uppercase tracking-[.06em] !text-[12px]">{t.tipi[a.tipo].titolo} · {t.tipi[a.tipo].categorie[a.categoria] || a.categoria}</div>
          <h1 className="font-cooper font-bold text-ink text-[28px] sm:text-[34px] leading-tight mt-1">{a.titolo}</h1>
          <div className="font-sans text-[15px] text-meta mt-2">{[a.localita, a.regione, a.paese === 'IT' ? t.italia : t.svizzera].filter(Boolean).join(', ')}</div>
          {prezzo && <div className="font-cooper font-bold text-primary text-[26px] mt-3">{prezzo}</div>}
          {dettagli.length > 0 && (
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">
              {dettagli.map(([k, v]) => (
                <div key={k} className="rounded-xl border border-line bg-card p-3">
                  <dt className="meta-text !text-[12px]">{t.dettagli[LABEL_CAMPO[k]].replace(/ \(.*\)$/, '')}</dt>
                  <dd className="font-cooper font-semibold text-ink text-[15px] mt-0.5">{valoreDettaglio(t, k, v)}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="article-body mt-6 whitespace-pre-line">{a.descrizione}</div>
          <p className="meta-text mt-6">{t.pubblicatoIl} {dataBreve(a.pubblicato_at, lang)}{a.autore ? ` · ${t.da} ${a.autore}` : ''}</p>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-card p-5 lg:sticky lg:top-24">
            {a.mio ? (
              <>
                <p className="font-sans text-[15px] text-corpo">{t.stati[a.stato || 'pubblicato']}{a.visite ? ` · ${a.visite} ${t.visite}` : ''}</p>
                <a href={`${HOME_HREF[lang]}account?tab=annunci`} className={`${btnVuoto} w-full mt-4`}>{t.modifica}</a>
              </>
            ) : (
              <>
                <div className="font-cooper font-bold text-ink text-[18px] mb-3">{t.contatta}{a.autore ? ` ${a.autore}` : ''}</div>
                {(a.email || a.telefono) && (
                  <div className="font-sans text-[15px] space-y-1 mb-4">
                    {a.telefono && <div><a href={`tel:${a.telefono.replace(/\s/g, '')}`} className="text-primary hover:underline">{a.telefono}</a></div>}
                    {a.email && <div><a href={`mailto:${a.email}`} className="text-primary hover:underline break-all">{a.email}</a></div>}
                  </div>
                )}
                {esito.ok ? (
                  <div className="font-sans text-[14px] text-green-700">{t.inviato} <a href={`${HOME_HREF[lang]}account?tab=messaggi`} className="underline">{t.vaiMessaggi}</a></div>
                ) : membro ? (
                  <>
                    <textarea value={testo} onChange={e => setTesto(e.target.value)} rows={5} placeholder={t.scriviMessaggio} className={campo} maxLength={2000} />
                    {esito.err && <p className="text-[13px] text-primary mt-2">{esito.err}</p>}
                    <button type="button" onClick={invia} disabled={invio || testo.trim().length < 2} className={`${btnPieno} w-full mt-3`}>{t.invia}</button>
                  </>
                ) : (
                  <>
                    <p className="font-sans text-[14px] text-corpo mb-3">{t.accediPer}</p>
                    <button type="button" onClick={() => apriAccesso('registra')} className={`${btnPieno} w-full`}>{t.registratiGratis}</button>
                    <button type="button" onClick={() => apriAccesso('login')} className="w-full mt-2 font-sans text-[14px] text-meta hover:text-primary">{t.accedi}</button>
                  </>
                )}
              </>
            )}
          </div>
          <p className="font-sans text-[13px] leading-5 text-meta">{t.sicurezza}</p>
          {!a.mio && <Segnala tipo="annuncio" id={a.id} t={t} />}
        </aside>
      </div>
    </div>
  )
}

export function Segnala({ tipo, id, t }: { tipo: 'annuncio' | 'profilo' | 'messaggio'; id: string; t: TestiCommunity }) {
  const [aperto, setAperto] = useState(false); const [motivo, setMotivo] = useState(''); const [ok, setOk] = useState(false); const [err, setErr] = useState('')
  async function invia() {
    setErr('')
    const r = await api('segnala', { method: 'POST', body: JSON.stringify({ tipo, id, motivo }) }).catch(() => null)
    if (r?.ok) setOk(true); else setErr(r?.dati?.error || t.errGen)
  }
  if (ok) return <p className="font-sans text-[13px] text-green-700">{t.segnalato}</p>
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
              <select value={categoria} onChange={e => setCategoria(e.target.value)} className={campo}>
                <option value="">…</option>
                {Object.entries(t.tipi[tipo].categorie).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select></label>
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
                <select value={regione} onChange={e => setRegione(e.target.value)} className={campo}>
                  <option value="">…</option>
                  {regioni.map(r => <option key={r} value={r}>{r}</option>)}
                </select></label>
              <label className={`block ${conPaese ? '' : 'sm:col-span-2'}`}><span className={etichetta}>{t.localita}</span>
                <input value={localita} onChange={e => setLocalita(e.target.value)} maxLength={80} className={campo} /></label>
            </div>
            {/* chi vive in Svizzera tende a scegliere il proprio paese: la casa vacanza di solito e' in Italia */}
            {tipo === 'casa_vacanza' && paese === 'CH' && (
              <p className="rounded-xl border border-[#f0d78a] bg-[#fff7e0] px-3 py-2 font-sans text-[14px] leading-5 text-[#5a4300]">{t.avvisoCasaCH}</p>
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

            {err && <p className="text-[14px] text-primary">{err}</p>}
            <div className="flex flex-wrap gap-2 pt-2">
              <button type="button" onClick={invia} disabled={invio || caricando || !categoria || titolo.trim().length < 5 || descrizione.trim().length < 20} className={btnPieno}>{t.inviaModerazione}</button>
              <button type="button" onClick={onChiudi} className={btnVuoto}>{t.annulla}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
