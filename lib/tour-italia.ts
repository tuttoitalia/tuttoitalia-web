import fs from 'fs'
import path from 'path'

// Date italiane dei tour (content/tour-italia.json), scritte dal pannello quando si
// importa un tour (my.tuttoitalia.ch/admin/eventi/tour). Non sono eventi del
// calendario: compaiono solo come riquadro "Il tour in Italia" nella scheda del
// concerto svizzero dello stesso artista, per chi vuole seguirlo anche in Italia.

export type DataItalia = {
  artist: string
  tour?: string
  date: string        // YYYY-MM-DD
  city: string
  venue?: string
  ticket?: string
}

const FILE = path.join(process.cwd(), 'content', 'tour-italia.json')
let _tutte: DataItalia[] | null = null
function tutte(): DataItalia[] {
  if (_tutte) return _tutte
  try { _tutte = JSON.parse(fs.readFileSync(FILE, 'utf-8')) } catch { _tutte = [] }
  return _tutte!
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

// Date italiane future dell'artista citato nel titolo dell'evento. Il nome deve
// comparire intero e come parole separate ("Gianna Nannini - GIANNAGOLD ..."):
// nomi corti o parziali non agganciano omonimi.
export function dateItaliaPer(titolo: string): DataItalia[] {
  const t = ` ${norm(titolo)} `
  const oggi = new Date().toISOString().slice(0, 10)
  return tutte()
    .filter(d => {
      const a = norm(d.artist)
      return a.length >= 4 && t.includes(` ${a} `) && d.date >= oggi
    })
    .sort((a, b) => a.date.localeCompare(b.date))
}
