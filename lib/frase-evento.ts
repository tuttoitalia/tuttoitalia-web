// Frase di risposta in cima alla scheda evento (Cirano, 28.10.2026, ottimizzazione per AI Overviews,
// ChatGPT e Perplexity): chi, quando, dove, a che ora, porte e prezzo in una o due frasi complete,
// nella lingua della pagina. Le AI citano frasi intere, non una lista di dati come «In breve».
// Esempio: «Paolo Ruffini - DIN DON DOWN è in programma domenica 4 aprile 2027 alle 20:30 a Locarno
// (Palazzetto Fevi). Apertura porte alle 19:30. Biglietti da 45.00 CHF.»
import type { Evento } from '@/lib/eventi'
import type { Lang } from '@/lib/i18n'
import { dataConGiornoEv, nomeCitta, nomePaese } from '@/lib/eventi-i18n'

type Stato = { annullata?: boolean; rimandata?: boolean }

export function fraseRisposta(e: Evento, lang: Lang, st: Stato = {}): string | null {
  if (!e.date || !e.city) return null
  let giorno = dataConGiornoEv(e.date, lang)
  if (lang === 'it' || lang === 'fr') giorno = giorno.charAt(0).toLowerCase() + giorno.slice(1)
  const citta = nomeCitta(e.city, lang)
  const estero = e.country && e.country !== 'Svizzera' ? nomePaese(e.country, lang) : ''
  const tra = [e.venue, estero].filter(Boolean).join(', ')
  const dove = `${citta}${tra ? ` (${tra})` : ''}`
  const T = e.title.trim()
  const ora = e.time || ''
  const oraFr = ora.replace(':', 'h')
  const vendita = !e.passato && !st.annullata

  if (lang === 'de') {
    if (st.annullata) return `${T} am ${giorno} in ${dove} wurde abgesagt.`
    if (e.passato) return `${T} fand am ${giorno} in ${dove} statt.`
    const f = [`${T} findet am ${giorno}${ora ? ` um ${ora} Uhr` : ''} in ${dove} statt.`]
    if (st.rimandata) f.push('Das Datum wurde verschoben.')
    if (e.doors) f.push(`Türöffnung um ${e.doors} Uhr.`)
    if (vendita) f.push(e.soldOut ? 'Das Event ist ausverkauft.' : e.freeEntry ? 'Eintritt frei.' : e.price ? `Tickets ab ${e.price}.` : '')
    return f.filter(Boolean).join(' ')
  }
  if (lang === 'fr') {
    if (st.annullata) return `${T}, prévu le ${giorno} à ${dove}, a été annulé.`
    if (e.passato) return `${T} a eu lieu le ${giorno} à ${dove}.`
    const f = [`${T} a lieu le ${giorno}${ora ? ` à ${oraFr}` : ''} à ${dove}.`]
    if (st.rimandata) f.push('La date a été reportée.')
    if (e.doors) f.push(`Ouverture des portes à ${e.doors.replace(':', 'h')}.`)
    if (vendita) f.push(e.soldOut ? 'Complet.' : e.freeEntry ? 'Entrée libre.' : e.price ? `Billets dès ${e.price}.` : '')
    return f.filter(Boolean).join(' ')
  }
  if (lang === 'en') {
    if (st.annullata) return `${T}, planned for ${giorno} in ${dove}, has been cancelled.`
    if (e.passato) return `${T} took place on ${giorno} in ${dove}.`
    const f = [`${T} takes place on ${giorno}${ora ? ` at ${ora}` : ''} in ${dove}.`]
    if (st.rimandata) f.push('The date has been postponed.')
    if (e.doors) f.push(`Doors open at ${e.doors}.`)
    if (vendita) f.push(e.soldOut ? 'Tickets are sold out.' : e.freeEntry ? 'Free entry.' : e.price ? `Tickets from ${e.price}.` : '')
    return f.filter(Boolean).join(' ')
  }
  if (st.annullata) return `L'evento ${T}, previsto ${giorno} a ${dove}, è stato annullato.`
  if (e.passato) return `L'evento ${T} si è svolto ${giorno} a ${dove}.`
  const f = [`${T} è in programma ${giorno}${ora ? ` alle ${ora}` : ''} a ${dove}.`]
  if (st.rimandata) f.push('La data è stata rimandata.')
  if (e.doors) f.push(`Apertura porte alle ${e.doors}.`)
  if (vendita) f.push(e.soldOut ? 'I biglietti sono esauriti.' : e.freeEntry ? 'Ingresso libero.' : e.price ? `Biglietti da ${e.price}.` : '')
  return f.filter(Boolean).join(' ')
}
