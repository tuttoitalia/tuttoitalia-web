// Anteprima della home nei link condivisi (WhatsApp, Facebook, X, Telegram), Cirano 14.11.2026: foto e titolo
// della notizia d'apertura della prima pagina, la stessa che HomeLocale mette in cima (evidenza_pos 1, altrimenti
// la prima notizia della home). Il <title> della pagina resta quello del portale; cambiano solo og: e twitter:.
// Si aggiorna a ogni ricostruzione del sito, come la home.
import type { Metadata } from 'next'
import { articoliHome, articoliInEvidenza, type Lang, type Articolo } from '@/lib/content'
import { conFotoPosto } from '@/lib/foto-card'

const LOCALE: Record<Lang, string> = { it: 'it_CH', de: 'de_CH', fr: 'fr_CH', en: 'en_GB' }
const URL_HOME: Record<Lang, string> = { it: 'https://www.tuttoitalia.ch/', de: 'https://www.tuttoitalia.ch/de', fr: 'https://www.tuttoitalia.ch/fr', en: 'https://www.tuttoitalia.ch/en' }

export function socialHome(lang: Lang): Pick<Metadata, 'openGraph' | 'twitter'> {
  const evid = articoliInEvidenza(lang, 3) as Articolo[]
  const art = evid[0] ?? articoliHome(lang)[0]
  if (!art) return {}
  // la foto che la notizia ha in apertura (copertina o foto scelta per quel posto), poi copertina e foto grande
  // conFotoPosto mette la foto scelta per il posto in thumb (15.11.2026: prendeva image, la hero, e su WhatsApp usciva il collage)
  const foto = conFotoPosto(art, 'apertura').thumb || art.thumb || art.image
  const titolo = art.title
  const desc = (art.subtitle || art.seo_description || '').replace(/\s+/g, ' ').trim().slice(0, 200)
  const immagini = foto ? [{ url: foto, alt: titolo }] : [{ url: '/og/tuttoitalia.png', width: 1200, height: 630, alt: 'tuttoItalia.ch' }]
  return {
    openGraph: { type: 'website', siteName: 'tuttoItalia.ch', locale: LOCALE[lang], url: URL_HOME[lang], title: titolo, ...(desc ? { description: desc } : {}), images: immagini },
    twitter: { card: 'summary_large_image', title: titolo, ...(desc ? { description: desc } : {}), images: immagini.map(i => i.url) },
  }
}
