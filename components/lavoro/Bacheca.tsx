'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from '@/components/Link'
import { useTurnstile } from '@/lib/useTurnstile'
import { TLL, PaginaAnnunci, BarraAnnunci, IntestazioneAnnunci, BottoneSalvaRicerca, ColonneAnnunci, TipoAnnuncio, GruppoScelte, SchedaAnnuncio, GrigliaAnnunci, InvitoInserisci, fondoDa } from '@/components/lavoro/LayoutLavoro'
import type { Lang } from '@/lib/i18n'
import { nomiCitta } from '@/lib/eventi-i18n'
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


type Filtri = { q: string; zona: string; settore: string; fascia: string; salvate: boolean }
const VUOTI: Filtri = { q: '', zona: '', settore: '', fascia: '', salvate: false }
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')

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
      && (!q || norm(`${o.titolo} ${o.azienda} ${nomiCitta(o.localita)} ${o.cantone || ''} ${t.settori[o.settore || ''] || ''}`).includes(q)))
  }, [offerte, f, salvate, t])

  const set = <K extends keyof Filtri>(k: K, v: Filtri[K]) => setF(p => ({ ...p, [k]: v }))
  const attivi = !!(f.q || f.zona || f.settore || f.fascia || f.salvate)
  function toggleSalva(id: string) {
    const nuove = salvate.includes(id) ? salvate.filter(x => x !== id) : [id, ...salvate]
    setSalvate(nuove); scriviSalvate(nuove)
  }

  const p = PIU[lang]
  const l = TLL[lang]
  const settori = SETTORI.map(x => [x, t.settori[x]] as [string, string])
  const zone = ZONE.map(z => [z, t.zone[z]] as [string, string])
  const pubblica = `${PREF[lang]}/lavoro/pubblica`
  const nFiltri = [f.zona, f.fascia, f.salvate ? '1' : ''].filter(Boolean).length

  // Variante B2 della simulazione «Lavoro: varianti premium» (Cirano 30.10.2026): bacheca di annunci a schede
  return (
    <div className="container-tt">
      <PaginaAnnunci>
        <BarraAnnunci lang={lang} attiva="offerte" q={f.q} onQ={v => set('q', v)}
          luogo={{ valore: f.zona, onCambia: v => set('zona', v), opzioni: zone }} inserisci={{ href: pubblica }}
          settori={{ valore: f.settore, onCambia: v => set('settore', v), opzioni: settori }} />

        {avviso && (
          <div role="status" className="mt-4 rounded-xl border border-line bg-card px-4 py-3 font-sans text-[15px] text-ink flex items-start gap-3">
            <span className="flex-1">{avviso}</span>
            <button type="button" onClick={() => setAvviso(null)} className="text-meta text-[20px] leading-none px-1" aria-label={t.chiudi}>×</button>
          </div>
        )}

        <IntestazioneAnnunci lang={lang} attiva="offerte" luogo={f.zona ? t.zone[f.zona] : t.ovunque}
          titolo={l.h1Offerte} conteggio={t.risultati(lista.length)}
          azioni={<>
            {attivi && <button type="button" onClick={() => setF(VUOTI)} className="px-1 font-sans text-[14px] text-primary underline underline-offset-2">{t.azzera}</button>}
            <BottoneSalvaRicerca lang={lang} href="#avvisi" />
          </>} />

        <ColonneAnnunci lang={lang} attivi={nFiltri}
          filtri={<>
            <TipoAnnuncio lang={lang} attiva="offerte" />
            <GruppoScelte titolo={l.cantone} valore={f.zona} onCambia={v => set('zona', v)} opzioni={zone} tutte={t.ovunque} />
            <GruppoScelte titolo={p.orario} valore={f.fascia} onCambia={v => set('fascia', v)} opzioni={FASCE.map(x => [x, t.fasce[x]] as [string, string])} tutte={t.tutti} />
            {salvate.length > 0 && (
              <label className="flex items-center gap-2.5 border-t border-line pt-4 font-sans text-[14.5px] text-ink cursor-pointer">
                <input type="checkbox" checked={f.salvate} onChange={e => set('salvate', e.target.checked)} className="w-[18px] h-[18px] accent-[#c30d0d]" />
                {t.salvate} ({salvate.length})
              </label>
            )}
          </>}
          >
          {lista.length === 0 ? (
            <div className="rounded-2xl border border-line bg-card px-5 py-8 text-center">
              <p className="font-cooper font-semibold text-ink text-[19px]">{t.nessuno}</p>
              <p className="font-sans text-corpo text-[15px] mt-1.5 max-w-[460px] mx-auto">{t.nessunoSub}</p>
            </div>
          ) : (
            <GrigliaAnnunci>
              {lista.map(o => (
                <li key={o.id} className="flex">
                  <Scheda o={o} lang={lang} href={hrefOfferta(o, lang, statici)} salvata={salvate.includes(o.id)} onSalva={() => toggleSalva(o.id)} />
                </li>
              ))}
            </GrigliaAnnunci>
          )}
          {/* Avvisi in fondo all'elenco: la verifica anti-bot e' larga 300 px, nella colonna dei filtri non ci sta */}
          <div className="mt-6 grid gap-4 xl:grid-cols-2 xl:items-start">
            <Avvisi lang={lang} filtri={f} />
            <InvitoInserisci lang={lang} href={pubblica} />
          </div>
          <p className="mt-5 font-sans text-[14px] text-corpo">{p.perAziende}: <a href={`${PREF[lang]}/lavoro/aziende`} className="underline underline-offset-[3px] hover:text-primary">{t.mandaci}</a></p>
        </ColonneAnnunci>
      </PaginaAnnunci>
    </div>
  )
}

function Scheda({ o, lang, href, salvata, onSalva }: { o: Offerta; lang: Lang; href: string; salvata: boolean; onSalva: () => void }) {
  const t = TL[lang]
  const contratto = o.contratto ? t.contratti[o.contratto] : null
  // Riga verde come il prezzo nei siti di annunci: grado e contratto, altrimenti lo stipendio.
  const riga = [fmtPerc(o), contratto].filter(Boolean).join(' · ') || fmtStipendio(o, lang)
  return (
    <SchedaAnnuncio titolo={o.titolo} href={href} fondo={fondoDa(o.azienda || o.id)}
      figura={<span className="rounded-2xl bg-white p-1.5 shadow-[0_4px_14px_rgba(0,0,0,.08)]"><Logo o={o} misura="w-[68px] h-[68px] text-[26px]" /></span>}
      etichetta={eNuova(o) ? t.nuova : null} riga={riga}
      chi={o.verificata ? `${o.azienda} · ${t.verificata}` : o.azienda} luogo={fmtLuogo(o)} quando={fmtQuando(o.pubblicato_at, lang)}
      salva={{ attivo: salvata, onClick: onSalva, etichetta: salvata ? t.salvata : t.salva }} />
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
    <div id="avvisi" className="scroll-mt-28 rounded-[20px] border border-line bg-card p-[22px]">
      <div aria-hidden className="mb-3.5 grid h-[42px] w-[42px] place-items-center rounded-xl bg-primary/10 text-primary">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></svg>
      </div>
      <p className="font-cooper font-bold text-ink text-[20px] leading-tight">{t.avvisiTitolo}</p>
      <p className="font-sans text-[15px] text-corpo mt-1.5">{t.avvisiSub}{riassunto && <> <b className="text-ink">{riassunto}</b></>}</p>
      {stato === 'ok' ? (
        <p role="status" className="mt-3 font-sans text-[15px] text-green-700 dark:text-[rgb(var(--ev-verde-testo))]">{t.avvisiOk}</p>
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
