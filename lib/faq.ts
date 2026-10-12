// Domande frequenti costruite SOLO sui dati veri dell'evento o dell'hub (data, luogo,
// porte, biglietti). Si mostrano nella pagina e vanno nei dati strutturati FAQPage:
// le leggono gli assistenti vocali, Google e i motori AI quando rispondono a una domanda
// diretta ("quando suona X a Zurigo?"). Una domanda senza dato non si scrive.
import { fmtData } from './i18n'
import type { Evento } from './eventi'
import { titoloHub, type Hub } from './eventi-hub'

export type Faq = { d: string; r: string }

// Sotto le due domande non vale la pena: una sezione FAQ con una riga sola e' rumore.
const MINIMO = 2

// la citta' solo se l'indirizzo non la contiene gia' ("Städtle 34, 9490 Vaduz, Vaduz")
const luogoDi = (e: Evento) => [e.venue, e.address, e.city && !(e.address || '').includes(e.city) ? e.city : null].filter(Boolean).join(', ')

export function faqEvento(e: Evento, o: { annullata: boolean; rimandata: boolean }): Faq[] {
  if (e.breve) return []
  const out: Faq[] = []
  const data = e.date ? fmtData(e.date, 'it') : ''
  const ora = e.time ? ` alle ${e.time}` : ''

  if (data) {
    out.push({
      // il titolo e' spesso un nome di persona: "Laura Pausini: quando si svolge?"
      d: `${e.title}: quando ${e.passato ? 'si è svolto' : 'si svolge'}?`,
      r: e.passato ? `Il ${data}.`
        : o.annullata ? `La data del ${data} risulta annullata.`
        : o.rimandata ? `La data del ${data} risulta rinviata: la nuova data sarà indicata in questa pagina appena è ufficiale.`
        : `Il ${data}${ora}.`,
    })
  }
  if (luogoDi(e)) {
    out.push({
      d: `Dove ${e.passato ? 'si è svolto' : 'si svolge'}?`,
      r: `Presso ${luogoDi(e)}${e.country && e.country !== 'Svizzera' ? ` (${e.country})` : ''}.`,
    })
  }
  if (e.passato || o.annullata) return out.length >= MINIMO ? out : []

  if (e.doors) {
    out.push({ d: 'A che ora aprono le porte?', r: `Le porte aprono alle ${e.doors}${e.time ? `, l'inizio è previsto alle ${e.time}` : ''}.` })
  }
  if (e.freeEntry) {
    out.push({ d: 'Serve un biglietto?', r: 'No, l\'ingresso è libero.' })
  } else if (e.ticketUrl) {
    out.push({
      d: 'Dove si comprano i biglietti?',
      r: e.soldOut ? 'I biglietti risultano esauriti presso la biglietteria ufficiale.'
        : 'Presso la biglietteria ufficiale: il link diretto è nel riquadro Biglietti di questa pagina.',
    })
    if (e.price && /\d/.test(e.price)) out.push({ d: 'Quanto costano i biglietti?', r: `Prezzo indicato: ${e.price.trim().replace(/\.$/, '')}.` })
  }
  return out.length >= MINIMO ? out : []
}

export function faqHub(h: Hub, eventi: Evento[]): Faq[] {
  if (!eventi.length) return []
  const titolo = titoloHub(h)
  const prime = eventi.slice(0, 5).map(e => `${e.title} (${[e.date ? fmtData(e.date, 'it') : '', h.tipo === 'citta' ? e.venue : e.city].filter(Boolean).join(', ')})`)
  const out: Faq[] = [{
    d: h.tipo === 'citta' ? `Quali eventi italiani ci sono a ${h.nome}?` : `Quali date ci sono in calendario per ${titolo.charAt(0).toLowerCase() + titolo.slice(1)}?`,
    r: `In calendario ${eventi.length === 1 ? 'c\'è una data' : `ci sono ${eventi.length} date`}. ${eventi.length > 1 ? 'Le prime' : 'Eccola'}: ${prime.join('; ')}.`,
  }]
  if (h.tipo === 'citta') {
    // "Volkshaus" e "Volkshaus Zürich" sono la stessa sala: si tiene il nome piu' lungo
    const tutte = [...new Set(eventi.map(e => (e.venue || '').trim()).filter(Boolean))]
    const sale = tutte.filter(v => !tutte.some(w => w !== v && w.toLowerCase().startsWith(v.toLowerCase())))
    if (sale.length > 1) out.push({ d: `In quali sale di ${h.nome}?`, r: `${sale.slice(0, 8).join(', ')}${sale.length > 8 ? ' e altre' : ''}.` })
  }
  out.push({
    d: 'Dove si comprano i biglietti?',
    r: 'Ogni scheda evento di TuttoItalia ha il link diretto alla biglietteria ufficiale, con il prezzo quando lo conosciamo.',
  })
  return out.length >= MINIMO ? out : []
}

export function schemaFaq(faq: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(f => ({ '@type': 'Question', name: f.d, acceptedAnswer: { '@type': 'Answer', text: f.r } })),
  }
}
