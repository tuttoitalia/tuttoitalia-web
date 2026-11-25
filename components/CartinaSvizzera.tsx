'use client'

import { type CSSProperties, type KeyboardEvent, useState } from 'react'
import { CANTONI, CARTINA, type Cantone, type DatiCantone, datiCantone } from '@/lib/cartina-svizzera'
import type { Lang } from '@/lib/i18n'

// Cartina della Svizzera con i 26 cantoni selezionabili, da riusare in altre pagine (Cirano, 25.11.2026;
// la prima e' la guida ristoranti, components/rubrica/CartinaGuida.tsx). Passando sopra un cantone si
// illumina e compare il nome; con onScegli i cantoni diventano bottoni (anche da tastiera).
//   <CartinaSvizzera lang="it" etichetta="Cartina" scelto={k} onScegli={setK} info={k => '10 locali'} />
// Colori: variabili CSS --cc-1 .. --cc-4 (toni), --cc-luce (passaggio), --cc-scelto, --cc-bordo, da
// cambiare con la prop stile. I nomi diventano sigle quando la cartina e' stretta (container query).
const CSS = `
.cc{container-type:inline-size;position:relative;--cc-1:#c13333;--cc-2:#cc6055;--cc-3:#da8a7a;--cc-4:#e6b2a6;--cc-luce:#ffc53d;--cc-scelto:#0c3b26;--cc-bordo:rgb(var(--card))}
.cc svg{display:block;width:100%;height:auto;overflow:visible}
.cc-k{stroke:var(--cc-bordo);stroke-width:1.2;stroke-linejoin:round;outline:none;transition:fill .15s;-webkit-tap-highlight-color:transparent}
.cc-k[role=button]{cursor:pointer}
.cc-sopra{pointer-events:none;stroke:var(--cc-bordo);stroke-width:2.4;stroke-linejoin:round}
.cc-luce{filter:drop-shadow(0 0 7px rgba(255,197,61,.95))}
.cc text{pointer-events:none;text-anchor:middle;dominant-baseline:central;font-weight:700;font-size:15px}
.cc .cc-nomi .cc-mini{font-size:13px}
.cc .cc-sigle{display:none}
.cc .cc-sigle text{font-size:25px}
.cc .cc-sigle .cc-mini{font-size:20px}
@container (max-width:560px){.cc .cc-nomi{display:none}.cc .cc-sigle{display:block}}
`
const SCURO = '#4a0f0f'

export default function CartinaSvizzera({ lang, scelto, onScegli, info, etichetta, stile, className = '' }: {
  lang: Lang
  scelto?: Cantone | null
  onScegli?: (k: Cantone) => void
  /** Seconda riga del fumetto, es. «10 locali» */
  info?: (k: Cantone) => string
  /** Nome accessibile della cartina */
  etichetta: string
  stile?: CSSProperties
  className?: string
}) {
  const [sopra, setSopra] = useState<Cantone | null>(null)
  const luce = datiCantone(sopra)
  const sel = datiCantone(scelto)
  const tasto = (e: KeyboardEvent, k: Cantone) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    onScegli?.(k)
  }
  const colore = (c: DatiCantone) => {
    if (c.fuori) return 'rgb(var(--ink))'
    if (c.k === sopra) return SCURO
    if (c.k === scelto) return '#fff'
    return c.tono > 2 ? SCURO : '#fff'
  }
  return (
    <div className={`cc ${className}`} style={stile}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <svg viewBox={`0 0 ${CARTINA.w} ${CARTINA.h}`} role="group" aria-label={etichetta} onPointerLeave={() => setSopra(null)}>
        {CANTONI.map(c => (
          <path key={c.k} d={c.d} data-cantone={c.k} className="cc-k" fillRule="evenodd" style={{ fill: `var(--cc-${c.tono})` }}
            {...(onScegli ? { role: 'button', tabIndex: 0, 'aria-pressed': c.k === scelto, onClick: () => { setSopra(null); onScegli(c.k) }, onKeyDown: (e: KeyboardEvent) => tasto(e, c.k) } : {})}
            aria-label={[c.nome[lang], info?.(c.k)].filter(Boolean).join(', ')}
            onPointerEnter={e => { if (e.pointerType !== 'touch') setSopra(c.k) }} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setSopra(c.k) }} onBlur={() => setSopra(null)} />
        ))}
        {sel && <path d={sel.d} className="cc-sopra" fillRule="evenodd" style={{ fill: 'var(--cc-scelto)' }} />}
        {luce && <path d={luce.d} className="cc-sopra cc-luce" fillRule="evenodd" style={{ fill: 'var(--cc-luce)' }} />}
        <g className="cc-nomi font-sans" aria-hidden="true">
          {CANTONI.map(c => <text key={c.k} x={c.e[0]} y={c.e[1]} className={c.breve ? 'cc-mini' : undefined} style={{ fill: colore(c) }}>{c.breve ? c.k : c.nome[lang]}</text>)}
        </g>
        <g className="cc-sigle font-sans" aria-hidden="true">
          {CANTONI.map(c => <text key={c.k} x={c.e[0]} y={c.e[1]} className={c.breve ? 'cc-mini' : undefined} style={{ fill: colore(c) }}>{c.k}</text>)}
        </g>
      </svg>
      {luce && (
        <div aria-hidden="true" className="pointer-events-none absolute z-10 w-max max-w-[200px] -translate-x-1/2 -translate-y-full rounded-lg bg-[#17140F] px-3 py-1.5 text-center font-sans text-[14px] leading-5 text-white shadow-[0_4px_14px_rgba(0,0,0,0.3)]"
          style={{ left: `${Math.min(82, Math.max(16, (luce.e[0] / CARTINA.w) * 100))}%`, top: `calc(${(luce.e[1] / CARTINA.h) * 100}% - 18px)` }}>
          <b className="block font-cooper">{luce.nome[lang]}</b>
          {info && <span className="block text-[13px] text-[#E9C77B]">{info(luce.k)}</span>}
        </div>
      )}
    </div>
  )
}
