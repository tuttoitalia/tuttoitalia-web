// Dove si mangia italiano nel mondo (Cirano, 21.11.2026): i locali della mappa /gastronomia/mappa.
// Solo dati pubblici (nome, chef, citta', sito). Email, telefoni e appunti commerciali stanno nel
// gestionale (Imprese, origine «Gastronomia · Special Guest Kontakte») e qui non vanno.
// Coordinate indicative, a livello di quartiere o di paese: per aggiungere un locale basta una riga.
export type Ristorante = {
  nome: string
  chef: string
  citta: string
  paese: string
  lat: number
  lng: number
  sito?: string
  nota?: string
}

export const RISTORANTI_MONDO: Ristorante[] = [
  { nome: 'Oasis Sapori Antichi', chef: 'Michelina Fischetti', citta: 'Vallesaccarda (AV)', paese: 'Italia', lat: 41.063, lng: 15.252, sito: 'https://www.oasis-saporiantichi.it/', nota: '1 stella Michelin' },
  { nome: 'Punto Nave', chef: 'Simone Testa', citta: 'Pozzuoli (NA)', paese: 'Italia', lat: 40.866, lng: 14.06, sito: 'https://www.puntonave.family/' },
  { nome: 'Al Convento (Casa Torrente)', chef: 'Pasquale e Gaetano Torrente', citta: 'Cetara (SA)', paese: 'Italia', lat: 40.648, lng: 14.7, sito: 'https://www.alconvento.net/' },
  { nome: 'Palazzo Petrucci', chef: 'Lino Scarallo', citta: 'Napoli', paese: 'Italia', lat: 40.811, lng: 14.215, sito: 'https://www.palazzopetrucci.it/' },
  { nome: 'Il Falconiere', chef: 'Silvia Baracchi', citta: 'Cortona (AR)', paese: 'Italia', lat: 43.275, lng: 11.985, sito: 'https://www.ilfalconiere.it/', nota: 'Relais & Châteaux' },
  { nome: 'Gardenia', chef: 'Mariangela Susigan', citta: 'Caluso (TO)', paese: 'Italia', lat: 45.306, lng: 7.889, sito: 'https://www.gardeniacaluso.com/' },
  { nome: 'Zest (Hotel La Favorita)', chef: 'Domenico Iavarone', citta: 'Sorrento (NA)', paese: 'Italia', lat: 40.626, lng: 14.376, sito: 'https://www.zestsorrento.com/' },
  { nome: "L'Erba del Re", chef: 'Luca Marchini', citta: 'Modena', paese: 'Italia', lat: 44.647, lng: 10.925, sito: 'https://www.lerbadelre.it/', nota: '1 stella Michelin' },
  { nome: 'Gambero Rosso', chef: 'Riccardo Sculli', citta: 'Marina di Gioiosa Ionica (RC)', paese: 'Italia', lat: 38.3, lng: 16.33, sito: 'https://www.gamberorosso.net/', nota: '1 stella Michelin' },
  { nome: 'Raf Bonetta Pizzeria', chef: 'Raffaele Bonetta', citta: 'Napoli (Vomero)', paese: 'Italia', lat: 40.846, lng: 14.232 },
  { nome: 'La Notizia', chef: 'Enzo Coccia', citta: 'Napoli', paese: 'Italia', lat: 40.835, lng: 14.222, sito: 'https://www.pizzarialanotizia.com/' },
  { nome: '50 Kalò', chef: 'Ciro Salvo', citta: 'Napoli', paese: 'Italia', lat: 40.832, lng: 14.215, sito: 'https://www.50kalo.it/', nota: 'anche a Londra' },
  { nome: 'Palazzo Petrucci Pizzeria', chef: 'Davide Ruotolo', citta: 'Napoli', paese: 'Italia', lat: 40.849, lng: 14.254, sito: 'https://palazzopetrucci.it/' },
  { nome: 'Seu Pizza Illuminati', chef: 'Pierdaniele Seu', citta: 'Roma', paese: 'Italia', lat: 41.884, lng: 12.468, sito: 'https://www.seupizza.com/' },
  { nome: 'Cipriano Pizzeria', chef: 'Mario Cipriano', citta: 'Firenze', paese: 'Italia', lat: 43.79, lng: 11.25, sito: 'https://ciprianopizzeria.it/' },
  { nome: 'Denis Pizzeria di Montagna', chef: 'Denis Lovatel', citta: 'Milano', paese: 'Italia', lat: 45.479, lng: 9.186, sito: 'https://denispizza.it/' },
  { nome: 'Le Sensya (Hotel The View)', chef: 'Francesco Franzese', citta: 'Agadir', paese: 'Marocco', lat: 30.42, lng: -9.6, sito: 'https://theviewhotels.com/en/our-views/hotel-agadir' },
  { nome: 'Baldoria', chef: 'Ciro Cristiano e Simone Attolini', citta: 'Madrid', paese: 'Spagna', lat: 40.43, lng: -3.7, sito: 'https://baldoriamadrid.com/' },
  { nome: 'Peppe Pizzeria', chef: 'Peppe Cutraro', citta: 'Parigi', paese: 'Francia', lat: 48.858, lng: 2.405, sito: 'https://www.peppeparis.fr/' },
]
