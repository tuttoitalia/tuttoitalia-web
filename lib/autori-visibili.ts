// Cosa si puo' mostrare in pubblico di ogni collaboratore. Di default NIENTE contatti:
// email, LinkedIn e Twitter restano privati finche' l'admin non accende la spunta nel
// gestionale (my.tuttoitalia.ch, Collaboratori > Profilo pubblico). Le spunte arrivano in
// content/collaboratori-visibilita.json, scritto da scripts/sync_nuovo_sito.mjs.
// Anche "genere" viene da li': decide "Contatta il collaboratore" / "la collaboratrice".
import fs from 'fs'
import path from 'path'

export type Visibilita = { genere: 'm' | 'f' | null; email: boolean; linkedin: boolean; twitter: boolean }

const NESSUNA: Visibilita = { genere: null, email: false, linkedin: false, twitter: false }
let _v: Record<string, Partial<Visibilita>> | null = null

export function visibilita(slug: string): Visibilita {
  if (!_v) {
    try { _v = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'collaboratori-visibilita.json'), 'utf-8')) } catch { _v = {} }
  }
  const v = _v![slug] || {}
  return {
    genere: v.genere === 'm' || v.genere === 'f' ? v.genere : null,
    email: v.email === true, linkedin: v.linkedin === true, twitter: v.twitter === true,
  }
}

// Testo del pulsante nelle 4 lingue. Senza genere scelto dall'admin: "Scrivi a <nome>".
const ETICHETTE: Record<'it' | 'de' | 'fr' | 'en', { m: string; f: string; n: (nome: string) => string }> = {
  it: { m: 'Contatta il collaboratore', f: 'Contatta la collaboratrice', n: n => `Scrivi a ${n}` },
  de: { m: 'Mitarbeiter kontaktieren', f: 'Mitarbeiterin kontaktieren', n: n => `Nachricht an ${n}` },
  fr: { m: 'Contacter le collaborateur', f: 'Contacter la collaboratrice', n: n => `Écrire à ${n}` },
  en: { m: 'Contact the contributor', f: 'Contact the contributor', n: n => `Message ${n}` },
}
export function etichettaContatta(g: Visibilita['genere'], nome: string, lang: 'it' | 'de' | 'fr' | 'en' = 'it') {
  const e = ETICHETTE[lang] || ETICHETTE.it
  return g === 'm' ? e.m : g === 'f' ? e.f : e.n(nome.split(/\s+/)[0])
}
