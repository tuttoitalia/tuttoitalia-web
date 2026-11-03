'use client'
// Passo 2 del modulo pubblicità, «Chi vuoi raggiungere?» con cartina (variante C scelta da Cirano
// il 26.10.2026 dalla simulazione «Pubblicità, chi vuoi raggiungere: cartina»):
//  - «Per raggio»: CAP o comune (tutti i comuni svizzeri, public/comuni-ch.json, copia di
//    tuttoitalia-platform/src/data/comuni-ch.json) e chilometri con la barra da trascinare;
//  - «Per zone»: Svizzera tedesca, Ticino, Romandia e Italia, dai filtri o toccando la cartina.
// Cartina: public/mappa-ch.json, confini dei cantoni (swiss-maps 2024) raggruppati per regione e
// Italia del Nord (Natural Earth). Telefono: cartina a tutta larghezza sotto i filtri; computer:
// filtri su due colonne e cartina larga quanto il riquadro.
import { useEffect, useMemo, useRef, useState } from 'react'
import type { TestiPubb } from './testi'
import { nomiComune, nomeComuneIn, rangoComune } from '@/lib/nomi-comuni'

type Form = TestiPubb['form']
export type Centro = { nome: string; cap: string; lat: number; lon: number }
type Mappa = { tedesca: string; romandia: string; ticino: string; laghi: string; italia: string; vicini: string; kmPx: number; proj: { ox: number; oy: number; kx: number; ky: number; lon0: number; lat1: number } }
type Comune = [string, string, number, number, string] // nome, cantone, lon, lat, "cap cap ..."

let mappaCache: Promise<Mappa | null> | null = null
let comuniCache: Promise<Comune[]> | null = null
const caricaMappa = () => (mappaCache ??= fetch('/mappa-ch.json').then(r => (r.ok ? r.json() : null)).catch(() => null))
const caricaComuni = () => (comuniCache ??= fetch('/comuni-ch.json').then(r => (r.ok ? r.json() : [])).catch(() => []))
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

type Lingua = 'it' | 'de' | 'fr' | 'en'

function cerca(comuni: Comune[], q: string, lingua: Lingua): Centro[] {
  const t = norm(q)
  if (t.length < 2) return []
  const cap = t.match(/^\d{2,4}/)?.[0]
  const nome = t.replace(/^\d{2,4}\s*/, '')
  const out: { c: Centro; p: number; g: number }[] = []
  for (const [n, , lon, lat, caps] of comuni) {
    let p = -1
    let capScelto = caps.split(' ')[0] || ''
    if (cap) {
      const trovato = caps.split(' ').find(c => c.startsWith(cap))
      if (!trovato) continue
      capScelto = trovato
      p = trovato === cap ? 0 : 1
      if (nome && !nomiComune(n).some(nn => nn.startsWith(nome))) continue
    } else p = rangoComune(n, t)
    if (p < 0) continue
    out.push({ c: { nome: nomeComuneIn(n, lingua), cap: capScelto, lat, lon }, p, g: caps.split(' ').length })
  }
  // a parità, prima le città grandi (più CAP): «Luce» propone Lucerna prima di Lucens
  return out.sort((a, b) => a.p - b.p || b.g - a.g || a.c.nome.length - b.c.nome.length).slice(0, 6).map(x => x.c)
}

export default function PubblicoMappa({ idp = '', lingua = 'it', visibile, f, zone, setZone, cambiaZona, rubriche, cambiaRubrica, modo, setModo, centro, setCentro, km, setKm }: {
  idp?: string; lingua?: Lingua; visibile: boolean; f: Form; zone: string[]; setZone: (z: string[]) => void; cambiaZona: (v: string, on: boolean) => void
  rubriche: string[]; cambiaRubrica: (v: string, on: boolean) => void
  modo: 'raggio' | 'zone'; setModo: (m: 'raggio' | 'zone') => void
  centro: Centro | null; setCentro: (c: Centro | null) => void; km: number; setKm: (k: number) => void
}) {
  const M = f.mappa
  const [mappa, setMappa] = useState<Mappa | null>(null)
  const [comuni, setComuni] = useState<Comune[]>([])
  const [testo, setTesto] = useState(centro ? `${centro.cap} ${centro.nome}` : '')
  const [aperto, setAperto] = useState(false)
  const [attivo, setAttivo] = useState(0)
  const box = useRef<HTMLDivElement>(null)

  // la cartina si scarica solo quando si arriva al passo 2
  useEffect(() => { if (visibile && !mappa) caricaMappa().then(setMappa) }, [visibile, mappa])
  const prepara = () => { if (!comuni.length) caricaComuni().then(setComuni) }
  const proposte = useMemo(() => (aperto ? cerca(comuni, testo, lingua) : []), [comuni, testo, aperto, lingua])

  // zone: [0] tutta la Svizzera, [1] tedesca, [2] Ticino, [3] Romandia, [4] Italia (stesso ordine nelle 4 lingue)
  const [TUTTA, TED, TI, ROM, ITA] = f.zone
  const svizzere = [TED, TI, ROM]
  const accesa = (z: string) => (z === ITA ? zone.includes(ITA) : zone.includes(TUTTA) || zone.includes(z))
  function tocca(z: string) {
    setModo('zone')
    const ita = zone.includes(ITA)
    if (z === ITA) { setZone(ita ? zone.filter(x => x !== ITA) : [...zone, ITA]); return }
    const ora = svizzere.filter(s => accesa(s))
    const nuove = ora.includes(z) ? ora.filter(s => s !== z) : [...ora, z]
    const base = nuove.length === 3 ? [TUTTA] : nuove
    setZone(ita ? [...base, ITA] : base)
  }

  function scegli(c: Centro) {
    setCentro(c); setTesto(`${c.cap} ${c.nome}`); setAperto(false)
  }
  function tasto(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAttivo(a => Math.min(a + 1, proposte.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAttivo(a => Math.max(a - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); if (proposte[attivo]) scegli(proposte[attivo]) }
    else if (e.key === 'Escape') setAperto(false)
  }

  // chiude i suggerimenti toccando fuori
  useEffect(() => {
    if (!aperto) return
    const fuori = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setAperto(false) }
    document.addEventListener('pointerdown', fuori)
    return () => document.removeEventListener('pointerdown', fuori)
  }, [aperto])

  const inRaggio = modo === 'raggio'
  const pr = mappa?.proj
  const punto = centro && pr ? { x: pr.ox + (centro.lon - pr.lon0) * pr.kx, y: pr.oy + (pr.lat1 - centro.lat) * pr.ky } : null
  const raggioPx = mappa ? km * (pr!.ky / 111) : 0
  const scelte = [TED, TI, ROM, ITA].filter(accesa)
  const riepilogo = inRaggio
    ? (centro ? M.raggio(`${centro.cap} ${centro.nome}`, km) : M.scrivi)
    : (zone.includes(TUTTA) ? [TUTTA, ...(zone.includes(ITA) ? [ITA] : [])].join(' · ') : scelte.length ? scelte.join(' · ') : M.nessuna)
  const perc = `${((km - 5) / 145) * 100}%`

  const ETICHETTE: [string, number, number][] = [[TED, 470, 185], [ROM, 210, 290], [TI, 512, 382], [ITA, 380, 528]]

  return (
    <div className="pmappa">
      <div className="pmappa__filtri">
        <div className="pmappa__col">
          <div className="pseg" role="tablist" aria-label={f.dove}>
            <button type="button" role="tab" aria-selected={inRaggio} className={inRaggio ? 'on' : ''} onClick={() => setModo('raggio')}>{M.perRaggio}</button>
            <button type="button" role="tab" aria-selected={!inRaggio} className={!inRaggio ? 'on' : ''} onClick={() => setModo('zone')}>{M.perZone}</button>
          </div>

          {inRaggio ? (
            <div className="praggio">
              <div className="praggio__riga">
                <div className="praggio__campo" ref={box}>
                  <label htmlFor={`${idp}p-luogo`}>{M.capComune}</label>
                  <input id={`${idp}p-luogo`} type="text" inputMode="search" autoComplete="off" value={testo} placeholder={M.esempio}
                    role="combobox" aria-expanded={aperto && proposte.length > 0} aria-controls={`${idp}p-luoghi`} aria-autocomplete="list"
                    onFocus={() => { prepara(); setAperto(true) }}
                    onChange={e => { setTesto(e.target.value); setAperto(true); setAttivo(0); if (centro) setCentro(null) }}
                    onKeyDown={tasto} />
                  {aperto && proposte.length > 0 && (
                    <ul id={`${idp}p-luoghi`} role="listbox" className="praggio__lista">
                      {proposte.map((c, i) => (
                        <li key={`${c.cap}-${c.nome}`} role="option" aria-selected={i === attivo}>
                          <button type="button" className={i === attivo ? 'on' : ''} onPointerDown={e => e.preventDefault()} onClick={() => scegli(c)}>
                            <b>{c.cap}</b> {c.nome}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <output className="praggio__km" htmlFor={`${idp}p-km`}><b>{km}</b><span>{M.km}</span></output>
              </div>
              <p className={`praggio__stato ${centro ? 'ok' : ''}`}>
                {centro ? `${M.centro}: ${centro.cap} ${centro.nome}` : testo.trim().length >= 2 && comuni.length && !proposte.length ? M.nonTrovato : M.scrivi}
              </p>
              <input id={`${idp}p-km`} className="praggio__barra" type="range" min={5} max={150} step={5} value={km}
                onChange={e => setKm(Number(e.target.value))} aria-label={M.raggioKm} style={{ ['--p' as string]: perc }} />
              <div className="praggio__scala" aria-hidden><span>5</span><span>25</span><span>50</span><span>75</span><span>100</span><span>150 {M.km}</span></div>
            </div>
          ) : (
            <div className="pscelte pscelte--zone" role="group" aria-label={f.dove}>
              {f.zone.map(z => (
                <label className="pscelta" key={z}>
                  <input type="checkbox" name="zona" value={z} checked={zone.includes(z)} onChange={e => cambiaZona(z, e.target.checked)} />
                  <span>{z}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="pmappa__col">
          <p className="psotto" id={`${idp}pz-int`}>{f.interessi}</p>
          <div className="pscelte pscelte--riga" role="group" aria-labelledby={`${idp}pz-int`}>
            {f.rubricheScelta.map(r => (
              <label className="pscelta" key={r}>
                <input type="checkbox" name="rubrica" value={r} checked={rubriche.includes(r)} onChange={e => cambiaRubrica(r, e.target.checked)} />
                <span>{r}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <figure className="pmappa__carta">
        <svg viewBox="0 0 800 560" role="img" aria-label={`${M.aria}: ${riepilogo}`}>
          {mappa && (
            <>
              <path d={mappa.vicini} className="pm-vicini" />
              <path d={mappa.italia} className={`pm-zona ${!inRaggio && accesa(ITA) ? 'on' : ''}`} onClick={() => tocca(ITA)} />
              {([['tedesca', TED], ['romandia', ROM], ['ticino', TI]] as const).map(([k, z]) => (
                <path key={k} d={mappa[k]} className={`pm-zona ${!inRaggio && accesa(z) ? 'on' : ''}`} onClick={() => tocca(z)} />
              ))}
              <path d={mappa.laghi} className="pm-laghi" />
              {ETICHETTE.map(([z, x, y]) => (
                <text key={z} x={x} y={y} textAnchor="middle" className={`pm-nome ${!inRaggio && accesa(z) ? 'on' : ''}`}>{z}</text>
              ))}
              {inRaggio && punto && (
                <>
                  <circle cx={punto.x} cy={punto.y} r={raggioPx} className="pm-raggio" />
                  <circle cx={punto.x} cy={punto.y} r={11} className="pm-punto" />
                </>
              )}
            </>
          )}
        </svg>
        <figcaption className="pmappa__riepilogo"><i aria-hidden />{riepilogo}</figcaption>
      </figure>
      {!inRaggio && <p className="pmappa__nota">{M.tocca}</p>}
    </div>
  )
}
