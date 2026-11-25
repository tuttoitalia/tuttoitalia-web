'use client'

import { type CSSProperties, type KeyboardEvent, useState } from 'react'
import { CANTONI, CARTINA, type Cantone, type DatiCantone, datiCantone } from '@/lib/cartina-svizzera'
import type { Lang } from '@/lib/i18n'

// Cartina della Svizzera con i 26 cantoni selezionabili, da riusare in altre pagine (Cirano, 25.11.2026;
// la prima e' la guida ristoranti, components/rubrica/CartinaGuida.tsx). Passando sopra un cantone si
// illumina e compare il nome; con onScegli i cantoni diventano bottoni (anche da tastiera).
//   <CartinaSvizzera lang="it" etichetta="Cartina" scelto={k} onScegli={setK} info={k => '10 locali'} />
// Tavolozze (prop tinte): «rosso» (la prima, quattro toni), «avorio» (guida ristoranti, scelta da Cirano il
// 25.11.2026) e «linea» (cartina a contorni con il numero per cantone: piace a Cirano, tenuta per un altro
// progetto; con conteggi mostra i numeri). In avorio e linea i cantoni in «pieni» hanno il colore pieno, gli
// altri quello chiaro. Colori singoli: variabili CSS --cc-*, da cambiare con la prop stile. «mini» = miniatura
// senza nomi. I nomi diventano sigle quando la cartina e' stretta (container query).
const CSS = `
.cc{container-type:inline-size;position:relative;--cc-bordo:rgb(var(--card));--cc-ombra:rgba(19,19,19,.25);--cc-t-luce:#131313;--cc-t-scelto:#fff}
.cc-rosso{--cc-1:#c13333;--cc-2:#cc6055;--cc-3:#da8a7a;--cc-4:#e6b2a6;--cc-luce:#ffc53d;--cc-scelto:#0c3b26;--cc-ombra:rgba(255,197,61,.95);--cc-t-luce:#4a0f0f}
.cc-avorio{--cc-no:#f3efe8;--cc-si:#dccbb4;--cc-luce:#e58a82;--cc-scelto:#c30d0d;--cc-bordo:rgb(var(--bg));--cc-t-no:#6a6252;--cc-t-si:#3b2f1c}
.cc-linea{--cc-no:#fbfaf7;--cc-si:#dfeae3;--cc-luce:#2d6a4c;--cc-scelto:#0c3b26;--cc-bordo:#8ea698;--cc-t-no:#57645c;--cc-t-si:#0c3b26;--cc-t-luce:#fff;--cc-num:#0c3b26}
[data-theme="dark"] .cc-avorio{--cc-no:#2b2926;--cc-si:#6a5a44;--cc-luce:#e58a82;--cc-scelto:#d8332f;--cc-t-no:#b9b1a3;--cc-t-si:#f6eddd}
[data-theme="dark"] .cc-linea{--cc-no:#1a1d1c;--cc-si:#22372d;--cc-luce:#3f8a66;--cc-scelto:#1f6b49;--cc-bordo:#5f7a6c;--cc-t-no:#a9b8b0;--cc-t-si:#d5e9de;--cc-num:#1f6b49}
.cc svg{display:block;width:100%;height:auto;overflow:visible}
.cc-k{stroke:var(--cc-bordo);stroke-width:1.2;stroke-linejoin:round;outline:none;transition:fill .15s;-webkit-tap-highlight-color:transparent}
.cc-k[role=button]{cursor:pointer}
.cc-mini .cc-k,.cc-mini .cc-sopra{stroke-width:2.6}
.cc-sopra{pointer-events:none;stroke:var(--cc-bordo);stroke-width:2.4;stroke-linejoin:round}
.cc-luce{filter:drop-shadow(0 2px 7px var(--cc-ombra))}
.cc text{pointer-events:none;text-anchor:middle;dominant-baseline:central;font-weight:700;font-size:16px}
.cc .cc-nomi .cc-breve{font-size:14px}
.cc .cc-sigle{display:none}
.cc .cc-sigle text{font-size:25px}
.cc .cc-sigle .cc-breve{font-size:20px}
.cc .cc-num text{font-size:14px;fill:#fff}
.cc .cc-num circle{fill:var(--cc-num,#0c3b26);stroke:#fff;stroke-width:1.5;pointer-events:none}
@container (max-width:560px){.cc .cc-nomi,.cc .cc-num{display:none}.cc .cc-sigle{display:block}}
.cc-mini .cc-nomi,.cc-mini .cc-sigle,.cc-mini .cc-num{display:none!important}
`
const SCURO = '#4a0f0f'

export default function CartinaSvizzera({ lang, scelto, onScegli, info, etichetta, tinte = 'rosso', pieni, conteggi, mini, evidenzia, onSopra, stile, className = '' }: {
  lang: Lang
  scelto?: Cantone | null
  onScegli?: (k: Cantone) => void
  /** Seconda riga del fumetto, es. «10 locali» */
  info?: (k: Cantone) => string
  /** Nome accessibile della cartina */
  etichetta: string
  tinte?: 'rosso' | 'avorio' | 'linea'
  /** Cantoni con il colore pieno (tavolozze avorio e linea) */
  pieni?: Set<Cantone>
  /** Numero da scrivere sui cantoni pieni */
  conteggi?: (k: Cantone) => number
  mini?: boolean
  /** Cantone acceso da fuori, per esempio da un elenco accanto (senza fumetto) */
  evidenzia?: Cantone | null
  onSopra?: (k: Cantone | null) => void
  stile?: CSSProperties
  className?: string
}) {
  const [sopra, setSopraQui] = useState<Cantone | null>(null)
  const setSopra = (k: Cantone | null) => { setSopraQui(k); onSopra?.(k) }
  const acceso = sopra ?? evidenzia ?? null
  const luce = datiCantone(acceso)
  const fumetto = datiCantone(sopra)
  const rosso = tinte === 'rosso'
  const sel = datiCantone(scelto)
  const tasto = (e: KeyboardEvent, k: Cantone) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    onScegli?.(k)
  }
  const colore = (c: DatiCantone) => {
    if (c.fuori) return 'rgb(var(--ink))'
    if (c.k === acceso) return 'var(--cc-t-luce)'
    if (c.k === scelto) return 'var(--cc-t-scelto)'
    if (!rosso) return pieni?.has(c.k) ? 'var(--cc-t-si)' : 'var(--cc-t-no)'
    return c.tono > 2 ? SCURO : '#fff'
  }
  const riempi = (c: DatiCantone) => (rosso ? `var(--cc-${c.tono})` : pieni?.has(c.k) ? 'var(--cc-si)' : 'var(--cc-no)')
  return (
    <div className={`cc cc-${tinte} ${mini ? 'cc-mini' : ''} ${className}`} style={stile}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <svg viewBox={`0 0 ${CARTINA.w} ${CARTINA.h}`} role="group" aria-label={etichetta} onPointerLeave={() => setSopra(null)}>
        {CANTONI.map(c => (
          <path key={c.k} d={c.d} data-cantone={c.k} className="cc-k" fillRule="evenodd" style={{ fill: riempi(c) }}
            {...(onScegli ? { role: 'button', tabIndex: 0, 'aria-pressed': c.k === scelto, onClick: () => { setSopra(null); onScegli(c.k) }, onKeyDown: (e: KeyboardEvent) => tasto(e, c.k) } : {})}
            aria-label={[c.nome[lang], info?.(c.k)].filter(Boolean).join(', ')}
            onPointerEnter={e => { if (e.pointerType !== 'touch') setSopra(c.k) }} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setSopra(c.k) }} onBlur={() => setSopra(null)} />
        ))}
        {sel && <path d={sel.d} className="cc-sopra" fillRule="evenodd" style={{ fill: 'var(--cc-scelto)' }} />}
        {luce && <path d={luce.d} className="cc-sopra cc-luce" fillRule="evenodd" style={{ fill: 'var(--cc-luce)' }} />}
        <g className="cc-nomi font-sans" aria-hidden="true">
          {CANTONI.map(c => <text key={c.k} x={c.e[0]} y={c.e[1]} className={c.breve ? 'cc-breve' : undefined} style={{ fill: colore(c) }}>{c.breve ? c.k : c.nome[lang]}</text>)}
        </g>
        <g className="cc-sigle font-sans" aria-hidden="true">
          {CANTONI.map(c => <text key={c.k} x={c.e[0]} y={c.e[1]} className={c.breve ? 'cc-breve' : undefined} style={{ fill: colore(c) }}>{c.k}</text>)}
        </g>
        {conteggi && (
          <g className="cc-num font-sans" aria-hidden="true">
            {CANTONI.filter(c => pieni?.has(c.k)).map(c => {
              const y = c.fuori || c.k === 'GE' ? c.e[1] - 24 : c.e[1] + 25
              return <g key={c.k}><circle cx={c.e[0]} cy={y} r="13" /><text x={c.e[0]} y={y}>{conteggi(c.k)}</text></g>
            })}
          </g>
        )}
      </svg>
      {fumetto && (
        <div aria-hidden="true" className="pointer-events-none absolute z-10 w-max max-w-[200px] -translate-x-1/2 -translate-y-full rounded-lg bg-[#17140F] px-3 py-1.5 text-center font-sans text-[14px] leading-5 text-white shadow-[0_4px_14px_rgba(0,0,0,0.3)]"
          style={{ left: `${Math.min(mini ? 66 : 82, Math.max(mini ? 34 : 16, (fumetto.e[0] / CARTINA.w) * 100))}%`, top: `calc(${(fumetto.e[1] / CARTINA.h) * 100}% - 18px)` }}>
          <b className="block font-cooper">{fumetto.nome[lang]}</b>
          {info && <span className="block text-[13px] text-[#E9C77B]">{info(fumetto.k)}</span>}
        </div>
      )}
    </div>
  )
}
