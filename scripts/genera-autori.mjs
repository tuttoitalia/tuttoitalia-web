// Costruisce content/autori-profili.json dai dati Autori esportati da Webflow
// (data/ref_author.json). Un profilo per autore (slug pulito dal nome), con bio
// localizzata it/de/fr/en, foto, ruolo, email, social.
import fs from 'fs'

const raw = JSON.parse(fs.readFileSync('data/ref_author.json', 'utf8'))
const items = raw.items || raw

const slugify = (s) => (s || '')
  .toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

// suffisso lingua nel campo name: (ITA)(FRA)(TED)(GER)(ENG)
const langOf = (name) => {
  const m = /\(([^)]+)\)\s*$/.exec(name || '')
  const t = (m ? m[1] : '').toUpperCase()
  if (t.startsWith('ITA')) return 'it'
  if (t.startsWith('FRA')) return 'fr'
  if (t.startsWith('TED') || t.startsWith('GER') || t.startsWith('DEU')) return 'de'
  if (t.startsWith('ENG')) return 'en'
  return 'it'
}

const byName = new Map()
for (const it of items) {
  const f = it.fieldData || {}
  // Il nome pulito (senza il suffisso lingua) è ciò che finisce negli articoli
  // come "author": va usato per lo slug, così l'articolo ritrova il profilo.
  const nome = (f.name || '').replace(/\s*\([^)]*\)\s*$/, '') || f['team-tittle'] || ''
  if (!nome) continue
  const slug = slugify(nome)
  if (!byName.has(slug)) {
    byName.set(slug, {
      slug, nome,
      position: f.position || '',
      picture: (f.picture && f.picture.url) || null,
      email: f.email || null,
      linkedin: f['linkedin-link'] || null,
      twitter: f['twitter-profile-link'] || null,
      ordine: typeof f.ordine === 'number' ? f.ordine : 999,
      bio: {},
    })
  }
  const p = byName.get(slug)
  p.bio[langOf(f.name)] = f['bio-summary'] || ''
  // completa i campi condivisi se mancanti
  if (!p.picture && f.picture && f.picture.url) p.picture = f.picture.url
  if (!p.position && f.position) p.position = f.position
  if (!p.email && f.email) p.email = f.email
  if (!p.linkedin && f['linkedin-link']) p.linkedin = f['linkedin-link']
}

const out = [...byName.values()].sort((a, b) => a.ordine - b.ordine)
fs.writeFileSync('content/autori-profili.json', JSON.stringify(out, null, 1))
console.log('Profili autore:', out.length)
out.forEach(p => console.log(' ', p.slug, '|', p.position, '| foto:', p.picture ? 'si' : 'NO', '| bio it:', p.bio.it ? 'si' : 'no'))
