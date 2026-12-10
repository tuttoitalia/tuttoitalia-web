'use client'
// Conto alla rovescia sul bottone dei biglietti quando la prevendita non è ancora aperta
// (Cirano, 10.12.2026, variante C). Il bottone lo disegna lib/date-calendario.ts con data-apre;
// all'ora di apertura diventa «Biglietti →», corto anche sul telefono, senza aspettare una ricostruzione.
import { useEffect } from 'react'

const TRA: Record<string, string> = { it: 'Prevendita tra', de: 'Vorverkauf in', fr: 'Prévente dans', en: 'Presale in' }
const GIORNO: Record<string, string> = { it: 'g', de: 'T', fr: 'j', en: 'd' }
const p2 = (n: number) => String(n).padStart(2, '0')

function conto(ms: number, lang: string): string {
  let s = Math.floor(ms / 1000)
  const g = Math.floor(s / 86400); s %= 86400
  const h = Math.floor(s / 3600); s %= 3600
  const m = Math.floor(s / 60); s %= 60
  if (g) return `${g} ${GIORNO[lang] || 'g'} ${h} h ${p2(m)} min`
  return h ? `${h} h ${p2(m)} min ${p2(s)} s` : `${m} min ${p2(s)} s`
}

export default function ContoPrevendita() {
  useEffect(() => {
    const bottoni = Array.from(document.querySelectorAll<HTMLAnchorElement>('a.cal-attesa[data-apre]'))
    if (!bottoni.length) return
    const giro = () => {
      let attivi = 0
      for (const b of bottoni) {
        if (!b.classList.contains('cal-attesa')) continue
        const lang = b.dataset.lang || 'it'
        const resto = Date.parse(b.dataset.apre || '') - Date.now()
        if (!(resto > 0)) {
          b.classList.remove('cal-attesa')
          b.innerHTML = `${b.dataset.dopo || 'Biglietti'} <span aria-hidden="true">→</span>`
          continue
        }
        attivi++
        const cd = b.querySelector('.cal-cd')
        if (cd) cd.textContent = `${TRA[lang] || TRA.it} ${conto(resto, lang)}`
      }
      if (!attivi) clearInterval(t)
    }
    const t = setInterval(giro, 1000)
    giro()
    return () => clearInterval(t)
  }, [])
  return null
}
