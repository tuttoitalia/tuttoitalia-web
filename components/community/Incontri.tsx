'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { HOME_HREF } from '@/lib/i18n'
import { api, apriAccesso, caricaFoto } from '@/lib/community'
import { CANTONI_CH, PROVINCE_IT, TL, elencoPaesi, leggiZona, scriviZona, luogoBreve, nomePaese, cercaCitta, cercaOrigine, type LuogoTrovato } from '@/lib/luoghi'
import { CampoSuggerito, CampoInteressi, nomeInteresse } from './CampiProfilo'
import VerificaInline, { useIdentita, identitaPronta } from './VerificaInline'
import { TC, type TestiCommunity } from '@/lib/community-testi'
import { useMembro, Segnala, campo, btnPieno, btnVuoto } from './Annunci'

type Profilo = {
  membro_id: string; nome: string; eta?: number | null; anno_nascita?: number | null; genere: string | null; cerca: string | null
  citta: string | null; regione: string | null; origine: string | null; bio: string; interessi: string[]; frase?: string | null; foto: string | null
  visibile?: boolean; stato?: string; nota_moderazione?: string | null
}
const etichetta = 'meta-text block mb-1'

const TF: Record<Lang, { frase: string }> = {
  it: { frase: 'La mia frase preferita' }, de: { frase: 'Mein Lieblingsspruch' },
  fr: { frase: 'Ma phrase préférée' }, en: { frase: 'My favourite quote' },
}
// paesi che compaiono nel filtro «Dove» oltre alle zone svizzere e italiane
const PAESI_FILTRO = ['DE', 'FR', 'AT', 'LI', 'ES', 'GB', 'BE', 'NL', 'US', 'CA', 'AU', 'BR', 'AR']

// Chi non è collegato vede i profili veri solo come sagome molto sfocate (Cirano, 17.11.2026).
// Le foto non arrivano mai al browser: il gestionale manda miniature di 10x10 pixel
// (/api/pubblico/community/profili/anteprima), qui ingrandite e sfocate. Niente nome, solo età e zona.
const SAGOME = ['#e8c4b0', '#b9cfe0', '#d9c2e3', '#c7dcc0', '#f0d3a8', '#c4c9e6', '#e3b9bf', '#bcd9d6']
type Anteprima = { img: string | null; eta: number | null; zona: string | null }
function Sagome({ lang }: { lang: Lang }) {
  const [veri, setVeri] = useState<Anteprima[]>([])
  useEffect(() => { api('profili/anteprima').then(r => { if (r.ok) setVeri(r.dati.profili || []) }).catch(() => {}) }, [])
  // sempre 8 caselle: prima i profili veri, poi sagome generiche
  const caselle: Anteprima[] = [...veri, ...SAGOME.map(() => ({ img: null, eta: null, zona: null }))].slice(0, 8)
  return (
    <div aria-hidden="true" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 select-none pointer-events-none">
      {caselle.map((c, n) => (
        <div key={n} className="rounded-2xl border border-line bg-card overflow-hidden">
          <div className="w-full aspect-square overflow-hidden" style={{ background: SAGOME[n % SAGOME.length] }}>
            {c.img
              ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={c.img} alt="" className="w-full h-full object-cover" style={{ filter: 'blur(14px)', transform: 'scale(1.25)' }} />
              : <svg viewBox="0 0 100 100" className="w-full h-full" style={{ filter: 'blur(9px)', transform: 'scale(1.15)' }}>
                  <circle cx="50" cy="38" r="17" fill="rgba(60,45,40,.55)" />
                  <path d="M18 100 C18 70 34 60 50 60 C66 60 82 70 82 100 Z" fill="rgba(60,45,40,.55)" />
                </svg>}
          </div>
          <div className="p-3">
            <div className="h-4 w-2/3 rounded bg-ink/30" style={{ filter: 'blur(4px)' }} />
            {c.eta || c.zona
              ? <div className="font-sans text-[13px] text-meta mt-1.5">{[c.eta, luogoBreve(null, c.zona, lang)].filter(Boolean).join(' · ')}</div>
              : <div className="h-3 w-1/2 rounded bg-ink/15 mt-2" style={{ filter: 'blur(4px)' }} />}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Incontri({ lang }: { lang: Lang }) {
  const t = TC[lang] || TC.it
  const i = t.inc
  const membro = useMembro()
  const [mio, setMio] = useState<Profilo | null | undefined>(undefined)
  const [modifica, setModifica] = useState(false)
  const [attivo, setAttivo] = useState(true)

  const leggiMio = useCallback(() => {
    api('profili?mio=1').then(r => { setMio(r.dati.profilo || null); if (r.dati.attivo === false) setAttivo(false) }).catch(() => setMio(null))
  }, [])
  useEffect(() => { if (membro) leggiMio() }, [membro, leggiMio])

  return (
    <div className="container-tt py-10 max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div className="max-w-2xl">
          <h1 className="font-cooper font-bold text-ink text-[30px] sm:text-[36px] leading-tight">{i.titolo}</h1>
          <p className="font-sans text-[16px] leading-7 text-corpo mt-2">{i.intro}</p>
        </div>
        {membro && mio !== undefined && (
          <button type="button" onClick={() => setModifica(true)} className={btnPieno}>{mio ? i.mioProfilo : `+ ${i.creaProfilo}`}</button>
        )}
      </div>

      {!membro ? (
        <div className="relative">
          <Sagome lang={lang} />
          <div className="absolute inset-x-0 top-6 sm:top-16 flex justify-center px-2">
        <div className="rounded-2xl bg-night text-white p-8 sm:p-10 text-center shadow-2xl max-w-2xl w-full">
          <p className="font-sans text-[17px] leading-7 text-white/85 max-w-xl mx-auto">{i.accedi}</p>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <button type="button" onClick={() => apriAccesso('registra', { tipo: 'servizio', s: 'incontri' })} className={btnPieno}>{t.registratiGratis}</button>
            <button type="button" onClick={() => apriAccesso('login', { tipo: 'servizio', s: 'incontri' })} className="inline-flex items-center rounded-full border border-white/30 text-white font-cooper font-semibold text-[14px] px-5 py-2.5 hover:bg-white/10">{t.accedi}</button>
          </div>
          <p className="font-sans text-[13px] text-white/50 mt-6">{i.regole}</p>
        </div>
          </div>
        </div>
      ) : (
        <>
          {!attivo && <div className="rounded-xl border border-line bg-card p-4 mb-5 font-sans text-[15px] text-corpo">{t.inArrivo}</div>}
          {mio && (
            <div className={`rounded-xl border p-4 mb-6 font-sans text-[14px] ${mio.stato === 'approvato' ? 'border-green-600/30 bg-green-600/5 text-green-700' : mio.stato === 'rifiutato' ? 'border-primary/30 bg-primary/5 text-primary' : 'border-line bg-card text-corpo'}`}>
              {mio.stato === 'approvato' ? i.statoApprovato : mio.stato === 'rifiutato' ? `${i.statoRifiutato}${mio.nota_moderazione ? ` (${mio.nota_moderazione})` : ''}` : i.statoInAttesa}
              {mio.stato === 'approvato' && mio.visibile === false && ` · ${i.nascosto}`}
            </div>
          )}
          {mio === null && (
            <div className="rounded-2xl border border-line bg-card p-6 mb-6">
              <p className="font-sans text-[15px] text-corpo">{i.regole}</p>
            </div>
          )}
          <Profili lang={lang} t={t} mioApprovato={mio?.stato === 'approvato'} />
        </>
      )}
      {modifica && <FormProfilo lang={lang} t={t} esistente={mio || undefined} onChiudi={() => setModifica(false)} onSalvato={leggiMio} />}
    </div>
  )
}

function Profili({ lang, t, mioApprovato }: { lang: Lang; t: TestiCommunity; mioApprovato: boolean }) {
  const i = t.inc
  const [genere, setGenere] = useState(''); const [etaMin, setEtaMin] = useState(''); const [etaMax, setEtaMax] = useState(''); const [regione, setRegione] = useState('')
  const [righe, setRighe] = useState<Profilo[] | null>(null); const [totale, setTotale] = useState(0); const [pagina, setPagina] = useState(0)
  const [aperto, setAperto] = useState<Profilo | null>(null)

  const carica = useCallback(async (pag: number) => {
    const p = new URLSearchParams({ pagina: String(pag) })
    if (genere) p.set('genere', genere); if (etaMin) p.set('eta_min', etaMin); if (etaMax) p.set('eta_max', etaMax); if (regione) p.set('regione', regione)
    const r = await api(`profili?${p}`).catch(() => null)
    const nuovi: Profilo[] = r?.dati?.profili || []
    setRighe(prev => (pag === 0 ? nuovi : [...(prev || []), ...nuovi])); setTotale(r?.dati?.totale || 0); setPagina(pag)
  }, [genere, etaMin, etaMax, regione])
  useEffect(() => { carica(0) }, [carica])

  const sel = `${campo} !py-2 text-[14px]`
  return (
    <>
      <div className="rounded-2xl border border-line bg-card p-4 grid gap-3 grid-cols-2 lg:grid-cols-4 mb-6">
        <select value={genere} onChange={e => setGenere(e.target.value)} className={sel} aria-label={i.cercaL}>
          <option value="">{i.cercaL}: {i.cerca.tutti}</option>
          {Object.entries(i.generi).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={regione} onChange={e => setRegione(e.target.value)} className={sel} aria-label={TL[lang].dove}>
          <option value="">{TL[lang].dove}: {TL[lang].tutti}</option>
          <optgroup label={nomePaese('CH', lang)}>
            <option value="CH">{nomePaese('CH', lang)}</option>
            {CANTONI_CH.map(c => <option key={c} value={`CH-${c}`}>{TL[lang].cantone} {c}</option>)}
          </optgroup>
          <optgroup label={nomePaese('IT', lang)}>
            <option value="IT">{nomePaese('IT', lang)}</option>
            {PROVINCE_IT.map(([s, n]) => <option key={s} value={`IT-${s}`}>{n} ({s})</option>)}
          </optgroup>
          <optgroup label={TL[lang].altriPaesi}>
            {PAESI_FILTRO.map(c => <option key={c} value={c}>{nomePaese(c, lang)}</option>)}
          </optgroup>
        </select>
        <input value={etaMin} onChange={e => setEtaMin(e.target.value.replace(/\D/g, '').slice(0, 2))} inputMode="numeric" placeholder={`${i.etaMin} 18`} className={sel} aria-label={i.etaMin} />
        <input value={etaMax} onChange={e => setEtaMax(e.target.value.replace(/\D/g, '').slice(0, 2))} inputMode="numeric" placeholder={`${i.etaMax} 99`} className={sel} aria-label={i.etaMax} />
      </div>

      {righe === null ? <p className="text-meta">{t.caricamento}</p>
        : righe.length === 0 ? <div className="rounded-2xl border border-dashed border-line p-10 text-center text-meta font-sans">{i.nessuno}</div>
        : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {righe.map(p => (
                <button key={p.membro_id} type="button" onClick={() => { setAperto(p); api('profili/statistiche', { method: 'POST', body: JSON.stringify({ id: p.membro_id }) }).catch(() => {}) }} className="text-left rounded-2xl border border-line bg-card overflow-hidden hover:border-primary transition-colors">
                  {p.foto
                    ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.foto} alt="" loading="lazy" className="w-full aspect-square object-cover bg-line" />
                    : <div className="w-full aspect-square bg-primary/10 flex items-center justify-center font-cooper font-bold text-primary text-[40px]">{p.nome.slice(0, 1).toUpperCase()}</div>}
                  <div className="p-3">
                    <div className="card-title">{p.nome}{p.eta ? `, ${p.eta}` : ''}</div>
                    <div className="font-sans text-[13px] text-meta mt-0.5">{luogoBreve(p.citta, p.regione, lang)}</div>
                  </div>
                </button>
              ))}
            </div>
            {righe.length < totale && <div className="text-center mt-6"><button type="button" onClick={() => carica(pagina + 1)} className={btnVuoto}>{t.altri}</button></div>}
          </>
        )}
      {aperto && <SchedaProfilo p={aperto} lang={lang} t={t} mioApprovato={mioApprovato} onChiudi={() => setAperto(null)} onBloccato={() => { setRighe(l => (l || []).filter(x => x.membro_id !== aperto.membro_id)); setAperto(null) }} />}
    </>
  )
}

function SchedaProfilo({ p, lang, t, mioApprovato, onChiudi, onBloccato }: { p: Profilo; lang: Lang; t: TestiCommunity; mioApprovato: boolean; onChiudi: () => void; onBloccato: () => void }) {
  const i = t.inc
  const [testo, setTesto] = useState(''); const [invio, setInvio] = useState(false); const [esito, setEsito] = useState<{ ok?: boolean; err?: string }>({})
  async function invia() {
    setInvio(true); setEsito({})
    const r = await api('messaggi', { method: 'POST', body: JSON.stringify({ a_id: p.membro_id, testo, lang }) }).catch(() => null)
    setInvio(false)
    if (r?.ok) { setEsito({ ok: true }); setTesto('') } else setEsito({ err: r?.dati?.error || t.errGen })
  }
  async function blocca() {
    if (!confirm(i.bloccaConf)) return
    const r = await api('blocca', { method: 'POST', body: JSON.stringify({ id: p.membro_id }) }).catch(() => null)
    if (r?.ok) onBloccato()
  }
  return (
    <div className="fixed inset-0 z-[90] bg-black/50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-card rounded-2xl border border-line shadow-xl w-full max-w-[560px] my-8 overflow-hidden relative" onClick={e => e.stopPropagation()}>
        <button type="button" onClick={onChiudi} aria-label={t.chiudi} className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center z-10">×</button>
        {p.foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.foto} alt="" className="w-full max-h-[420px] object-cover" />}
        <div className="p-6">
          <h2 className="font-cooper font-bold text-ink text-[26px]">{p.nome}{p.eta ? `, ${p.eta} ${i.anni}` : ''}</h2>
          <p className="font-sans text-[14px] text-meta mt-1">
            {[p.genere && i.generi[p.genere], p.cerca && `${i.cercaL.toLowerCase()} ${i.cerca[p.cerca]?.toLowerCase()}`, luogoBreve(p.citta, p.regione, lang), p.origine && `${i.origine}: ${p.origine}`].filter(Boolean).join(' · ')}
          </p>
          {p.frase && <p className="font-cooper text-[18px] leading-7 text-ink italic mt-4">«{p.frase}»</p>}
          <p className="font-sans text-[16px] leading-7 text-corpo mt-4 whitespace-pre-line">{p.bio}</p>
          {p.interessi?.length > 0 && <div className="flex flex-wrap gap-2 mt-4">{p.interessi.map(x => <span key={x} className="rounded-full border border-line px-3 py-1 font-sans text-[13px] text-ink">{nomeInteresse(x, lang)}</span>)}</div>}

          <div className="mt-6 border-t border-line pt-5">
            {esito.ok ? (
              <p className="font-sans text-[14px] text-green-700 dark:text-[rgb(var(--ev-verde-testo))]">{t.inviato} <a href={`${HOME_HREF[lang]}account?tab=messaggi`} className="underline">{t.vaiMessaggi}</a></p>
            ) : !mioApprovato ? (
              <p className="font-sans text-[14px] text-corpo">{i.serveProfilo}</p>
            ) : (
              <>
                <textarea value={testo} onChange={e => setTesto(e.target.value)} rows={3} maxLength={2000} placeholder={`${i.scrivi}…`} className={campo} />
                {esito.err && <p className="text-[13px] text-primary mt-2">{esito.err}</p>}
                <button type="button" onClick={invia} disabled={invio || testo.trim().length < 2} className={`${btnPieno} mt-3`}>{t.invia}</button>
              </>
            )}
            <div className="flex items-center gap-5 mt-5">
              <button type="button" onClick={blocca} className="font-sans text-[13px] text-meta hover:text-primary">{i.blocca}</button>
              <Segnala tipo="profilo" id={p.membro_id} t={t} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FormProfilo({ lang, t, esistente, onChiudi, onSalvato }: { lang: Lang; t: TestiCommunity; esistente?: Profilo; onChiudi: () => void; onSalvato: () => void }) {
  const i = t.inc
  const tl = TL[lang] || TL.it
  const [nome, setNome] = useState(esistente?.nome || '')
  const [anno, setAnno] = useState(esistente?.anno_nascita ? String(esistente.anno_nascita) : '')
  const [genere, setGenere] = useState(esistente?.genere || '')
  const [cerca, setCerca] = useState(esistente?.cerca || 'tutti')
  const [citta, setCitta] = useState(esistente?.citta || '')
  const zona0 = leggiZona(esistente?.regione)
  const [paese, setPaese] = useState(zona0.paese || 'CH')
  const [zona, setZona] = useState(zona0.zona)
  const [origine, setOrigine] = useState(esistente?.origine || '')
  const [frase, setFrase] = useState(esistente?.frase || '')
  const [bio, setBio] = useState(esistente?.bio || '')
  const [interessi, setInteressi] = useState<string[]>(esistente?.interessi || [])
  const paesi = useMemo(() => elencoPaesi(lang), [lang])
  const trovaCitta = useCallback((q: string, sg: AbortSignal) => cercaCitta(q, '', lang, sg), [lang])
  const trovaOrigine = useCallback((q: string, sg: AbortSignal) => cercaOrigine(q, lang, sg), [lang])
  const [foto, setFoto] = useState<string | null>(esistente?.foto || null)
  const [visibile, setVisibile] = useState(esistente?.visibile !== false)
  const [caricando, setCaricando] = useState(false); const [invio, setInvio] = useState(false); const [err, setErr] = useState(''); const [ok, setOk] = useState(false)
  const identita = useIdentita()

  async function scegliFoto(f?: File) {
    if (!f) return
    setCaricando(true); setErr('')
    try { setFoto(await caricaFoto(f, 'profili')) } catch (e) { setErr(e instanceof Error && e.message !== 'foto' ? e.message : t.errGen) } finally { setCaricando(false) }
  }
  async function salva() {
    setInvio(true); setErr('')
    const r = await api('profili', { method: 'POST', body: JSON.stringify({
      nome, anno_nascita: anno, genere: genere || null, cerca, citta, regione: scriviZona(paese, zona), origine, bio,
      interessi, frase, foto, visibile,
    }) }).catch(() => null)
    setInvio(false)
    if (r?.ok) { setOk(true); onSalvato() } else setErr(r?.dati?.error || t.errGen)
  }
  async function elimina() {
    if (!confirm(i.eliminaConf)) return
    const r = await api('profili', { method: 'DELETE' }).catch(() => null)
    if (r?.ok) { onSalvato(); onChiudi() }
  }

  return (
    <div className="fixed inset-0 z-[90] bg-black/50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-card rounded-2xl border border-line shadow-xl w-full max-w-[600px] my-8 p-6 relative" onClick={e => e.stopPropagation()}>
        <button type="button" onClick={onChiudi} aria-label={t.chiudi} className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-meta hover:text-ink hover:bg-gray-100">×</button>
        <h2 className="font-cooper font-bold text-ink text-[22px] mb-2 pr-8">{esistente ? i.mioProfilo : i.creaProfilo}</h2>
        <p className="font-sans text-[13px] text-meta mb-5">{i.regole}</p>
        {ok ? (
          <>
            <p className="font-sans text-[15px] leading-6 text-corpo">{i.salvatoOk}</p>
            <button type="button" onClick={onChiudi} className={`${btnPieno} mt-5`}>{t.chiudi}</button>
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              {foto
                ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={foto} alt="" className="w-24 h-24 rounded-2xl object-cover border border-line" />
                : <div className="w-24 h-24 rounded-2xl bg-line/60" />}
              <label className={`${btnVuoto} cursor-pointer ${caricando ? 'opacity-50 pointer-events-none' : ''}`}>
                {caricando ? t.caricoFoto : t.aggiungiFoto}
                <input type="file" accept="image/*" className="hidden" onChange={e => { scegliFoto(e.target.files?.[0]); e.target.value = '' }} />
              </label>
              {foto && <button type="button" onClick={() => setFoto(null)} className="font-sans text-[13px] text-meta hover:text-primary">{t.togli}</button>}
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block"><span className={etichetta}>{i.nome}</span><input value={nome} onChange={e => setNome(e.target.value)} maxLength={40} className={campo} /></label>
              <label className="block"><span className={etichetta}>{i.anno}</span><input value={anno} onChange={e => setAnno(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="1990" className={campo} /></label>
              <label className="block"><span className={etichetta}>{i.genere}</span>
                <select value={genere} onChange={e => setGenere(e.target.value)} className={campo}><option value="">…</option>{Object.entries(i.generi).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <label className="block"><span className={etichetta}>{i.cercaL}</span>
                <select value={cerca} onChange={e => setCerca(e.target.value)} className={campo}>{Object.entries(i.cerca).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <label className="block"><span className={etichetta}>{tl.paese}</span>
                <select value={paese} onChange={e => { setPaese(e.target.value); setZona('') }} className={campo}>{paesi.map(p => <option key={p.cc} value={p.cc}>{p.nome}</option>)}</select></label>
              <div className="block"><label htmlFor="pr-citta" className={etichetta}>{tl.citta}</label>
                <CampoSuggerito<LuogoTrovato> id="pr-citta" valore={citta} onChange={setCitta} maxLength={60} cerca={trovaCitta}
                  testoDi={l => l.etichetta} onScegli={l => { setCitta(l.citta); setPaese(l.paese); setZona(l.zona) }} /></div>
              <label className="block sm:col-span-2"><span className={etichetta}>{paese === 'CH' ? tl.cantone : paese === 'IT' ? tl.provincia : tl.regioneStato}</span>
                {paese === 'CH'
                  ? <select value={zona} onChange={e => setZona(e.target.value)} className={campo}><option value="">…</option>{CANTONI_CH.map(c => <option key={c} value={c}>{c}</option>)}</select>
                  : paese === 'IT'
                    ? <select value={zona} onChange={e => setZona(e.target.value)} className={campo}><option value="">…</option>{PROVINCE_IT.map(([s, n]) => <option key={s} value={s}>{n} ({s})</option>)}</select>
                    : <input value={zona} onChange={e => setZona(e.target.value)} maxLength={50} className={campo} />}
              </label>
              <div className="block sm:col-span-2"><label htmlFor="pr-origine" className={etichetta}>{paese === 'IT' ? tl.origineLocale : tl.origineEstero}</label>
                <CampoSuggerito<string> id="pr-origine" valore={origine} onChange={setOrigine} maxLength={80} cerca={trovaOrigine}
                  testoDi={s => s} onScegli={setOrigine} /></div>
            </div>
            <label className="block"><span className={etichetta}>{(TF[lang] || TF.it).frase}</span><input value={frase} onChange={e => setFrase(e.target.value)} maxLength={160} className={campo} /></label>
            <label className="block"><span className={etichetta}>{i.bio}</span><textarea value={bio} onChange={e => setBio(e.target.value)} rows={5} maxLength={1200} className={campo} /></label>
            <div><span className={etichetta}>{i.interessi}</span><CampoInteressi lang={lang} valori={interessi} onChange={setInteressi} /></div>
            <label className="flex items-center gap-2 font-sans text-[14px] text-ink"><input type="checkbox" checked={visibile} onChange={e => setVisibile(e.target.checked)} /> {i.visibile}</label>
            <VerificaInline lang={lang} stato={identita.stato} onCambio={identita.leggi} />
            {err && <p className="text-[14px] text-primary">{err}</p>}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button type="button" onClick={salva} disabled={invio || caricando || !identitaPronta(identita.stato) || nome.trim().length < 2 || anno.length !== 4 || bio.trim().length < 20} className={btnPieno}>{i.salva}</button>
              <button type="button" onClick={onChiudi} className={btnVuoto}>{t.annulla}</button>
              {esistente && <button type="button" onClick={elimina} className="ml-auto font-sans text-[13px] text-meta hover:text-primary">{i.elimina}</button>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
