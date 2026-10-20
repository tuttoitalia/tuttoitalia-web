'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useTurnstile } from '@/lib/useTurnstile'
import SchedeLavoro from '@/components/lavoro/SchedeLavoro'
import type { Lang } from '@/lib/i18n'
import {
  TL, PREF, SETTORI, ZONE, FASCE, inFascia, apiLavoro, fmtStipendio, fmtPerc, fmtLuogo, fmtQuando, eNuova,
  leggiSalvate, scriviSalvate, conTraduzione, type Offerta,
} from '@/lib/lavoro'

// Link al dettaglio nella lingua della bacheca: pagina statica (con i dati per Google) se
// esisteva al build, altrimenti la pagina dinamica per id (offerte arrivate dopo l'ultimo aggiornamento).
export function hrefOfferta(o: Pick<Offerta, 'id' | 'slug'>, lang: Lang, statici: Set<string>) {
  return statici.has(o.slug) ? `${PREF[lang]}/lavoro/${o.slug}` : `${PREF[lang]}/lavoro/offerta?id=${o.id}`
}

export function Logo({ o, grande = false }: { o: Pick<Offerta, 'logo' | 'azienda'>; grande?: boolean }) {
  const dim = grande ? 'w-16 h-16 text-[26px]' : 'w-12 h-12 text-[19px]'
  if (o.logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={o.logo} alt="" loading="lazy" className={`${dim} shrink-0 rounded-xl object-contain bg-white border border-line`} />
  }
  return <div aria-hidden className={`${dim} shrink-0 rounded-xl bg-primary/10 text-primary font-cooper font-bold flex items-center justify-center`}>{(o.azienda || '?').trim().charAt(0).toUpperCase()}</div>
}

type Filtri = { q: string; zona: string; settore: string; fascia: string; salvate: boolean }
const VUOTI: Filtri = { q: '', zona: '', settore: '', fascia: '', salvate: false }
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')

function Chip({ attivo, onClick, children }: { attivo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={attivo}
      className={`shrink-0 rounded-full border px-3.5 py-2 font-sans text-[14px] leading-none transition-colors ${attivo ? 'bg-ink text-page border-ink' : 'bg-card text-ink border-line hover:border-ink'}`}>
      {children}
    </button>
  )
}

export default function Bacheca({ lang, iniziali }: { lang: Lang; iniziali: Offerta[] }) {
  const t = TL[lang]
  const statici = useMemo(() => new Set(iniziali.map(o => o.slug)), [iniziali])
  const [offerte, setOfferte] = useState<Offerta[]>(iniziali)
  const [f, setF] = useState<Filtri>(VUOTI)
  const [salvate, setSalvate] = useState<string[]>([])
  const [avviso, setAvviso] = useState<string | null>(null)
  const pronto = useRef(false)

  // Filtri dall'URL (link condivisi, tasto indietro) + offerte sempre aggiornate dall'API.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    setF({ q: p.get('q') || '', zona: p.get('zona') || '', settore: p.get('settore') || '', fascia: p.get('tempo') || '', salvate: p.get('salvate') === '1' })
    setSalvate(leggiSalvate())
    const a = p.get('avvisi')
    if (a) setAvviso(a === 'ok' ? t.avvisiConfermato : a === 'stop' ? t.avvisiStop : t.avvisiErr)
    pronto.current = true
    // Titoli tradotti al build: restano finche' il titolo originale non cambia (conTraduzione).
    const perId = new Map(iniziali.map(o => [o.id, o]))
    apiLavoro('').then(r => { if (r.ok && Array.isArray(r.dati.offerte)) setOfferte((r.dati.offerte as Offerta[]).map(o => conTraduzione(o, perId.get(o.id)))) }).catch(() => {})
  }, [t, iniziali])

  useEffect(() => {
    if (!pronto.current) return
    const u = new URL(window.location.href)
    for (const [k, v] of [['q', f.q], ['zona', f.zona], ['settore', f.settore], ['tempo', f.fascia], ['salvate', f.salvate ? '1' : '']] as const) {
      if (v) u.searchParams.set(k, v); else u.searchParams.delete(k)
    }
    u.searchParams.delete('avvisi')
    window.history.replaceState(null, '', u.toString())
  }, [f])

  const lista = useMemo(() => {
    const q = norm(f.q.trim())
    return offerte.filter(o =>
      (!f.zona || o.zona === f.zona) && (!f.settore || o.settore === f.settore) && (!f.fascia || inFascia(o, f.fascia))
      && (!f.salvate || salvate.includes(o.id))
      && (!q || norm(`${o.titolo} ${o.azienda} ${o.localita || ''} ${o.cantone || ''} ${t.settori[o.settore || ''] || ''}`).includes(q)))
  }, [offerte, f, salvate, t])

  const set = <K extends keyof Filtri>(k: K, v: Filtri[K]) => setF(p => ({ ...p, [k]: v }))
  const attivi = !!(f.q || f.zona || f.settore || f.fascia || f.salvate)
  function toggleSalva(id: string) {
    const nuove = salvate.includes(id) ? salvate.filter(x => x !== id) : [id, ...salvate]
    setSalvate(nuove); scriviSalvate(nuove)
  }

  return (
    <div className="container-tt pb-16">
      <header className="pt-6 pb-4">
        <div className="mb-4"><SchedeLavoro lang={lang} attiva="offerte" /></div>
        <h1 className="font-cooper font-bold text-ink text-[32px] leading-[38px] sm:text-[42px] sm:leading-[48px]">{t.titolo}</h1>
        <p className="font-sans text-corpo text-[16px] mt-1 max-w-[640px]">{t.sottotitolo}</p>
      </header>

      {avviso && (
        <div role="status" className="mb-4 rounded-xl border border-line bg-card px-4 py-3 font-sans text-[15px] text-ink flex items-start gap-3">
          <span className="flex-1">{avviso}</span>
          <button type="button" onClick={() => setAvviso(null)} className="text-meta text-[20px] leading-none px-1" aria-label={t.chiudi}>×</button>
        </div>
      )}

      {/* Desktop: offerte a sinistra, avvisi e box aziende in una colonna a destra che resta ferma
          mentre si scorre. Telefono: una colonna sola, i box scendono sotto la lista. */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8 lg:items-start">
      <div className="min-w-0">
      {/* Ricerca + filtri: restano in cima mentre si scorre (sul telefono a portata di pollice). */}
      <div className="sticky top-[var(--hdr-h,64px)] z-20 -mx-4 px-4 sm:mx-0 sm:px-0 pt-2 pb-3 bg-page/95 backdrop-blur border-b border-line">
        <label className="relative block">
          <span className="sr-only">{t.cerca}</span>
          <svg aria-hidden viewBox="0 0 24 24" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-meta" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input type="search" value={f.q} onChange={e => set('q', e.target.value)} placeholder={t.cerca} enterKeyHint="search"
            className="w-full rounded-full border border-line bg-card pl-11 pr-4 py-3 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-primary" />
        </label>
        <div className="flex gap-2 overflow-x-auto no-scrollbar mt-2.5 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
          {ZONE.map(z => <Chip key={z} attivo={f.zona === z} onClick={() => set('zona', f.zona === z ? '' : z)}>{t.zone[z]}</Chip>)}
          {FASCE.map(x => <Chip key={x} attivo={f.fascia === x} onClick={() => set('fascia', f.fascia === x ? '' : x)}>{t.fasce[x]}</Chip>)}
          <label className={`shrink-0 relative rounded-full border px-3.5 py-2 font-sans text-[14px] leading-none ${f.settore ? 'bg-ink text-page border-ink' : 'bg-card text-ink border-line'}`}>
            <span className="pointer-events-none">{f.settore ? t.settori[f.settore] : `${t.pSettore} ▾`}</span>
            <select value={f.settore} onChange={e => set('settore', e.target.value)} aria-label={t.pSettore} className="absolute inset-0 opacity-0 w-full cursor-pointer text-[16px]">
              <option value="">{t.tutti}</option>
              {SETTORI.map(s => <option key={s} value={s}>{t.settori[s]}</option>)}
            </select>
          </label>
          {salvate.length > 0 && <Chip attivo={f.salvate} onClick={() => set('salvate', !f.salvate)}>{t.salvate} ({salvate.length})</Chip>}
          {attivi && <button type="button" onClick={() => setF(VUOTI)} className="shrink-0 px-2 py-2 font-sans text-[14px] text-primary underline underline-offset-2">{t.azzera}</button>}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 mt-4 mb-3">
        <p className="font-sans text-[14px] text-meta" aria-live="polite">{t.risultati(lista.length)}</p>
        <a href={`${PREF[lang]}/lavoro/pubblica`} className="font-cooper font-semibold text-[14px] text-primary hover:underline">{t.pubblicaGratis}</a>
      </div>

      {lista.length === 0 ? (
        <div className="rounded-2xl border border-line bg-card px-5 py-8 text-center">
          <p className="font-cooper font-semibold text-ink text-[19px]">{t.nessuno}</p>
          <p className="font-sans text-corpo text-[15px] mt-1.5 max-w-[460px] mx-auto">{t.nessunoSub}</p>
        </div>
      ) : (
        <ul className="grid gap-3">
          {lista.map((o, i) => (
            <li key={o.id}>
              <Scheda o={o} lang={lang} href={hrefOfferta(o, lang, statici)} salvata={salvate.includes(o.id)} onSalva={() => toggleSalva(o.id)} />
              {i === 5 && <div className="lg:hidden mt-3"><Avvisi lang={lang} filtri={f} /></div>}
            </li>
          ))}
        </ul>
      )}

      </div>

      <aside className="grid gap-4 mt-8 lg:mt-2 lg:sticky lg:top-[calc(var(--hdr-h,64px)+16px)]">
        <div className={lista.length > 5 ? 'hidden lg:block' : ''}><Avvisi lang={lang} filtri={f} /></div>
        <div className="rounded-2xl bg-ink text-page p-5 sm:p-6">
          <p className="font-cooper font-bold text-[21px] leading-tight">{t.aziendeTitolo}</p>
          <p className="font-sans text-[15px] opacity-85 mt-2">{t.aziendeSub}</p>
          <div className="flex flex-wrap gap-2 mt-4 lg:flex-col">
            <a href={`${PREF[lang]}/lavoro/pubblica`} className="inline-flex items-center justify-center rounded-full bg-primary text-white font-cooper font-semibold text-[15px] px-5 py-3">{t.pubblicaGratis}</a>
            <a href={`${PREF[lang]}/lavoro/aziende`} className="inline-flex items-center justify-center rounded-full border border-page/40 font-cooper font-semibold text-[15px] px-5 py-3">{t.mandaci}</a>
          </div>
        </div>
      </aside>
      </div>
    </div>
  )
}

function Scheda({ o, lang, href, salvata, onSalva }: { o: Offerta; lang: Lang; href: string; salvata: boolean; onSalva: () => void }) {
  const t = TL[lang]
  const dati = [fmtLuogo(o), fmtPerc(o), o.contratto ? t.contratti[o.contratto] : null].filter(Boolean)
  const stip = fmtStipendio(o, lang)
  return (
    <div className="relative rounded-2xl border border-line bg-card p-4 transition-colors hover:border-ink/40">
      <div className="flex gap-3.5">
        <Logo o={o} />
        <div className="min-w-0 flex-1 pr-8">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            {eNuova(o) && <span className="rounded-full bg-primary px-2 py-0.5 font-sans text-[11px] font-bold uppercase tracking-wide text-white">{t.nuova}</span>}
            <span className="font-sans text-[13px] text-meta">{fmtQuando(o.pubblicato_at, lang)}</span>
          </div>
          <h2 className="font-cooper font-bold text-ink text-[18px] leading-[23px] mt-0.5">
            {/* L'intera scheda è cliccabile (link esteso con ::after). */}
            <a href={href} className="after:absolute after:inset-0 after:content-[''] focus:outline-none focus-visible:underline">{o.titolo}</a>
          </h2>
          <p className="font-sans text-[15px] text-corpo mt-0.5 truncate">
            {o.azienda}{o.verificata && <span title={t.verificata} className="text-green-700"> ✓</span>}
          </p>
          <p className="font-sans text-[14px] text-meta mt-1">{dati.join(' · ')}</p>
          {stip && <p className="font-sans text-[14px] font-semibold text-ink mt-1">{stip}</p>}
        </div>
      </div>
      <button type="button" onClick={onSalva} aria-pressed={salvata} aria-label={salvata ? t.salvata : t.salva}
        className="absolute right-2 top-2 z-10 w-11 h-11 flex items-center justify-center rounded-full text-ink hover:bg-line/60">
        <svg viewBox="0 0 24 24" className="w-[22px] h-[22px]" fill={salvata ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M6 3h12v18l-6-4-6 4z" strokeLinejoin="round" /></svg>
      </button>
    </div>
  )
}

export function Avvisi({ lang, filtri }: { lang: Lang; filtri?: Partial<Filtri> }) {
  const t = TL[lang]
  const [email, setEmail] = useState('')
  const [stato, setStato] = useState<'' | 'invio' | 'ok' | 'err'>('')
  const [err, setErr] = useState('')
  useEffect(() => { try { const c = JSON.parse(localStorage.getItem('lavoro-candidato') || 'null'); if (c?.email) setEmail(c.email) } catch { /* */ } }, [])
  const ts = useTurnstile(lang)   // verifica anti-bot: l'email di conferma parte verso l'indirizzo scritto
  async function invia(e: React.FormEvent) {
    e.preventDefault()
    if (stato === 'invio') return
    setStato('invio'); setErr('')
    const r = await apiLavoro('/avvisi', { method: 'POST', body: JSON.stringify({ email, lang, captcha: ts.token, filtri: { zona: filtri?.zona, settore: filtri?.settore, q: filtri?.q } }) }).catch(() => null)
    if (r?.ok) setStato('ok'); else { setStato('err'); setErr(r?.dati?.error || t.errGen); ts.reset() }
  }
  const riassunto = [filtri?.q, filtri?.zona ? t.zone[filtri.zona] : '', filtri?.settore ? t.settori[filtri.settore] : ''].filter(Boolean).join(' · ')
  return (
    <div className="rounded-2xl border border-line bg-card p-5 sm:p-6">
      <p className="font-cooper font-bold text-ink text-[20px] leading-tight">{t.avvisiTitolo}</p>
      <p className="font-sans text-[15px] text-corpo mt-1.5">{t.avvisiSub}{riassunto && <> <b className="text-ink">{riassunto}</b></>}</p>
      {stato === 'ok' ? (
        <p role="status" className="mt-3 font-sans text-[15px] text-green-700">{t.avvisiOk}</p>
      ) : (
        <form onSubmit={invia} className="mt-3 flex flex-col sm:flex-row lg:flex-col gap-2">
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder={t.avvisiEmail} autoComplete="email" inputMode="email"
            className="flex-1 rounded-full border border-line bg-page px-4 py-3 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-primary" />
          <button type="submit" disabled={stato === 'invio' || !ts.token} className="rounded-full bg-primary text-white font-cooper font-semibold text-[15px] px-5 py-3 disabled:opacity-60">{t.avvisiBtn}</button>
        </form>
      )}
      {stato !== 'ok' && <div ref={ts.ref} className="mt-3 min-h-[65px]" />}
      {stato === 'err' && <p className="mt-2 font-sans text-[14px] text-primary">{err}</p>}
    </div>
  )
}
