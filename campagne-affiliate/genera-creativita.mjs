// Generatore delle creativita' italiane per le campagne di affiliazione.
//
// Perche' esiste: ne' Radisson ne' Mondial TV forniscono materiale in italiano.
// Radisson manda solo banner in tedesco, Mondial TV solo in francese. Su un sito
// letto da italofoni non si possono usare, quindi i banner italiani li facciamo noi,
// con la palette e l'impaginazione di tuttoitalia.ch.
//
// Non usiamo loghi ne' fotografie degli inserzionisti: solo testo, nome del marchio
// citato e colori nostri. Cosi' non dipendiamo da licenze su asset altrui.
//
//   node campagne-affiliate/genera-creativita.mjs
//
// Le misure corrispondono alle posizioni vendibili di src/lib/banner-inventory.ts
// sulla piattaforma (my.tuttoitalia.ch).

import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const QUI = dirname(fileURLToPath(import.meta.url))
const USCITA = join(QUI, 'creativita')
mkdirSync(USCITA, { recursive: true })

// Palette del sito (tailwind.config.ts)
const ROSSO = '#c30d0d'
const INCHIOSTRO = '#131313'
const CORPO = '#2b2b2b'
const LINEA = '#e6e6e6'
const GRIGIO = '#535353'
const FONT = 'Arial, Helvetica, sans-serif'

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Larghezza media di un carattere Arial, in frazione della dimensione del font.
// Serve solo per mandare a capo: e' una stima, non deve essere esatta.
const LARGH = { 700: 0.56, 400: 0.5 }

function aCapo(testo, maxW, size, peso = 700) {
  const perChar = size * (LARGH[peso] || 0.53)
  const max = Math.max(1, Math.floor(maxW / perChar))
  const righe = []
  let riga = ''
  for (const parola of testo.split(' ')) {
    const prova = riga ? riga + ' ' + parola : parola
    if (prova.length <= max) riga = prova
    else { if (riga) righe.push(riga); riga = parola }
  }
  if (riga) righe.push(riga)
  return righe
}

// Rimpicciolisce finche' il testo non sta nel numero di righe consentito.
function adatta(testo, maxW, sizeIniziale, maxRighe, peso = 700, sizeMin = 12) {
  let size = sizeIniziale
  let righe = aCapo(testo, maxW, size, peso)
  while (righe.length > maxRighe && size > sizeMin) {
    size -= 1
    righe = aCapo(testo, maxW, size, peso)
  }
  return { size, righe }
}

function testoSVG(righe, x, y, size, peso, colore, interlinea = 1.18, anchor = 'start') {
  return righe
    .map((r, i) => `<text x="${x}" y="${y + i * size * interlinea}" font-family="${FONT}" font-size="${size}" font-weight="${peso}" fill="${colore}" text-anchor="${anchor}">${esc(r)}</text>`)
    .join('')
}

function pillola(x, y, w, h, etichetta) {
  const size = Math.min(Math.round(h * 0.4), 30)
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${ROSSO}"/>` +
    `<text x="${x + w / 2}" y="${y + h / 2 + size * 0.35}" font-family="${FONT}" font-size="${size}" font-weight="700" fill="#ffffff" text-anchor="middle">${esc(etichetta)}</text>`
}

// ─────────────────────────────────────────────────────────────
// Formati: uno per ogni posizione vendibile dell'inventario.
// ─────────────────────────────────────────────────────────────

function orizzontale(w, h, c) {
  const pad = Math.round(w * 0.034)
  const ctaW = Math.round(w * 0.22)
  const ctaH = Math.round(h * 0.38)
  const ctaX = w - pad - ctaW
  const ctaY = Math.round((h - ctaH) / 2)
  const testiW = ctaX - pad - 40

  // Sui formati bassi il corpo sta su una riga sola; da 200px in su ne concediamo due,
  // altrimenti il testo si rimpicciolisce fino a diventare illeggibile.
  const righeCorpo = h >= 200 ? 2 : 1
  const kick = Math.max(12, Math.round(h * 0.09))
  const tit = adatta(c.titolo, testiW, Math.round(h * 0.26), 1, 700)
  const corp = adatta(c.corpo, testiW, Math.max(13, Math.round(h * 0.1)), righeCorpo, 400)

  const yKick = Math.round(h * 0.23)
  const yTit = yKick + Math.round(h * 0.28) + tit.size * 0.35
  const yCorp = h - Math.round(h * 0.16) - (righeCorpo - 1) * corp.size * 1.18

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="#ffffff"/>
  <rect x="0" y="0" width="${Math.round(w * 0.006)}" height="${h}" fill="${ROSSO}"/>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" fill="none" stroke="${LINEA}"/>
  ${testoSVG([c.kicker], pad, yKick, kick, 700, ROSSO)}
  ${testoSVG(tit.righe, pad, yTit, tit.size, 700, INCHIOSTRO)}
  ${testoSVG(corp.righe, pad, yCorp, corp.size, 400, CORPO)}
  ${pillola(ctaX, ctaY, ctaW, ctaH, c.cta)}
  ${testoSVG([c.marchio], w - pad, h - Math.round(h * 0.085), Math.max(11, Math.round(h * 0.075)), 400, GRIGIO, 1.18, 'end')}
</svg>`
}

function quadrato(w, h, c) {
  const pad = Math.round(w * 0.09)
  const testiW = w - pad * 2
  const kick = Math.round(w * 0.026)
  const tit = adatta(c.titolo, testiW, Math.round(w * 0.082), 3, 700)
  const corp = adatta(c.corpo, testiW, Math.round(w * 0.03), 4, 400)
  const ctaW = Math.round(w * 0.46)
  const ctaH = Math.round(h * 0.095)

  const yKick = Math.round(h * 0.14)
  const yTit = Math.round(h * 0.26)
  const yCorp = yTit + tit.righe.length * tit.size * 1.18 + Math.round(h * 0.06)
  const yCta = h - pad - ctaH - Math.round(h * 0.06)

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="#ffffff"/>
  <rect x="0" y="0" width="${w}" height="${Math.round(h * 0.014)}" fill="${ROSSO}"/>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" fill="none" stroke="${LINEA}"/>
  ${testoSVG([c.kicker], pad, yKick, kick, 700, ROSSO)}
  ${testoSVG(tit.righe, pad, yTit, tit.size, 700, INCHIOSTRO)}
  ${testoSVG(corp.righe, pad, yCorp, corp.size, 400, CORPO)}
  ${pillola(pad, yCta, ctaW, ctaH, c.cta)}
  ${testoSVG([c.marchio], pad, h - pad + Math.round(h * 0.02), Math.round(w * 0.028), 400, GRIGIO)}
</svg>`
}

function verticale(w, h, c) {
  const pad = Math.round(w * 0.09)
  const testiW = w - pad * 2
  const kick = Math.max(11, Math.round(w * 0.045))
  const tit = adatta(c.titolo, testiW, Math.round(w * 0.115), 5, 700)
  const corp = adatta(c.corpo, testiW, Math.max(12, Math.round(w * 0.042)), 6, 400)
  const ctaW = testiW
  const ctaH = Math.round(h * 0.062)

  const yKick = Math.round(h * 0.075)
  const yTit = Math.round(h * 0.15)
  const yCorp = yTit + tit.righe.length * tit.size * 1.18 + Math.round(h * 0.05)
  const yCta = h - pad - ctaH - Math.round(h * 0.05)

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="#ffffff"/>
  <rect x="0" y="0" width="${w}" height="${Math.round(h * 0.012)}" fill="${ROSSO}"/>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" fill="none" stroke="${LINEA}"/>
  ${testoSVG([c.kicker], pad, yKick, kick, 700, ROSSO)}
  ${testoSVG(tit.righe, pad, yTit, tit.size, 700, INCHIOSTRO)}
  ${testoSVG(corp.righe, pad, yCorp, corp.size, 400, CORPO)}
  ${pillola(pad, yCta, ctaW, ctaH, c.cta)}
  ${testoSVG([c.marchio], pad, h - pad + Math.round(h * 0.012), Math.max(11, Math.round(w * 0.04)), 400, GRIGIO)}
</svg>`
}

// ─────────────────────────────────────────────────────────────
// Contenuti
// ─────────────────────────────────────────────────────────────

const CAMPAGNE = {
  'radisson-resort': {
    kicker: 'OFFERTA PARTNER',
    titolo: "Il resort d'inverno fino al 35% in meno",
    corpo: 'Prenoti entro il 6 settembre, parti tra ottobre e febbraio. Da tre notti risparmi il 25%, da cinque il 35%.',
    cta: 'Guarda le offerte',
    marchio: 'Radisson Hotels',
  },
  'radisson-offerte': {
    kicker: 'OFFERTA PARTNER',
    titolo: 'Offerte del giorno negli hotel Radisson',
    corpo: 'Una selezione che cambia ogni giorno, con sconti fino al 40%. Chi prenota in anticipo risparmia fino al 25%.',
    cta: 'Vedi gli hotel',
    marchio: 'Radisson Hotels',
  },
  'mondial-tv': {
    kicker: 'OFFERTA PARTNER',
    titolo: 'Duecento canali in diretta su tutti i tuoi schermi',
    corpo: 'Smart TV, computer, tablet e telefono, fino a cinque schermi insieme. 9,90 euro al mese.',
    cta: 'Scopri Mondial TV',
    marchio: 'Mondial TV',
  },
}

// Formati richiesti dalle posizioni banner della piattaforma.
const FORMATI = [
  { nome: 'leaderboard-1400x160', w: 1400, h: 160, render: orizzontale },
  { nome: 'top-1000x220', w: 1000, h: 220, render: orizzontale },
  { nome: 'quadrato-800x800', w: 800, h: 800, render: quadrato },
  { nome: 'skyscraper-230x740', w: 230, h: 740, render: verticale },
  { nome: 'verticale-450x800', w: 450, h: 800, render: verticale },
]

const lavori = []
for (const [slug, contenuto] of Object.entries(CAMPAGNE)) {
  for (const f of FORMATI) {
    const svg = f.render(f.w, f.h, contenuto)
    const file = join(USCITA, `${slug}__${f.nome}.png`)
    lavori.push(
      sharp(Buffer.from(svg))
        .png({ compressionLevel: 9 })
        .toFile(file)
        .then(() => console.log('scritto', `${slug}__${f.nome}.png`))
    )
  }
}

await Promise.all(lavori)
console.log(`\n${lavori.length} creativita' in ${USCITA}`)
