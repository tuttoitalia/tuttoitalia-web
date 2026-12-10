// Schede dei ristoranti che hanno aderito alla guida «tuttoItalia in tavola» dalla pagina
// my.tuttoitalia.ch/tavola/<token> e che la redazione ha pubblicato (casella «Sul sito» in Guida ristoranti).
// Le legge da my.tuttoitalia.ch/api/pubblico/guida/elenco e le scrive in content/guida-adesioni.json, che
// lib/guida-citta.ts unisce agli elenchi della redazione. Non fa mai fallire la build: se il gestionale non
// risponde tiene il file che c'è (o ne scrive uno vuoto).
import fs from 'node:fs'
import path from 'node:path'

const OUT = path.join(process.cwd(), 'content', 'guida-adesioni.json')
const URL = 'https://my.tuttoitalia.ch/api/pubblico/guida/elenco'

try {
  const res = await fetch(`${URL}?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(30000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const d = await res.json()
  if (!Array.isArray(d.schede)) throw new Error('risposta senza schede')
  fs.writeFileSync(OUT, JSON.stringify({ aggiornato: d.aggiornato, schede: d.schede }, null, 1) + '\n')
  console.log(`guida-adesioni: ${d.schede.length} schede (${d.schede.filter(s => s.evidenza).length} in evidenza)`)
} catch (e) {
  if (!fs.existsSync(OUT)) fs.writeFileSync(OUT, JSON.stringify({ aggiornato: null, schede: [] }) + '\n')
  console.warn(`guida-adesioni: gestionale non raggiungibile (${e.message}), tengo il file che c'è`)
}
