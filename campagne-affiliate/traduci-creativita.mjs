// Traduce in italiano i testi delle creativita' fornite dagli inserzionisti,
// lasciando invariati impaginazione, colori, fotografie e proporzioni.
//
// Metodo: si copre l'area del testo originale con il colore di fondo esatto
// (campionato dall'immagine) e si ridisegna la stessa frase in italiano nella
// stessa posizione, dimensione e colore.
//
// Limite noto: i font dei marchi sono proprietari e non sono installati qui.
// Si usa Arial, che e' la sostituta piu' vicina come impronta ma non identica.
//
//   node campagne-affiliate/traduci-creativita.mjs [nome-parziale-file]
//
// I risultati vanno in creativita-italiane/.

import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const QUI = dirname(fileURLToPath(import.meta.url))
const ORIGINALI = join(QUI, 'creativita-ufficiali')
const USCITA = join(QUI, 'creativita-italiane')
mkdirSync(USCITA, { recursive: true })

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Un blocco di testo: posizione della linea di base, corpo, peso, colore, allineamento.
function txt({ x, y, size, peso = 700, colore = '#000000', anchor = 'middle', testo, famiglia, spaziatura = 0, corsivo = false, rotazione = 0 }) {
  // NB: apici singoli, altrimenti le virgolette spezzano l'attributo XML.
  const ff = famiglia || (peso >= 800 ? "'Arial Black', Arial, Helvetica, sans-serif" : 'Arial, Helvetica, sans-serif')
  const rot = rotazione ? ` transform="rotate(${rotazione} ${x} ${y})"` : ''
  const it = corsivo ? ' font-style="italic"' : ''
  return `<text x="${x}" y="${y}" font-family="${ff}" font-size="${size}" font-weight="${peso}" fill="${colore}" text-anchor="${anchor}" letter-spacing="${spaziatura}"${it}${rot}>${esc(testo)}</text>`
}

function rett({ x, y, w, h, colore, rx = 0, rotazione = 0 }) {
  // rotazione attorno al centro: serve per le fasce inclinate (es. il prezzo di Mondial TV)
  const rot = rotazione ? ` transform="rotate(${rotazione} ${x + w / 2} ${y + h / 2})"` : ''
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${colore}"${rot}/>`
}

function cerchio({ cx, cy, r, colore }) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${colore}"/>`
}

// Alcune aree non hanno un fondo piatto ma una sfumatura: coprirle con un colore
// solo si vedrebbe. Qui si ricostruisce la sfumatura tra i due colori campionati.
let contatoreGrad = 0
function gradiente({ x, y, w, h, da, a, orizzontale = false }) {
  const id = `g${contatoreGrad++}`
  const dir = orizzontale ? 'x1="0" y1="0" x2="1" y2="0"' : 'x1="0" y1="0" x2="0" y2="1"'
  return `<defs><linearGradient id="${id}" ${dir}><stop offset="0" stop-color="${da}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`
}

// ─────────────────────────────────────────────────────────────
// Lavorazioni, una per file originale.
// coperture = cosa cancellare, testi = cosa riscrivere in italiano.
// ─────────────────────────────────────────────────────────────

const GRIGIO_TITOLO = '#53565b'
const PLUM = '#372148'
const ROSSO_BOTTONE = '#c10d0e'
const GRIGIO_LEGALE = '#6e7175'

const LAVORI = [
  {
    file: 'radisson-resort_DE_1252x460.jpg',
    uscita: 'radisson-resort_IT_1252x460.jpg',
    coperture: [
      // pannello bianco: le cinque righe di testo tedesco
      { tipo: 'rett', x: 812, y: 16, w: 437, h: 128, colore: '#ffffff' },
      { tipo: 'rett', x: 812, y: 152, w: 437, h: 72, colore: '#ffffff' },
      { tipo: 'rett', x: 812, y: 242, w: 437, h: 60, colore: '#ffffff' },
      { tipo: 'rett', x: 812, y: 326, w: 437, h: 34, colore: '#ffffff' },
      { tipo: 'rett', x: 812, y: 406, w: 437, h: 36, colore: '#ffffff' },
      // interno del bottone rosso (i bordi arrotondati restano quelli originali)
      { tipo: 'rett', x: 862, y: 362, w: 279, h: 39, colore: ROSSO_BOTTONE },
      // bollo nero dello sconto: cerchio piu' piccolo, cosi' il bordo sfumato resta intatto
      { tipo: 'cerchio', cx: 704, cy: 229, r: 80, colore: '#000000' },
    ],
    testi: [
      { x: 1004, y: 75, size: 54, peso: 900, colore: GRIGIO_TITOLO, testo: 'VACANZA' },
      { x: 1004, y: 122, size: 54, peso: 900, colore: GRIGIO_TITOLO, testo: 'AL RESORT' },
      { x: 1004, y: 182, size: 23, peso: 700, colore: GRIGIO_TITOLO, testo: 'RESTA PIÙ A LUNGO,' },
      { x: 1004, y: 210, size: 23, peso: 700, colore: GRIGIO_TITOLO, testo: 'RISPARMIA DI PIÙ!' },
      { x: 1004, y: 269, size: 18, peso: 500, colore: GRIGIO_TITOLO, testo: 'PRENOTA ENTRO' },
      { x: 1004, y: 291, size: 18, peso: 500, colore: GRIGIO_TITOLO, testo: 'IL 6 SETTEMBRE' },
      { x: 1004, y: 349, size: 17, peso: 700, colore: PLUM, testo: 'OFFERTA PER I MEMBRI' },
      { x: 1004, y: 393, size: 28, peso: 900, colore: '#ffffff', testo: 'PRENOTA ORA' },
      { x: 1004, y: 426, size: 14, peso: 400, colore: GRIGIO_LEGALE, testo: 'Si applicano le condizioni generali' },
      // bollo sconto
      { x: 705, y: 199, size: 21, peso: 900, colore: '#ffffff', testo: 'FINO AL' },
      { x: 705, y: 243, size: 39, peso: 900, colore: '#ffffff', testo: '35 %' },
      { x: 705, y: 277, size: 21, peso: 900, colore: '#ffffff', testo: 'DI SCONTO' },
    ],
  },

  {
    file: 'radisson-resort_DE_780x170.jpg',
    uscita: 'radisson-resort_IT_780x170.jpg',
    coperture: [
      { tipo: 'rett', x: 495, y: 10, w: 283, h: 34, colore: '#ffffff' },
      { tipo: 'rett', x: 495, y: 50, w: 283, h: 22, colore: '#ffffff' },
      { tipo: 'rett', x: 495, y: 76, w: 283, h: 20, colore: '#ffffff' },
      { tipo: 'rett', x: 495, y: 102, w: 283, h: 20, colore: '#ffffff' },
      { tipo: 'rett', x: 553, y: 126, w: 144, h: 16, colore: ROSSO_BOTTONE },
      { tipo: 'rett', x: 495, y: 147, w: 283, h: 16, colore: '#ffffff' },
      { tipo: 'cerchio', cx: 439, cy: 80, r: 41, colore: '#000000' },
    ],
    testi: [
      { x: 626, y: 33, size: 22, peso: 900, colore: GRIGIO_TITOLO, testo: 'VACANZA AL RESORT' },
      { x: 626, y: 65, size: 14, peso: 700, colore: GRIGIO_TITOLO, testo: 'RESTA PIÙ A LUNGO, RISPARMIA DI PIÙ!' },
      { x: 626, y: 91, size: 12, peso: 500, colore: GRIGIO_TITOLO, testo: 'PRENOTA ENTRO IL 6 SETTEMBRE' },
      { x: 626, y: 117, size: 11, peso: 700, colore: PLUM, testo: 'OFFERTA PER I MEMBRI' },
      { x: 626, y: 139, size: 16, peso: 900, colore: '#ffffff', testo: 'PRENOTA ORA' },
      { x: 626, y: 157, size: 10, peso: 400, colore: GRIGIO_LEGALE, testo: 'Si applicano le condizioni generali' },
      // Sul bollo piccolo non c'e' spazio per "DI SCONTO": ci sta solo "SCONTO",
      // come in tedesco ci stava solo "RABATT".
      { x: 439, y: 65, size: 11, peso: 900, colore: '#ffffff', testo: 'FINO AL' },
      { x: 439, y: 95, size: 27, peso: 900, colore: '#ffffff', testo: '35 %' },
      { x: 439, y: 115, size: 13, peso: 900, colore: '#ffffff', testo: 'SCONTO' },
    ],
  },

  {
    file: 'radisson-resort_DE_1050x700.jpg',
    uscita: 'radisson-resort_IT_1050x700.jpg',
    coperture: [
      { tipo: 'rett', x: 642, y: 168, w: 405, h: 118, colore: '#ffffff' },
      { tipo: 'rett', x: 642, y: 318, w: 405, h: 60, colore: '#ffffff' },
      // Queste due bande incrociano il bollo nero: partono piu' a destra, altrimenti
      // mangiano un pezzo del bordo del cerchio e si vede il gradino.
      { tipo: 'rett', x: 670, y: 425, w: 377, h: 55, colore: '#ffffff' },
      { tipo: 'rett', x: 670, y: 528, w: 377, h: 24, colore: '#ffffff' },
      { tipo: 'rett', x: 718, y: 562, w: 231, h: 40, colore: ROSSO_BOTTONE },
      { tipo: 'rett', x: 642, y: 610, w: 405, h: 30, colore: '#ffffff' },
      { tipo: 'cerchio', cx: 564, cy: 507, r: 91, colore: '#000000' },
    ],
    testi: [
      { x: 833, y: 214, size: 52, peso: 900, colore: GRIGIO_TITOLO, testo: 'VACANZA' },
      { x: 833, y: 272, size: 52, peso: 900, colore: GRIGIO_TITOLO, testo: 'AL RESORT' },
      { x: 833, y: 342, size: 21, peso: 700, colore: GRIGIO_TITOLO, testo: 'RESTA PIÙ A LUNGO,' },
      { x: 833, y: 368, size: 21, peso: 700, colore: GRIGIO_TITOLO, testo: 'RISPARMIA DI PIÙ!' },
      { x: 833, y: 446, size: 17, peso: 500, colore: GRIGIO_TITOLO, testo: 'PRENOTA ENTRO' },
      { x: 833, y: 467, size: 17, peso: 500, colore: GRIGIO_TITOLO, testo: 'IL 6 SETTEMBRE' },
      { x: 833, y: 545, size: 15, peso: 700, colore: PLUM, testo: 'OFFERTA PER I MEMBRI' },
      { x: 833, y: 592, size: 28, peso: 900, colore: '#ffffff', testo: 'PRENOTA ORA' },
      { x: 833, y: 628, size: 14, peso: 400, colore: GRIGIO_LEGALE, testo: 'Si applicano le condizioni generali' },
      { x: 564, y: 472, size: 21, peso: 900, colore: '#ffffff', testo: 'FINO AL' },
      { x: 564, y: 520, size: 42, peso: 900, colore: '#ffffff', testo: '35 %' },
      { x: 564, y: 553, size: 21, peso: 900, colore: '#ffffff', testo: 'DI SCONTO' },
    ],
  },

  // ── Mondial TV ────────────────────────────────────────────
  // Originali in francese. Il nome del marchio resta com'e': non si traduce.
  {
    file: 'mondial-tv_FR_600x200_b.png',
    uscita: 'mondial-tv_IT_600x200_b.png',
    coperture: [
      { tipo: 'rett', x: 45, y: 78, w: 300, h: 78, colore: '#ffffff' },
      { tipo: 'rett', x: 52, y: 166, w: 108, h: 18, colore: '#2ca6e4' },
    ],
    testi: [
      { x: 50, y: 96, size: 18, peso: 400, colore: '#002768', anchor: 'start', testo: 'I tuoi canali televisivi' },
      { x: 50, y: 121, size: 18, peso: 700, colore: '#002768', anchor: 'start', testo: 'preferiti a soli' },
      { x: 50, y: 148, size: 18, peso: 700, colore: '#002768', anchor: 'start', testo: '9,90 € /mese !' },
      { x: 106, y: 179, size: 15, peso: 400, colore: '#ffffff', testo: 'scopri di più' },
    ],
  },

  {
    file: 'mondial-tv_FR_600x200_c.png',
    uscita: 'mondial-tv_IT_600x200_c.png',
    coperture: [
      { tipo: 'rett', x: 62, y: 66, w: 283, h: 44, colore: '#f2f2f2' },
      { tipo: 'rett', x: 70, y: 129, w: 138, h: 19, colore: '#2192bf' },
      // il cartellino a destra ha una sfumatura, non un colore piatto
      { tipo: 'gradiente', x: 385, y: 118, w: 85, h: 42, da: '#1c6fac', a: '#174f9b' },
    ],
    testi: [
      { x: 67, y: 81, size: 13, peso: 500, colore: '#051b80', anchor: 'start', testo: '200+ canali in diretta' },
      { x: 67, y: 100, size: 13, peso: 500, colore: '#051b80', anchor: 'start', testo: 'per ore di intrattenimento !' },
      { x: 139, y: 144, size: 15, peso: 400, colore: '#ffffff', testo: 'scopri di più' },
      { x: 427, y: 136, size: 13, peso: 700, colore: '#ffffff', testo: 'A soli' },
      { x: 427, y: 153, size: 13, peso: 700, colore: '#ffffff', testo: '9,90 €' },
    ],
  },

  {
    file: 'mondial-tv_FR_600x200_d.png',
    uscita: 'mondial-tv_IT_600x200_d.png',
    coperture: [
      { tipo: 'rett', x: 18, y: 84, w: 322, h: 66, colore: '#ffffff' },
      { tipo: 'cerchio', cx: 405, cy: 109, r: 48, colore: '#124b9a' },
    ],
    testi: [
      { x: 20, y: 97, size: 13.5, peso: 700, colore: '#007294', anchor: 'start', testo: 'ESPLORA PIÙ DI 200 CANALI IN DIRETTA !' },
      { x: 20, y: 119, size: 13.5, peso: 700, colore: '#007294', anchor: 'start', testo: 'GUARDA SU TUTTI I TUOI SCHERMI : PC,' },
      { x: 20, y: 140, size: 13.5, peso: 700, colore: '#007294', anchor: 'start', testo: 'SMARTPHONE, TABLET E SMART TV !' },
      { x: 405, y: 97, size: 15, peso: 700, colore: '#ffffff', testo: 'A soli' },
      { x: 405, y: 115, size: 15, peso: 700, colore: '#ffffff', testo: '9,90 €' },
      { x: 405, y: 133, size: 15, peso: 700, colore: '#ffffff', testo: 'al mese' },
    ],
  },

  {
    file: 'mondial-tv_FR_600x200_f.png',
    uscita: 'mondial-tv_IT_600x200_f.png',
    coperture: [
      // Unico caso in cui la toppa si nota da vicino: dietro al testo passano le linee
      // curve chiare dello sfondo, e coprendole se ne perde un tratto.
      { tipo: 'rett', x: 380, y: 90, w: 132, h: 33, colore: '#1f3656' },
      { tipo: 'gradiente', x: 388, y: 141, w: 86, h: 13, da: '#54c1dc', a: '#69c8df', orizzontale: true },
    ],
    testi: [
      { x: 382, y: 102, size: 13, peso: 700, colore: '#ffffff', anchor: 'start', testo: 'LA TV A CASA TUA,' },
      { x: 382, y: 118, size: 13, peso: 700, colore: '#ffffff', anchor: 'start', testo: 'E ANCHE OLTRE !' },
      { x: 431, y: 151, size: 14, peso: 700, colore: '#ffffff', testo: 'Abbonati' },
    ],
  },

  {
    file: 'mondial-tv_FR_600x200_a.png',
    uscita: 'mondial-tv_IT_600x200_a.png',
    coperture: [
      { tipo: 'rett', x: 22, y: 56, w: 200, h: 88, colore: '#2192bf' },
      { tipo: 'rett', x: 48, y: 156, w: 78, h: 18, colore: '#f6f6f6' },
      // il bollo e' una stella: la toppa segue la larghezza utile riga per riga,
      // altrimenti o resta fuori una lettera o si sbava sulle punte
      { tipo: 'rett', x: 486, y: 104, w: 76, h: 48, colore: '#2192bf' },
      { tipo: 'rett', x: 486, y: 116, w: 84, h: 34, colore: '#2192bf' },
    ],
    testi: [
      { x: 25, y: 69, size: 12, peso: 400, colore: '#ffffff', anchor: 'start', testo: 'Immergiti in un universo di' },
      { x: 25, y: 86, size: 12, peso: 400, colore: '#ffffff', anchor: 'start', testo: 'intrattenimento con Mondial' },
      { x: 25, y: 104, size: 12, peso: 400, colore: '#ffffff', anchor: 'start', testo: 'TV !' },
      { x: 25, y: 123, size: 11, peso: 400, colore: '#e8f4fa', anchor: 'start', corsivo: true, testo: 'Per saperne di più sul nostro' },
      { x: 25, y: 136, size: 11, peso: 400, colore: '#e8f4fa', anchor: 'start', corsivo: true, testo: 'programma clicca qui sotto.' },
      { x: 87, y: 170, size: 15, peso: 700, colore: '#111111', testo: 'Clicca qui' },
      // il bollo a destra e' inclinato come nell'originale
      { x: 523, y: 124, size: 14, peso: 700, colore: '#ffffff', rotazione: -10, testo: 'A soli' },
      { x: 523, y: 145, size: 14, peso: 700, colore: '#ffffff', rotazione: -10, testo: '9,90 €' },
    ],
  },

  {
    file: 'mondial-tv_FR_600x200_e.png',
    uscita: 'mondial-tv_IT_600x200_e.png',
    coperture: [
      { tipo: 'rett', x: 14, y: 28, w: 150, h: 84, colore: '#186688' },
      { tipo: 'rett', x: 10, y: 112, w: 170, h: 32, colore: '#186688' },
      { tipo: 'gradiente', x: 196, y: 98, w: 244, h: 50, da: '#1d3e69', a: '#1c3a62' },
      { tipo: 'gradiente', x: 208, y: 168, w: 92, h: 14, da: '#70cbe0', a: '#5cc3dc', orizzontale: true },
    ],
    testi: [
      { x: 20, y: 49, size: 12, peso: 700, colore: '#ffffff', anchor: 'start', spaziatura: 2, testo: 'APPROFITTA DI' },
      { x: 20, y: 69, size: 12, peso: 700, colore: '#ffffff', anchor: 'start', spaziatura: 2, testo: 'MONDIAL TV' },
      { x: 20, y: 89, size: 12, peso: 700, colore: '#ffffff', anchor: 'start', spaziatura: 2, testo: 'A SOLI' },
      { x: 17, y: 134, size: 23, peso: 400, colore: '#ffffff', anchor: 'start', testo: '9,90 €/MESE' },
      { x: 200, y: 111, size: 13, peso: 700, colore: '#ffffff', anchor: 'start', testo: '+200 CANALI IN DIRETTA, IL' },
      { x: 200, y: 126, size: 13, peso: 700, colore: '#ffffff', anchor: 'start', testo: 'REPLAY E I FILM CON MONDIAL' },
      { x: 200, y: 141, size: 13, peso: 700, colore: '#ffffff', anchor: 'start', testo: 'TV+ !' },
      { x: 254, y: 179, size: 14, peso: 700, colore: '#ffffff', testo: 'Abbonati' },
    ],
  },

  {
    file: 'mondial-tv_FR_1080x1080_a.png',
    uscita: 'mondial-tv_IT_1080x1080_a.png',
    coperture: [
      { tipo: 'rett', x: 520, y: 405, w: 520, h: 290, colore: '#1656cb' },
      // la fascia del prezzo e' inclinata: la toppa segue la stessa inclinazione
      { tipo: 'rett', x: 610, y: 845, w: 340, h: 55, colore: '#ffffff', rotazione: -7.5 },
    ],
    testi: [
      { x: 528, y: 443, size: 42, peso: 400, colore: '#ffffff', anchor: 'start', testo: 'Con Mondial TV accedi' },
      { x: 528, y: 490, size: 42, peso: 400, colore: '#ffffff', anchor: 'start', testo: 'a più di 200 canali e' },
      { x: 528, y: 537, size: 42, peso: 400, colore: '#ffffff', anchor: 'start', testo: 'a una selezione di film' },
      { x: 528, y: 583, size: 42, peso: 400, colore: '#ffffff', anchor: 'start', testo: "per un'esperienza" },
      { x: 528, y: 630, size: 42, peso: 400, colore: '#ffffff', anchor: 'start', testo: 'televisiva più ricca,' },
      { x: 528, y: 677, size: 42, peso: 400, colore: '#ffffff', anchor: 'start', testo: 'a partire da :' },
      { x: 780, y: 890, size: 50, peso: 700, colore: '#152a6b', rotazione: -7.5, testo: '9,90 € /mese' },
    ],
  },

  {
    file: 'mondial-tv_FR_1080x1080_b.png',
    uscita: 'mondial-tv_IT_1080x1080_b.png',
    coperture: [
      // qui il fondo e' una sfumatura orizzontale verde-azzurro: ricostruita, non coperta
      { tipo: 'gradiente', x: 68, y: 190, w: 390, h: 412, da: '#c9fada', a: '#b5e1e8', orizzontale: true },
      // stretta apposta: la stella ha un contorno blu e la toppa non deve toccarlo
      { tipo: 'rett', x: 98, y: 768, w: 280, h: 50, colore: '#ffffff' },
      { tipo: 'rett', x: 80, y: 985, w: 272, h: 42, colore: '#2192bf' },
    ],
    testi: [
      { x: 75, y: 225, size: 40, peso: 400, colore: '#000000', anchor: 'start', testo: "Esplora l'universo" },
      { x: 75, y: 275, size: 40, peso: 400, colore: '#000000', anchor: 'start', testo: 'di Mondial TV, con' },
      { x: 75, y: 326, size: 40, peso: 400, colore: '#000000', anchor: 'start', testo: 'una selezione' },
      { x: 75, y: 376, size: 40, peso: 400, colore: '#000000', anchor: 'start', testo: 'eccezionale di più' },
      { x: 75, y: 427, size: 40, peso: 400, colore: '#000000', anchor: 'start', testo: 'di 200 canali e' },
      { x: 75, y: 478, size: 40, peso: 400, colore: '#000000', anchor: 'start', testo: 'tanti film per' },
      { x: 75, y: 528, size: 40, peso: 400, colore: '#000000', anchor: 'start', testo: 'tutti i gusti, a' },
      { x: 75, y: 578, size: 40, peso: 400, colore: '#000000', anchor: 'start', testo: 'partire da :' },
      { x: 239, y: 806, size: 41, peso: 700, colore: '#004aad', testo: '9,90 € /mese' },
      { x: 216, y: 1018, size: 32, peso: 700, colore: '#ffffff', testo: "SCARICA L'APP" },
    ],
  },

  {
    file: 'mondial-tv_FR_1080x1080_c.png',
    uscita: 'mondial-tv_IT_1080x1080_c.png',
    coperture: [
      { tipo: 'rett', x: 590, y: 355, w: 430, h: 225, colore: '#f3f9fb' },
      // il riquadro grigio: la toppa si ferma prima del codice QR, che resta com'e'
      { tipo: 'rett', x: 560, y: 750, w: 340, h: 110, colore: '#555555' },
    ],
    testi: [
      { x: 800, y: 397, size: 34, peso: 700, colore: '#004aad', testo: 'Approfitta di più di 200' },
      { x: 800, y: 443, size: 34, peso: 700, colore: '#004aad', testo: 'canali televisivi e di tanti' },
      { x: 800, y: 489, size: 34, peso: 700, colore: '#004aad', testo: 'film a soli :' },
      { x: 800, y: 562, size: 55, peso: 700, colore: '#004aad', testo: '9,90 €' },
      { x: 723, y: 795, size: 44, peso: 700, colore: '#ffffff', spaziatura: 2, testo: 'INSTALLA' },
      { x: 723, y: 845, size: 44, peso: 700, colore: '#ffffff', spaziatura: 2, testo: "L'APP" },
    ],
  },
]

// ─────────────────────────────────────────────────────────────

const filtro = process.argv[2]
const daFare = filtro ? LAVORI.filter(l => l.file.includes(filtro)) : LAVORI

for (const lavoro of daFare) {
  const sorgente = join(ORIGINALI, lavoro.file)
  const { width, height } = await sharp(sorgente).metadata()

  const forme = lavoro.coperture.map(c =>
    c.tipo === 'cerchio' ? cerchio(c) : c.tipo === 'gradiente' ? gradiente(c) : rett(c)
  ).join('')
  const scritte = lavoro.testi.map(t => txt(t)).join('')

  const overlay = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${forme}${scritte}</svg>`
  )

  const dest = join(USCITA, lavoro.uscita)
  let pipeline = sharp(sorgente).composite([{ input: overlay, top: 0, left: 0 }])
  pipeline = /\.jpe?g$/i.test(lavoro.uscita) ? pipeline.jpeg({ quality: 92 }) : pipeline.png({ compressionLevel: 9 })
  await pipeline.toFile(dest)
  console.log('tradotta', lavoro.uscita, `${width}x${height}`)
}
