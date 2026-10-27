'use client'
// Pannello «La tua zona» della fascia «Dalla tua regione» (variante B della simulazione «La tua
// zona, CAP prima», scelta da Cirano il 27.10.2026): due schede, «Il mio CAP» (aperta per prima)
// e «La mia regione». Nel CAP: campo con i suggerimenti dei comuni svizzeri (public/comuni-ch.json),
// scelte rapide con le città grandi e «Vicino a me» (posizione del telefono). Telefono: pannello
// che sale dal basso sopra la pagina oscurata; computer: tendina sotto la pillola.
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import type { Lang } from '@/lib/i18n'
import { type Zona, type ZonaFascia, ZONE, ZONA_LABEL, CANTONE_ZONA, zonaDaCap } from '@/lib/regioni'

export type Posizione = { z: ZonaFascia; lat: number; lon: number; label: string }
type Comune = [string, string, number, number, string] // nome, cantone, lon, lat, "cap cap ..."

const T: Record<Lang, { cap: string; regione: string; campo: string; rapide: string; vicino: string; automatica: string; chiudi: string; nonTrovato: string; noGps: string; zona: string }> = {
  it: { cap: 'Il mio CAP', regione: 'La mia regione', campo: 'Scrivi il CAP o la località', rapide: 'Scelte rapide', vicino: 'Vicino a me', automatica: 'Posizione automatica', chiudi: 'Chiudi', nonTrovato: 'Località non trovata in Svizzera o in Italia', noGps: 'Posizione del dispositivo non disponibile', zona: 'La tua zona' },
  de: { cap: 'Meine PLZ', regione: 'Meine Region', campo: 'PLZ oder Ort eingeben', rapide: 'Schnellauswahl', vicino: 'In meiner Nähe', automatica: 'Automatischer Standort', chiudi: 'Schliessen', nonTrovato: 'Ort in der Schweiz oder in Italien nicht gefunden', noGps: 'Gerätestandort nicht verfügbar', zona: 'Deine Region' },
  fr: { cap: 'Mon NPA', regione: 'Ma région', campo: 'Indique ton NPA ou ta localité', rapide: 'Choix rapide', vicino: 'Près de moi', automatica: 'Position automatique', chiudi: 'Fermer', nonTrovato: 'Localité introuvable en Suisse ou en Italie', noGps: 'Position de l’appareil indisponible', zona: 'Ta région' },
  en: { cap: 'My postcode', regione: 'My region', campo: 'Enter your postcode or town', rapide: 'Quick picks', vicino: 'Near me', automatica: 'Automatic location', chiudi: 'Close', nonTrovato: 'Place not found in Switzerland or Italy', noGps: 'Device location not available', zona: 'Your region' },
}
const CITTA_ZONA: Record<Zona, Record<Lang, string>> = {
  tedesca: { it: 'Zurigo, Basilea, Berna, Lucerna', de: 'Zürich, Basel, Bern, Luzern', fr: 'Zurich, Bâle, Berne, Lucerne', en: 'Zurich, Basel, Bern, Lucerne' },
  francese: { it: 'Ginevra, Losanna, Friburgo', de: 'Genf, Lausanne, Freiburg', fr: 'Genève, Lausanne, Fribourg', en: 'Geneva, Lausanne, Fribourg' },
  italiana: { it: 'Lugano, Bellinzona, Locarno', de: 'Lugano, Bellinzona, Locarno', fr: 'Lugano, Bellinzone, Locarno', en: 'Lugano, Bellinzona, Locarno' },
}
// scelte rapide: CAP, nome per lingua, coordinate del centro
const RAPIDE: { cap: string; nome: Record<Lang, string>; lat: number; lon: number; z: Zona }[] = [
  { cap: '8001', nome: { it: 'Zurigo', de: 'Zürich', fr: 'Zurich', en: 'Zurich' }, lat: 47.3769, lon: 8.5417, z: 'tedesca' },
  { cap: '4051', nome: { it: 'Basilea', de: 'Basel', fr: 'Bâle', en: 'Basel' }, lat: 47.5596, lon: 7.5886, z: 'tedesca' },
  { cap: '3011', nome: { it: 'Berna', de: 'Bern', fr: 'Berne', en: 'Bern' }, lat: 46.948, lon: 7.4474, z: 'tedesca' },
  { cap: '6900', nome: { it: 'Lugano', de: 'Lugano', fr: 'Lugano', en: 'Lugano' }, lat: 46.0037, lon: 8.9511, z: 'italiana' },
  { cap: '1201', nome: { it: 'Ginevra', de: 'Genf', fr: 'Genève', en: 'Geneva' }, lat: 46.2044, lon: 6.1432, z: 'francese' },
]

let comuniCache: Promise<Comune[]> | null = null
const caricaComuni = () => (comuniCache ??= fetch('/comuni-ch.json').then(r => (r.ok ? r.json() : [])).catch(() => []))
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
const zonaComune = (cantone: string, cap: string): Zona | null => (cantone === 'GR' && cap) || !CANTONE_ZONA[cantone] ? zonaDaCap(cap) : CANTONE_ZONA[cantone]

function cerca(comuni: Comune[], q: string): Posizione[] {
  const t = norm(q)
  if (t.length < 2) return []
  const cap = t.match(/^\d{2,4}/)?.[0]
  const nome = t.replace(/^\d{2,4}\s*/, '')
  const out: { p: Posizione; r: number }[] = []
  for (const [n, cant, lon, lat, caps] of comuni) {
    const nn = norm(n)
    let r = -1
    let c = caps.split(' ')[0] || ''
    if (cap) {
      const trovato = caps.split(' ').find(x => x.startsWith(cap))
      if (!trovato || (nome && !nn.startsWith(nome))) continue
      c = trovato; r = trovato === cap ? 0 : 1
    } else if (nn.startsWith(t)) r = nn === t ? 0 : 1
    else if (nn.includes(t)) r = 2
    if (r < 0) continue
    const z = zonaComune(cant, c)
    if (!z) continue
    out.push({ p: { z, lat, lon, label: `${c} ${n}` }, r })
  }
  return out.sort((a, b) => a.r - b.r || a.p.label.length - b.p.label.length).slice(0, 5).map(x => x.p)
}

export default function PannelloZona({ lang, zona, onZona, onPosizione, onCerca, onAutomatica, onChiudi }: {
  lang: Lang; zona: ZonaFascia
  onZona: (z: Zona) => void
  onPosizione: (p: Posizione) => void
  onCerca: (testo: string) => Promise<Posizione | null>
  onAutomatica: () => void
  onChiudi: () => void
}) {
  const t = T[lang] || T.it
  const [scheda, setScheda] = useState<'cap' | 'regione'>('cap')
  const [testo, setTesto] = useState('')
  const [comuni, setComuni] = useState<Comune[]>([])
  const [attivo, setAttivo] = useState(0)
  const [errore, setErrore] = useState('')
  const [occupato, setOccupato] = useState(false)
  const campo = useRef<HTMLInputElement>(null)

  useEffect(() => { caricaComuni().then(setComuni) }, [])
  // sul computer il cursore va subito nel campo; sul telefono no, la tastiera coprirebbe il pannello
  useEffect(() => { if (scheda === 'cap' && window.matchMedia('(min-width: 640px)').matches) campo.current?.focus() }, [scheda])
  const proposte = useMemo(() => cerca(comuni, testo), [comuni, testo])

  async function invia(e: FormEvent) {
    e.preventDefault()
    if (proposte[attivo]) { onPosizione(proposte[attivo]); return }
    if (!testo.trim() || occupato) return
    setOccupato(true); setErrore('')
    try { const p = await onCerca(testo); if (p) onPosizione(p); else setErrore(t.nonTrovato) }
    catch { setErrore(t.nonTrovato) } finally { setOccupato(false) }
  }

  function vicino() {
    setErrore('')
    if (!('geolocation' in navigator)) { setErrore(t.noGps); return }
    navigator.geolocation.getCurrentPosition(async g => {
      const lista = comuni.length ? comuni : await caricaComuni()
      const { latitude: la, longitude: lo } = g.coords
      let meglio: Comune | null = null; let d = Infinity
      for (const c of lista) { const x = (c[3] - la) ** 2 + ((c[2] - lo) * 0.68) ** 2; if (x < d) { d = x; meglio = c } }
      // oltre ~30 km dal comune svizzero piu' vicino: fuori dalla Svizzera, decide la ricerca libera
      if (meglio && Math.sqrt(d) * 111 < 30) {
        const cap = meglio[4].split(' ')[0] || ''
        const z = zonaComune(meglio[1], cap)
        if (z) { onPosizione({ z, lat: la, lon: lo, label: `${cap} ${meglio[0]}` }); return }
      }
      setErrore(t.noGps)
    }, () => setErrore(t.noGps), { timeout: 10000, maximumAge: 600000 })
  }

  const sceltaRegione = zona !== 'italia'
  const seg = (on: boolean) => `h-11 rounded-[10px] font-cooper font-bold text-[14.5px] transition ${on ? 'bg-card text-ink shadow-[0_2px_8px_rgba(0,0,0,.12)]' : 'text-corpo hover:text-ink'}`

  return (
    <>
      {/* telefono: pagina oscurata dietro il pannello */}
      <div className="fixed inset-0 z-[89] bg-black/45 sm:hidden" onClick={onChiudi} aria-hidden />
      <div role="dialog" aria-label={t.zona}
        className="fixed inset-x-0 bottom-0 z-[90] max-h-[88vh] overflow-y-auto rounded-t-[24px] bg-card px-[18px] pt-2.5 pb-[calc(22px+env(safe-area-inset-bottom))] shadow-[0_-10px_40px_rgba(0,0,0,.25)]
          sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-[calc(100%+10px)] sm:z-30 sm:w-[400px] sm:max-h-none sm:overflow-visible sm:rounded-2xl sm:border sm:border-line sm:p-[18px] sm:shadow-[0_24px_60px_-20px_rgba(0,0,0,.35)]">
        <div className="mx-auto mb-3 h-[5px] w-11 rounded-full bg-line sm:hidden" aria-hidden />
        <div className="mb-3 flex items-center justify-between sm:hidden">
          <span className="font-cooper font-bold text-[18px] text-ink">{t.zona}</span>
          <button type="button" onClick={onChiudi} aria-label={t.chiudi} className="grid h-10 w-10 place-items-center rounded-full bg-line/60 text-ink">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        {sceltaRegione && (
          <div className="grid grid-cols-2 gap-1 rounded-[14px] bg-line/60 p-1" role="tablist">
            <button type="button" role="tab" aria-selected={scheda === 'cap'} onClick={() => setScheda('cap')} className={seg(scheda === 'cap')}>{t.cap}</button>
            <button type="button" role="tab" aria-selected={scheda === 'regione'} onClick={() => setScheda('regione')} className={seg(scheda === 'regione')}>{t.regione}</button>
          </div>
        )}

        {(scheda === 'cap' || !sceltaRegione) ? (
          <div className="mt-3.5">
            <form onSubmit={invia} className="relative">
              <label className="flex h-14 items-center gap-2.5 rounded-2xl border-2 border-[#0a7343] bg-card pl-3.5 pr-1.5 focus-within:shadow-[0_0_0_4px_rgba(10,115,67,.14)]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c1121f" strokeWidth="2.2" aria-hidden className="flex-none"><path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2.2" /></svg>
                <span className="sr-only">{t.campo}</span>
                <input ref={campo} value={testo} onChange={e => { setTesto(e.target.value); setAttivo(0); setErrore('') }}
                  onKeyDown={e => {
                    if (e.key === 'ArrowDown') { e.preventDefault(); setAttivo(a => Math.min(a + 1, proposte.length - 1)) }
                    else if (e.key === 'ArrowUp') { e.preventDefault(); setAttivo(a => Math.max(a - 1, 0)) }
                  }}
                  inputMode="search" autoComplete="off" placeholder={t.campo} aria-autocomplete="list" aria-expanded={proposte.length > 0}
                  className="min-w-0 flex-1 bg-transparent font-sans text-[17px] font-semibold text-ink outline-none placeholder:font-normal placeholder:text-corpo" />
                <button type="submit" disabled={occupato || !testo.trim()} className="h-11 rounded-xl bg-[#0a7343] px-[18px] font-cooper font-bold text-[15px] text-white disabled:opacity-50">OK</button>
              </label>
              {proposte.length > 0 && (
                <ul role="listbox" className="mt-1.5 overflow-hidden rounded-[14px] border border-line bg-card">
                  {proposte.map((p, i) => (
                    <li key={p.label} role="option" aria-selected={i === attivo}>
                      <button type="button" onClick={() => onPosizione(p)}
                        className={`flex min-h-12 w-full items-center gap-2.5 border-b border-line/60 px-3.5 text-left font-sans text-[15.5px] text-ink last:border-0 ${i === attivo ? 'bg-line/50' : 'hover:bg-line/40'}`}>
                        <b className="min-w-[46px] text-[#0a7343]">{p.label.split(' ')[0]}</b>{p.label.split(' ').slice(1).join(' ')}
                        <span className="ml-auto text-[12px] text-corpo">{p.z === 'italia' ? '' : ZONA_LABEL[p.z as Zona][lang]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </form>
            {errore && <p className="mt-2 text-[13px] text-primary">{errore}</p>}
            <p className="mt-3.5 font-cooper font-bold text-[11px] uppercase tracking-[.14em] text-corpo">{t.rapide}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={vicino}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border-[1.5px] border-[#0a7343] px-3.5 font-sans text-[14px] font-bold text-[#0a7343]">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></svg>
                {t.vicino}
              </button>
              {RAPIDE.map(r => (
                <button key={r.cap} type="button" onClick={() => onPosizione({ z: r.z, lat: r.lat, lon: r.lon, label: `${r.cap} ${r.nome[lang]}` })}
                  className="h-10 rounded-full border-[1.5px] border-line bg-line/30 px-3.5 font-sans text-[14px] font-semibold text-ink hover:border-ink">
                  {r.nome[lang]}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-3.5 grid gap-2">
            {ZONE.map(z => {
              const on = z === zona
              return (
                <button key={z} type="button" aria-pressed={on} onClick={() => onZona(z)}
                  className={`flex min-h-[62px] w-full items-center justify-between gap-3 rounded-[14px] border-[1.5px] px-4 py-2 text-left transition ${on ? 'border-ink bg-ink text-[rgb(var(--bg))]' : 'border-line bg-line/25 text-ink hover:border-ink'}`}>
                  <span>
                    <span className="block font-cooper font-bold text-[15.5px]">{ZONA_LABEL[z][lang]}</span>
                    <span className="block font-sans text-[12.5px] opacity-80">{CITTA_ZONA[z][lang]}</span>
                  </span>
                  <span aria-hidden className={`h-[22px] w-[22px] flex-none rounded-full ${on ? 'border-[6px] border-ink bg-[#22c55e] shadow-[0_0_0_2px_#22c55e]' : 'border-2 border-line'}`} />
                </button>
              )
            })}
          </div>
        )}

        <button type="button" onClick={onAutomatica} className="mt-3.5 inline-flex min-h-10 items-center gap-1.5 text-[13px] text-corpo hover:text-primary">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></svg>
          {t.automatica}
        </button>
      </div>
    </>
  )
}
