import fs from 'fs'
import path from 'path'
import { codiceBreve } from './link-breve.mjs'

// Link breve mostrato ai lettori in articoli ed eventi (tuttoitalia.ch/n/... e /e/...).
// Se nel gestionale e' stato scelto un nome personalizzato (content/link-brevi-personalizzati.json,
// scritto da scripts/sync-impostazioni.mjs) si mostra quello, altrimenti il codice automatico.
// Stessa logica di scripts/link-brevi.mjs, che scrive la mappa usata da public/link-breve.php.
type Personale = { alias: string; tipo: 'n' | 'e'; id: string }
let personali: Map<string, string> | null = null

function leggiPersonali(): Map<string, string> {
  if (personali) return personali
  personali = new Map()
  try {
    const f = path.join(process.cwd(), 'content', 'link-brevi-personalizzati.json')
    if (fs.existsSync(f)) {
      for (const p of JSON.parse(fs.readFileSync(f, 'utf-8')) as Personale[]) {
        if (!p?.alias || !p.id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.alias)) continue
        // una pagina puo' avere piu' nomi (quello corto e quelli di prima): si mostra il piu' corto
        const k = `${p.tipo}:${p.id}`, gia = personali.get(k)
        if (!gia || p.alias.length < gia.length || (p.alias.length === gia.length && p.alias < gia)) personali.set(k, p.alias)
      }
    }
  } catch { /* senza file restano i codici automatici */ }
  return personali
}

export function linkBreveSito(tipo: 'n' | 'e', id: string): string {
  const alias = leggiPersonali().get(`${tipo}:${id}`)
  return `https://tuttoitalia.ch/${tipo}/${alias || codiceBreve(id)}`
}
