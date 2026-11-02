// Rete di sicurezza per la modalita' notte (Cirano, 02.11.2026: «correggi i colori dei box troppo chiari
// quando in modalità luna, fai un check di tutto il sito»). Legge tutti i componenti, trova i fondi chiari
// scritti a mano (bg-white, bg-[#f3f8f5] ...) e i testi scuri scritti a mano (text-[#0b5e30], text-gray-900 ...)
// che NON hanno gia' la loro variante dark:, e scrive app/notte-auto.css: di notte i fondi chiari diventano
// il colore dei riquadri (--card) e i testi scuri il colore dei titoli (--ink).
// Si rilancia con: node scripts/genera-notte-css.mjs  (gira anche prima di ogni build, vedi package.json)
// Per lasciare chiaro un elemento apposta (un logo su fondo bianco): classe «resta-chiaro».
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const radici = ['app', 'components']
const file = []
const giro = d => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? giro(p) : /\.tsx$/.test(n) && file.push(p) } }
radici.forEach(giro)

const hexRgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
const luce = h => { const [r, g, b] = hexRgb(h); return (Math.max(r, g, b) + Math.min(r, g, b)) / 2 }
const satura = h => { const [r, g, b] = hexRgb(h); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; return mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1)) }
const GRIGI_SCURI = /^text-(black|gray-[6-9]00|neutral-[6-9]00|slate-[6-9]00|zinc-[6-9]00|stone-[6-9]00)$/

const fondi = new Set(), testi = new Set(), fondiForti = new Set()
for (const f of file) {
  const s = readFileSync(f, 'utf8')
  // ogni stringa di classi (className="..." o `...`) letta per intero, per sapere se ha gia' dark:
  for (const m of s.matchAll(/(["'`])((?:(?!\1)[^\n])*?)\1/g)) {
    const cl = m[2].split(/\s+/)
    if (!cl.some(c => /^(hover:)?(bg|text)-/.test(c))) continue
    const haDarkBg = cl.some(c => c.startsWith('dark:bg-') || c.startsWith('dark:hover:bg-'))
    const haDarkTxt = cl.some(c => c.startsWith('dark:text-'))
    for (const c of cl) {
      let x
      if ((x = c.match(/^(hover:)?bg-\[#([0-9a-fA-F]{6})\]$/))) {
        const h = x[2].toLowerCase()
        if (luce(h) >= 0.86 && !(satura(h) > 0.85 && luce(h) < 0.9)) { if (!haDarkBg) fondi.add(c) }
        else if (!x[1]) fondiForti.add(c)
      } else if (/^(hover:)?bg-white$/.test(c)) { if (!haDarkBg) fondi.add(c) }
      else if ((x = c.match(/^(hover:)?text-\[#([0-9a-fA-F]{6})\]$/))) { if (luce(x[2]) <= 0.36 && !haDarkTxt) testi.add(c) }
      else if (GRIGI_SCURI.test(c.replace(/^hover:/, '')) && !haDarkTxt) testi.add(c)
    }
  }
}

// selettore di una classe Tailwind con i caratteri speciali protetti
const esc = c => '.' + c.replace(/([:\[\]#/.])/g, '\\$1')
const sel = (c, extra = '') => {
  const hover = c.startsWith('hover:')
  return `:root[data-theme="dark"] ${esc(c)}${extra}:not(.resta-chiaro):not(.resta-chiaro *)${hover ? ':hover' : ''}`
}
// i testi scuri restano scuri sopra un fondo colorato forte (bottoni gialli, badge): li si salta
const nonSuForte = [...fondiForti].map(c => `:not(${esc(c)})`).join('')
const ord = s => [...s].sort()
// testi colorati (verdi, rossi, ori): di notte un tono chiaro dello stesso colore; i quasi neri diventano --ink
const tinta = c => {
  const m = c.match(/#([0-9a-fA-F]{6})/)
  if (!m || satura(m[1]) < 0.45) return 'ink'
  const [r, g, b] = hexRgb(m[1])
  if (g >= r && g >= b) return 'verde'
  if (r > g && g > b && g - b > 0.12) return 'oro'
  if (r >= g && r >= b) return 'rosso'
  return 'ink'
}
const COLORE = { ink: 'rgb(var(--ink))', verde: 'rgb(var(--ev-verde))', rosso: 'rgb(var(--primary))', oro: '#f2c76b' }
const css = `/* GENERATO da scripts/genera-notte-css.mjs: non modificare a mano.
   Modalita' notte: fondi chiari e testi scuri scritti a mano senza variante dark:. */
${ord(fondi).map(c => sel(c, ':not([class*="dark:bg-"])')).join(',\n')} { background-color: rgb(var(--card)); }
${Object.keys(COLORE).map(k => { const l = ord(testi).filter(c => tinta(c) === k); return l.length ? `${l.map(c => sel(c, ':not([class*="dark:text-"])' + nonSuForte)).join(',\n')} { color: ${COLORE[k]}; }\n` : '' }).join('')}`
writeFileSync('app/notte-auto.css', css)
console.log(`notte-auto.css: ${fondi.size} fondi chiari, ${testi.size} testi scuri, ${fondiForti.size} fondi forti saltati`)
console.log('fondi:', ord(fondi).join(' '))
console.log('testi:', ord(testi).join(' '))
console.log('forti:', ord(fondiForti).join(' '))
