'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from '@/components/Link'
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

export function Logo({ o, grande = false, misura }: { o: Pick<Offerta, 'logo' | 'azienda'>; grande?: boolean; misura?: string }) {
  const dim = misura || (grande ? 'w-16 h-16 text-[26px]' : 'w-12 h-12 text-[19px]')
  if (o.logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={o.logo} alt="" loading="lazy" className={`${dim} shrink-0 rounded-xl object-contain bg-white border border-line`} />
  }
  return <div aria-hidden className={`${dim} shrink-0 rounded-xl bg-primary/10 text-primary font-cooper font-bold flex items-center justify-center`}>{(o.azienda || '?').trim().charAt(0).toUpperCase()}</div>
}

// Testi della versione premium della bacheca (22.10.2026), solo qui.
const PIU: Record<Lang, { garanzie: string[]; cercaBtn: string; orario: string; perAziende: string; vantaggi: string[] }> = {
  it: { garanzie: ['Gratis', 'Senza registrazione', 'Candidatura in pochi tocchi'], cercaBtn: 'Cerca', orario: 'Orario', perAziende: 'Per le aziende',
    vantaggi: ['Gratis, sempre', 'Online di solito in giornata', 'Sul sito, nella newsletter e sui social', 'I CV arrivano nella vostra email'] },
  de: { garanzie: ['Kostenlos', 'Ohne Registrierung', 'Bewerbung mit wenigen Klicks'], cercaBtn: 'Suchen', orario: 'Pensum', perAziende: 'Für Firmen',
    vantaggi: ['Immer kostenlos', 'Meist am selben Tag online', 'Auf der Website, im Newsletter und in den sozialen Medien', 'Lebensläufe direkt per E-Mail'] },
  fr: { garanzie: ['Gratuit', 'Sans inscription', 'Candidature en quelques clics'], cercaBtn: 'Rechercher', orario: 'Horaire', perAziende: 'Pour les entreprises',
    vantaggi: ['Toujours gratuit', 'En ligne en général le jour même', 'Sur le site, dans la newsletter et sur les réseaux sociaux', 'Les CV arrivent par e-mail'] },
  en: { garanzie: ['Free', 'No registration', 'Apply in a few taps'], cercaBtn: 'Search', orario: 'Hours', perAziende: 'For employers',
    vantaggi: ['Always free', 'Usually online the same day', 'On the site, in the newsletter and on social media', 'CVs straight to your email'] },
}

const Spunta = ({ className = '' }: { className?: string }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden className={className}><path d="m5 12 5 5 9-10" /></svg>
)

type Filtri = { q: string; zona: string; settore: string; fascia: string; salvate: boolean }
const VUOTI: Filtri = { q: '', zona: '', settore: '', fascia: '', salvate: false }
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')

function Chip({ attivo, onClick, children }: { attivo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={attivo}
      className={`shrink-0 rounded-full border px-3.5 py-2 font-cooper font-semibold text-[14px] leading-none transition-colors ${attivo ? 'bg-ink text-page border-ink' : 'bg-card text-ink border-line hover:border-ink'}`}>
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

  const p = PIU[lang]
  // Prima frase del sottotitolo: "Gratis, senza registrazione" diventa la riga delle spunte.
  const intro = t.sottotitolo.replace(/\.\s.*$/, '.')

  return (
    <div className="container-tt pb-16">
      {/* Testata come le rubriche (22.10.2026): filetto rosso, titolo grande, spunte verdi,
          schede Offerte / Cerco lavoro a destra, una riga nera sotto. */}
      <header className="mt-3.5 mb-6 pb-3.5 border-b-[1.5px] border-black flex flex-col sm:flex-row sm:items-end sm:justify-between gap-x-6 gap-y-4">
        <div className="grid gap-2.5 min-w-0">
          <h1 className="relative pt-3 font-cooper font-bold text-ink text-[32px] sm:text-[40px] leading-none tracking-[-0.025em] before:content-[''] before:absolute before:left-0 before:top-0 before:w-7 before:h-[3px] before:rounded-sm before:bg-primary">{t.titolo}</h1>
          <p className="font-sans text-corpo text-[16px] leading-6 max-w-[640px]">{intro}</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 font-cooper font-semibold text-[13px] text-corpo">
            {p.garanzie.map(g => <li key={g} className="inline-flex items-center gap-1.5"><Spunta className="text-green-700" />{g}</li>)}
          </ul>
        </div>
        <SchedeLavoro lang={lang} attiva="offerte" />
      </header>

      {avviso && (
        <div role="status" className="mb-4 rounded-xl border border-line bg-card px-4 py-3 font-sans text-[15px] text-ink flex items-start gap-3">
          <span className="flex-1">{avviso}</span>
          <button type="button" onClick={() => setAvviso(null)} className="text-meta text-[20px] leading-none px-1" aria-label={t.chiudi}>×</button>
        </div>
      )}

      {/* Desktop: offerte a sinistra, avvisi e box aziende in una colonna a destra che resta ferma
          mentre si scorre. Telefono: una colonna sola, i box scendono sotto la lista. */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-9 lg:items-start">
      <div className="min-w-0">
      {/* Ricerca + filtri: restano in cima mentre si scorre (sul telefono a portata di pollice).
          Una sola barra: mestiere, zona, bottone Cerca (la lista si filtra gia' mentre si scrive;
          il bottone chiude la tastiera del telefono). */}
      <div className="sticky top-[var(--hdr-h,64px)] z-20 -mx-4 px-4 sm:mx-0 sm:px-0 pt-2 pb-3 bg-page/95 backdrop-blur">
        <form onSubmit={e => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur() }}
          className="flex flex-wrap sm:flex-nowrap items-stretch gap-1.5 rounded-2xl border border-line bg-card p-1.5 shadow-[0_10px_30px_rgba(20,16,10,.10)]">
          <label className="flex flex-1 basis-full sm:basis-auto min-w-0 items-center gap-2.5 px-3">
            <span className="sr-only">{t.cerca}</span>
            <svg aria-hidden viewBox="0 0 24 24" className="w-[18px] h-[18px] shrink-0 text-meta" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input type="search" value={f.q} onChange={e => set('q', e.target.value)} placeholder={t.cerca} enterKeyHint="search"
              className="w-full min-w-0 bg-transparent py-3 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none" />
          </label>
          <label className="flex flex-1 sm:flex-none sm:w-[230px] min-w-0 items-center gap-2.5 px-3 border-t sm:border-t-0 sm:border-l border-line">
            <svg aria-hidden viewBox="0 0 24 24" className="w-[18px] h-[18px] shrink-0 text-meta" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2.2" /></svg>
            <select value={f.zona} onChange={e => set('zona', e.target.value)} aria-label={t.ovunque}
              className="w-full min-w-0 cursor-pointer bg-transparent py-3 font-cooper font-semibold text-[16px] text-ink focus:outline-none">
              <option value="">{t.ovunque}</option>
              {ZONE.map(z => <option key={z} value={z}>{t.zone[z]}</option>)}
            </select>
          </label>
          <button type="submit" className="rounded-[11px] bg-primary px-6 py-3 font-cooper font-bold text-[15px] text-white hover:brightness-110 transition">{p.cercaBtn}</button>
        </form>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mt-3 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
          <span className="shrink-0 mr-0.5 font-cooper font-bold text-[11px] tracking-[.14em] uppercase text-corpo">{p.orario}</span>
          {FASCE.map(x => <Chip key={x} attivo={f.fascia === x} onClick={() => set('fascia', f.fascia === x ? '' : x)}>{t.fasce[x]}</Chip>)}
          <span aria-hidden className="shrink-0 w-px h-[22px] bg-line mx-1" />
          <label className={`shrink-0 relative inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 font-cooper font-semibold text-[14px] leading-none ${f.settore ? 'bg-ink text-page border-ink' : 'bg-card text-ink border-line hover:border-ink'}`}>
            <span className="pointer-events-none">{f.settore ? t.settori[f.settore] : t.pSettore}</span>
            <svg aria-hidden width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" className="pointer-events-none"><path d="m6 9 6 6 6-6" /></svg>
            <select value={f.settore} onChange={e => set('settore', e.target.value)} aria-label={t.pSettore} className="absolute inset-0 opacity-0 w-full cursor-pointer text-[16px]">
              <option value="">{t.tutti}</option>
              {SETTORI.map(s => <option key={s} value={s}>{t.settori[s]}</option>)}
            </select>
          </label>
          {salvate.length > 0 && <Chip attivo={f.salvate} onClick={() => set('salvate', !f.salvate)}>{t.salvate} ({salvate.length})</Chip>}
          {attivi && <button type="button" onClick={() => setF(VUOTI)} className="shrink-0 px-2 py-2 font-sans text-[14px] text-primary underline underline-offset-2">{t.azzera}</button>}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mt-5 mb-3">
        <p className="font-cooper font-bold text-[15px] text-ink" aria-live="polite">
          {t.risultati(lista.length)} <span className="font-medium text-corpo">· {f.zona ? t.zone[f.zona] : t.ovunque}</span>
        </p>
        <a href={`${PREF[lang]}/lavoro/pubblica`} className="font-cooper font-bold text-[14px] text-ink border-b-[1.5px] border-primary pb-0.5 hover:text-primary transition-colors">{t.pubblicaGratis}</a>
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
        {/* Box aziende scuro con alone rosso e i vantaggi in elenco (22.10.2026) */}
        <div className="relative overflow-hidden rounded-[20px] bg-[#141414] text-white p-[22px]">
          <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(200,16,46,.45),transparent_70%)]" />
          <p className="relative font-cooper font-bold text-[11px] tracking-[.14em] uppercase text-[#ff9aa8]">{p.perAziende}</p>
          <p className="relative mt-2 font-cooper font-bold text-[22px] leading-tight">{t.aziendeTitolo}</p>
          <p className="relative font-sans text-[15px] leading-6 text-white/80 mt-2">{t.aziendeSub}</p>
          <ul className="relative mt-4 mb-5 grid gap-2.5 font-sans text-[14.5px] text-white/90">
            {p.vantaggi.map(v => <li key={v} className="flex items-start gap-2.5"><Spunta className="mt-0.5 shrink-0 text-[#6fdca6]" />{v}</li>)}
          </ul>
          <a href={`${PREF[lang]}/lavoro/pubblica`} className="relative block rounded-xl bg-white px-5 py-3.5 text-center font-cooper font-bold text-[15px] text-[#111] hover:bg-white/90 transition-colors">{t.pubblicaGratis}</a>
          <a href={`${PREF[lang]}/lavoro/aziende`} className="relative mt-3 block text-center font-sans text-[14px] text-white/80 underline underline-offset-[3px] hover:text-white">{t.mandaci}</a>
        </div>
      </aside>
      </div>
    </div>
  )
}

function Scheda({ o, lang, href, salvata, onSalva }: { o: Offerta; lang: Lang; href: string; salvata: boolean; onSalva: () => void }) {
  const t = TL[lang]
  const stip = fmtStipendio(o, lang)
  const nuova = eNuova(o)
  const luogo = fmtLuogo(o), perc = fmtPerc(o), contratto = o.contratto ? t.contratti[o.contratto] : null
  const etichetta = 'inline-flex items-center gap-1.5 rounded-lg bg-line/50 px-2.5 py-1.5 font-sans text-[13px] leading-none text-ink'
  const ico = 'w-3.5 h-3.5 shrink-0 text-meta'
  // Card premium (22.10.2026): logo grande, etichette con icone, stipendio in verde, filetto
  // rosso sulle offerte nuove, a destra Salva e "Candidati" (che apre l'offerta come il resto della card).
  return (
    <div className="group relative grid grid-cols-[48px_minmax(0,1fr)] sm:grid-cols-[64px_minmax(0,1fr)_auto] gap-x-4 sm:gap-x-[18px] gap-y-3 rounded-[18px] border border-line bg-card p-4 sm:p-5 transition hover:border-ink hover:shadow-[0_10px_30px_rgba(20,16,10,.10)] motion-safe:hover:-translate-y-px">
      {nuova && <span aria-hidden className="absolute -left-px top-5 bottom-5 w-[3px] rounded-r bg-primary" />}
      <Logo o={o} misura="w-12 h-12 sm:w-16 sm:h-16 text-[19px] sm:text-[26px]" />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-[13px] text-meta">
          {nuova && <span className="rounded-md bg-primary px-[7px] py-[3px] font-cooper font-bold text-[10.5px] leading-none tracking-[.12em] uppercase text-white">{t.nuova}</span>}
          <span>{fmtQuando(o.pubblicato_at, lang)}</span>
          {o.verificata && <span className="inline-flex items-center gap-1 font-medium text-green-700"><Spunta className="w-[13px] h-[13px]" />{t.verificata}</span>}
        </div>
        <h2 className="font-cooper font-bold text-ink text-[19px] sm:text-[21px] leading-tight tracking-[-0.01em] mt-1.5">
          {/* L'intera scheda è cliccabile (link esteso con ::after). */}
          <a href={href} className="after:absolute after:inset-0 after:rounded-[18px] after:content-[''] focus:outline-none focus-visible:underline group-hover:text-primary transition-colors">{o.titolo}</a>
        </h2>
        <p className="font-sans text-[15px] text-corpo mt-0.5 truncate">{o.azienda}</p>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {luogo && <span className={etichetta}><svg aria-hidden viewBox="0 0 24 24" className={ico} fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2" /></svg>{luogo}</span>}
          {perc && <span className={etichetta}><svg aria-hidden viewBox="0 0 24 24" className={ico} fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>{perc}</span>}
          {contratto && <span className={etichetta}><svg aria-hidden viewBox="0 0 24 24" className={ico} fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5h6v2" /></svg>{contratto}</span>}
          {stip && <span className={`${etichetta} !bg-green-700/10 !text-green-700 font-medium`}><svg aria-hidden viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /></svg>{stip}</span>}
        </div>
      </div>
      <div className="col-span-2 sm:col-span-1 flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2.5">
        <button type="button" onClick={onSalva} aria-pressed={salvata} aria-label={salvata ? t.salvata : t.salva}
          className={`relative z-10 order-2 sm:order-1 w-10 h-10 flex items-center justify-center rounded-full border transition-colors ${salvata ? 'bg-ink border-ink text-page' : 'bg-card border-line text-ink hover:border-ink'}`}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill={salvata ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2"><path d="M6 3h12v18l-6-4-6 4z" strokeLinejoin="round" /></svg>
        </button>
        <span aria-hidden className="order-1 sm:order-2 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-4 py-2.5 font-cooper font-bold text-[14px] leading-none text-page">
          {t.candidati}
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span>
      </div>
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
    <div className="rounded-[20px] border border-line bg-card p-[22px]">
      <div aria-hidden className="mb-3.5 grid h-[42px] w-[42px] place-items-center rounded-xl bg-primary/10 text-primary">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></svg>
      </div>
      <p className="font-cooper font-bold text-ink text-[20px] leading-tight">{t.avvisiTitolo}</p>
      <p className="font-sans text-[15px] text-corpo mt-1.5">{t.avvisiSub}{riassunto && <> <b className="text-ink">{riassunto}</b></>}</p>
      {stato === 'ok' ? (
        <p role="status" className="mt-3 font-sans text-[15px] text-green-700">{t.avvisiOk}</p>
      ) : (
        <form onSubmit={invia} className="mt-3 flex flex-col sm:flex-row lg:flex-col gap-2">
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder={t.avvisiEmail} autoComplete="email" inputMode="email"
            className="flex-1 rounded-xl border border-line bg-transparent px-3.5 py-3 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-primary" />
          <button type="submit" disabled={stato === 'invio' || !ts.token} className="rounded-xl bg-primary text-white font-cooper font-bold text-[15px] px-5 py-3.5 disabled:opacity-60">{t.avvisiBtn}</button>
        </form>
      )}
      {stato !== 'ok' && <div ref={ts.ref} className="mt-3 min-h-[65px]" />}
      {stato === 'err' && <p className="mt-2 font-sans text-[14px] text-primary">{err}</p>}
    </div>
  )
}
