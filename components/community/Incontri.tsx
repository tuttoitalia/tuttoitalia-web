'use client'

import { useCallback, useEffect, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { HOME_HREF } from '@/lib/i18n'
import { api, apriAccesso, caricaFoto, CANTONI, REGIONI_IT } from '@/lib/community'
import { TC, type TestiCommunity } from '@/lib/community-testi'
import { useMembro, Segnala, campo, btnPieno, btnVuoto } from './Annunci'

type Profilo = {
  membro_id: string; nome: string; eta?: number | null; anno_nascita?: number | null; genere: string | null; cerca: string | null
  citta: string | null; regione: string | null; origine: string | null; bio: string; interessi: string[]; foto: string | null
  visibile?: boolean; stato?: string; nota_moderazione?: string | null
}
const etichetta = 'meta-text block mb-1'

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
        <div className="rounded-2xl bg-night text-white p-8 sm:p-10 text-center">
          <p className="font-sans text-[17px] leading-7 text-white/85 max-w-xl mx-auto">{i.accedi}</p>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <button type="button" onClick={() => apriAccesso('registra', { tipo: 'servizio', s: 'incontri' })} className={btnPieno}>{t.registratiGratis}</button>
            <button type="button" onClick={() => apriAccesso('login', { tipo: 'servizio', s: 'incontri' })} className="inline-flex items-center rounded-full border border-white/30 text-white font-cooper font-semibold text-[14px] px-5 py-2.5 hover:bg-white/10">{t.accedi}</button>
          </div>
          <p className="font-sans text-[13px] text-white/50 mt-6">{i.regole}</p>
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
            <div className="rounded-2xl border border-line bg-card p-6 mb-6 flex flex-wrap items-center justify-between gap-4">
              <p className="font-sans text-[15px] text-corpo max-w-xl">{i.regole}</p>
              <button type="button" onClick={() => setModifica(true)} className={btnPieno}>+ {i.creaProfilo}</button>
            </div>
          )}
          <Profili lang={lang} t={t} mioApprovato={mio?.stato === 'approvato'} />
        </>
      )}
      {modifica && <FormProfilo t={t} esistente={mio || undefined} onChiudi={() => setModifica(false)} onSalvato={leggiMio} />}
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
        <select value={regione} onChange={e => setRegione(e.target.value)} className={sel} aria-label={i.cantone}>
          <option value="">{i.cantone}: {t.tutte}</option>
          {CANTONI.map(c => <option key={c} value={c}>{c}</option>)}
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
                <button key={p.membro_id} type="button" onClick={() => setAperto(p)} className="text-left rounded-2xl border border-line bg-card overflow-hidden hover:border-primary transition-colors">
                  {p.foto
                    ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.foto} alt="" loading="lazy" className="w-full aspect-square object-cover bg-line" />
                    : <div className="w-full aspect-square bg-primary/10 flex items-center justify-center font-cooper font-bold text-primary text-[40px]">{p.nome.slice(0, 1).toUpperCase()}</div>}
                  <div className="p-3">
                    <div className="card-title">{p.nome}{p.eta ? `, ${p.eta}` : ''}</div>
                    <div className="font-sans text-[13px] text-meta mt-0.5">{[p.citta, p.regione].filter(Boolean).join(', ')}</div>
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
            {[p.genere && i.generi[p.genere], p.cerca && `${i.cercaL.toLowerCase()} ${i.cerca[p.cerca]?.toLowerCase()}`, [p.citta, p.regione].filter(Boolean).join(', '), p.origine && `${i.origine}: ${p.origine}`].filter(Boolean).join(' · ')}
          </p>
          <p className="font-sans text-[16px] leading-7 text-corpo mt-4 whitespace-pre-line">{p.bio}</p>
          {p.interessi?.length > 0 && <div className="flex flex-wrap gap-2 mt-4">{p.interessi.map(x => <span key={x} className="rounded-full border border-line px-3 py-1 font-sans text-[13px] text-ink">{x}</span>)}</div>}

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

function FormProfilo({ t, esistente, onChiudi, onSalvato }: { t: TestiCommunity; esistente?: Profilo; onChiudi: () => void; onSalvato: () => void }) {
  const i = t.inc
  const [nome, setNome] = useState(esistente?.nome || '')
  const [anno, setAnno] = useState(esistente?.anno_nascita ? String(esistente.anno_nascita) : '')
  const [genere, setGenere] = useState(esistente?.genere || '')
  const [cerca, setCerca] = useState(esistente?.cerca || 'tutti')
  const [citta, setCitta] = useState(esistente?.citta || '')
  const [regione, setRegione] = useState(esistente?.regione || '')
  const [origine, setOrigine] = useState(esistente?.origine || '')
  const [bio, setBio] = useState(esistente?.bio || '')
  const [interessi, setInteressi] = useState((esistente?.interessi || []).join(', '))
  const [foto, setFoto] = useState<string | null>(esistente?.foto || null)
  const [visibile, setVisibile] = useState(esistente?.visibile !== false)
  const [caricando, setCaricando] = useState(false); const [invio, setInvio] = useState(false); const [err, setErr] = useState(''); const [ok, setOk] = useState(false)

  async function scegliFoto(f?: File) {
    if (!f) return
    setCaricando(true); setErr('')
    try { setFoto(await caricaFoto(f, 'profili')) } catch (e) { setErr(e instanceof Error && e.message !== 'foto' ? e.message : t.errGen) } finally { setCaricando(false) }
  }
  async function salva() {
    setInvio(true); setErr('')
    const r = await api('profili', { method: 'POST', body: JSON.stringify({
      nome, anno_nascita: anno, genere: genere || null, cerca, citta, regione, origine, bio,
      interessi: interessi.split(',').map(s => s.trim()).filter(Boolean), foto, visibile,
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
              <label className="block"><span className={etichetta}>{i.citta}</span><input value={citta} onChange={e => setCitta(e.target.value)} maxLength={60} className={campo} /></label>
              <label className="block"><span className={etichetta}>{i.cantone}</span>
                <select value={regione} onChange={e => setRegione(e.target.value)} className={campo}><option value="">…</option>{CANTONI.map(c => <option key={c} value={c}>{c}</option>)}</select></label>
              <label className="block sm:col-span-2"><span className={etichetta}>{i.origine}</span>
                <select value={origine} onChange={e => setOrigine(e.target.value)} className={campo}><option value="">…</option>{REGIONI_IT.map(r => <option key={r} value={r}>{r}</option>)}</select></label>
            </div>
            <label className="block"><span className={etichetta}>{i.bio}</span><textarea value={bio} onChange={e => setBio(e.target.value)} rows={5} maxLength={1200} className={campo} /></label>
            <label className="block"><span className={etichetta}>{i.interessi}</span><input value={interessi} onChange={e => setInteressi(e.target.value)} placeholder={i.interessiPh} className={campo} /></label>
            <label className="flex items-center gap-2 font-sans text-[14px] text-ink"><input type="checkbox" checked={visibile} onChange={e => setVisibile(e.target.checked)} /> {i.visibile}</label>
            {err && <p className="text-[14px] text-primary">{err}</p>}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button type="button" onClick={salva} disabled={invio || caricando || nome.trim().length < 2 || anno.length !== 4 || bio.trim().length < 20} className={btnPieno}>{i.salva}</button>
              <button type="button" onClick={onChiudi} className={btnVuoto}>{t.annulla}</button>
              {esistente && <button type="button" onClick={elimina} className="ml-auto font-sans text-[13px] text-meta hover:text-primary">{i.elimina}</button>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
