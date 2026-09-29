// Coda degli aggiornamenti del sito chiesti dal gestionale (my.tuttoitalia.ch).
// Il pannello scrive impostazioni.rebuild_richiesto = { at } quando si pubblica; qui,
// ogni 5 minuti (.github/workflows/rebuild-in-coda.yml), se c'e' una richiesta piu'
// recente dell'ultima gestita, la si segna come presa e si avvia il rebuild.
// Stampa "avvia=true|false" per GITHUB_OUTPUT.
import fs from 'fs'
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
const H = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }
const out = v => { if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `avvia=${v}\n`); console.log(`avvia=${v}`) }

const r = await fetch(`${url}/rest/v1/impostazioni?chiave=in.(rebuild_richiesto,rebuild_eseguito)&select=chiave,valore`, { headers: H })
if (!r.ok) { console.log('lettura coda non riuscita', r.status); out(false); process.exit(0) }
const righe = await r.json()
const val = k => righe.find(x => x.chiave === k)?.valore || {}
const richiesto = val('rebuild_richiesto').at
const eseguito = val('rebuild_eseguito').at
if (!richiesto || (eseguito && eseguito >= richiesto)) { console.log('nessuna richiesta nuova'); out(false); process.exit(0) }
// Segna PRIMA come presa: una seconda esecuzione ravvicinata non riavvia lo stesso rebuild.
const w = await fetch(`${url}/rest/v1/impostazioni?on_conflict=chiave`, {
  method: 'POST', headers: { ...H, Prefer: 'resolution=merge-duplicates' },
  body: JSON.stringify({ chiave: 'rebuild_eseguito', valore: { at: richiesto, preso: new Date().toISOString() } }),
})
console.log(`richiesta del ${richiesto} (da ${val('rebuild_richiesto').da || '?'}) presa, salvataggio ${w.status}`)
out(w.ok)
