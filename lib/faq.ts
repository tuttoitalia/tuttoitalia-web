// Domande frequenti costruite SOLO sui dati veri dell'evento o dell'hub (data, luogo,
// porte, biglietti). Si mostrano nella pagina e vanno nei dati strutturati FAQPage:
// le leggono gli assistenti vocali, Google e i motori AI quando rispondono a una domanda
// diretta ("quando suona X a Zurigo?"). Una domanda senza dato non si scrive.
import { fmtData, type Lang } from './i18n'
import type { Evento } from './eventi'
import { titoloHub, nomeHub, type Hub } from './eventi-hub'
import { dataEv, nomeCitta, nomePaese } from './eventi-i18n'

export type Faq = { d: string; r: string }

// Sotto le due domande non vale la pena: una sezione FAQ con una riga sola e' rumore.
const MINIMO = 2

// la citta' solo se l'indirizzo non la contiene gia' ("Städtle 34, 9490 Vaduz, Vaduz")
const luogoDi = (e: Evento) => [e.venue, e.address, e.city && !(e.address || '').includes(e.city) ? e.city : null].filter(Boolean).join(', ')

export function faqEvento(e: Evento, o: { annullata: boolean; rimandata: boolean }, lang: Lang = 'it'): Faq[] {
  if (e.breve) return []
  if (lang !== 'it') return faqEventoLingua(e, o, lang)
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
  } else if (e.time) {
    out.push({ d: 'A che ora inizia?', r: `L'inizio è previsto alle ${e.time}.` })
  }
  if (e.freeEntry) {
    out.push({ d: 'Serve un biglietto?', r: 'No, l\'ingresso è libero.' })
  } else if (e.ticketUrl) {
    out.push({
      d: 'Dove si comprano i biglietti?',
      r: e.soldOut ? 'I biglietti risultano esauriti presso la biglietteria ufficiale.'
        : 'Presso la biglietteria ufficiale: il link diretto è nel riquadro Biglietti di questa pagina.',
    })
    if (e.price && /\d/.test(e.price)) out.push({ d: 'Quanto costano i biglietti?', r: `Biglietti da ${e.price.trim().replace(/\.$/, '')} nella biglietteria ufficiale.` })
    // disponibilita' (28.10.2026): la domanda piu' frequente dopo il prezzo
    if (!e.soldOut) out.push({ d: 'Ci sono ancora biglietti?', r: e.lastTickets ? 'Sì, ma sono gli ultimi: la biglietteria ufficiale segnala pochi posti rimasti.' : 'Sì, al momento dell\'ultimo aggiornamento i biglietti sono in vendita nella biglietteria ufficiale.' })
  }
  // come arrivare: indirizzo e percorso su Google Maps nel riquadro Luogo (28.10.2026)
  if (e.venue && e.address) {
    out.push({ d: `Come si arriva a ${e.venue}?`, r: `L'indirizzo è ${luogoDi(e).replace(`${e.venue}, `, '')}. Nel riquadro Luogo di questa pagina c'è il link al percorso su Google Maps.` })
  }
  return out.length >= MINIMO ? out : []
}

// Le stesse domande in tedesco, francese e inglese (pagine /de/eventi, /fr/eventi, /en/eventi).
function faqEventoLingua(e: Evento, o: { annullata: boolean; rimandata: boolean }, lang: Exclude<Lang, 'it'>): Faq[] {
  const out: Faq[] = []
  const data = dataEv(e.date, lang)
  const luogo = [e.venue, e.address, e.city && !(e.address || '').includes(e.city) ? nomeCitta(e.city, lang) : null].filter(Boolean).join(', ')
  const estero = e.country && e.country !== 'Svizzera' ? ` (${nomePaese(e.country, lang)})` : ''
  const prezzo = e.price && /\d/.test(e.price) ? e.price.trim().replace(/\.$/, '') : ''
  const p = e.passato
  // indirizzo per «come si arriva»: via e citta', senza ripetere il nome della sala
  const indirizzo = [e.address, e.city && !(e.address || '').includes(e.city) ? nomeCitta(e.city, lang) : null].filter(Boolean).join(', ')
  const h = (ora: string | null | undefined) => (ora || '').replace(':', 'h')
  const T = {
    de: {
      quando: `${e.title}: Wann ${p ? 'fand es statt' : 'findet es statt'}?`,
      rData: p ? `Am ${data}.` : o.annullata ? `Der Termin vom ${data} wurde abgesagt.`
        : o.rimandata ? `Der Termin vom ${data} wurde verschoben: Das neue Datum steht auf dieser Seite, sobald es offiziell ist.`
        : `Am ${data}${e.time ? ` um ${e.time} Uhr` : ''}.`,
      dove: `Wo ${p ? 'fand es statt' : 'findet es statt'}?`, rDove: `${luogo}${estero}.`,
      porte: 'Wann ist Türöffnung?', rPorte: `Türöffnung ist um ${e.doors} Uhr${e.time ? `, Beginn um ${e.time} Uhr` : ''}.`,
      serve: 'Braucht man ein Ticket?', rServe: 'Nein, der Eintritt ist frei.',
      dove2: 'Wo gibt es Tickets?', rDove2: e.soldOut ? 'Bei der offiziellen Ticketstelle sind die Tickets ausverkauft.'
        : 'Bei der offiziellen Ticketstelle: Der direkte Link steht im Kasten Tickets auf dieser Seite.',
      costo: 'Wie viel kosten die Tickets?', rCosto: `Tickets ab ${prezzo} in der offiziellen Vorverkaufsstelle.`,
      inizio: 'Wann beginnt es?', rInizio: `Beginn ist um ${e.time} Uhr.`,
      dispo: 'Gibt es noch Tickets?', rDispo: e.lastTickets ? 'Ja, aber nur noch wenige: Die offizielle Vorverkaufsstelle meldet die letzten Plätze.' : 'Ja, beim letzten Update waren die Tickets bei der offiziellen Vorverkaufsstelle erhältlich.',
      arrivo: `Wie komme ich zu ${e.venue}?`, rArrivo: `Die Adresse ist ${indirizzo}. Im Kasten Ort auf dieser Seite steht der Link zur Route auf Google Maps.`,
    },
    fr: {
      quando: `Quand ${p ? 'a eu lieu' : 'a lieu'} ${e.title} ?`,
      rData: p ? `Le ${data}.` : o.annullata ? `La date du ${data} a été annulée.`
        : o.rimandata ? `La date du ${data} a été reportée : la nouvelle date sera indiquée sur cette page dès qu’elle sera officielle.`
        : `Le ${data}${e.time ? ` à ${h(e.time)}` : ''}.`,
      dove: `Où ${p ? 'a eu lieu' : 'a lieu'} l’événement ?`, rDove: `${luogo}${estero}.`,
      porte: 'À quelle heure ouvrent les portes ?', rPorte: `Les portes ouvrent à ${h(e.doors)}${e.time ? `, le début est prévu à ${h(e.time)}` : ''}.`,
      serve: 'Faut-il un billet ?', rServe: 'Non, l’entrée est libre.',
      dove2: 'Où acheter les billets ?', rDove2: e.soldOut ? 'Les billets sont épuisés auprès de la billetterie officielle.'
        : 'Auprès de la billetterie officielle : le lien direct se trouve dans l’encadré Billets de cette page.',
      costo: 'Combien coûtent les billets ?', rCosto: `Billets dès ${prezzo} à la billetterie officielle.`,
      inizio: 'À quelle heure ça commence ?', rInizio: `Le début est prévu à ${h(e.time)}.`,
      dispo: 'Reste-t-il des billets ?', rDispo: e.lastTickets ? 'Oui, mais ce sont les derniers : la billetterie officielle signale peu de places restantes.' : 'Oui, lors de la dernière mise à jour, les billets étaient en vente à la billetterie officielle.',
      arrivo: `Comment se rendre à ${e.venue} ?`, rArrivo: `L’adresse est ${indirizzo}. L’encadré Lieu de cette page contient le lien vers l’itinéraire sur Google Maps.`,
    },
    en: {
      quando: `When ${p ? 'was' : 'is'} ${e.title}?`,
      rData: p ? `On ${data}.` : o.annullata ? `The date of ${data} has been cancelled.`
        : o.rimandata ? `The date of ${data} has been postponed: the new date will appear on this page as soon as it is official.`
        : `On ${data}${e.time ? ` at ${e.time}` : ''}.`,
      dove: `Where ${p ? 'did it take place' : 'does it take place'}?`, rDove: `At ${luogo}${estero}.`,
      porte: 'What time do the doors open?', rPorte: `Doors open at ${e.doors}${e.time ? `, the show starts at ${e.time}` : ''}.`,
      serve: 'Do I need a ticket?', rServe: 'No, admission is free.',
      dove2: 'Where can I buy tickets?', rDove2: e.soldOut ? 'Tickets are sold out at the official box office.'
        : 'At the official box office: the direct link is in the Tickets box on this page.',
      costo: 'How much are the tickets?', rCosto: `Tickets from ${prezzo} at the official box office.`,
      inizio: 'What time does it start?', rInizio: `The show starts at ${e.time}.`,
      dispo: 'Are tickets still available?', rDispo: e.lastTickets ? 'Yes, but only a few: the official box office reports the last seats.' : 'Yes, at the last update tickets were on sale at the official box office.',
      arrivo: `How do I get to ${e.venue}?`, rArrivo: `The address is ${indirizzo}. The Venue box on this page has a link to the route on Google Maps.`,
    },
  }[lang]

  if (data) out.push({ d: T.quando, r: T.rData })
  if (luogo) out.push({ d: T.dove, r: T.rDove })
  if (p || o.annullata) return out.length >= MINIMO ? out : []
  if (e.doors) out.push({ d: T.porte, r: T.rPorte })
  else if (e.time) out.push({ d: T.inizio, r: T.rInizio })
  if (e.freeEntry) out.push({ d: T.serve, r: T.rServe })
  else if (e.ticketUrl) {
    out.push({ d: T.dove2, r: T.rDove2 })
    if (prezzo) out.push({ d: T.costo, r: T.rCosto })
    if (!e.soldOut) out.push({ d: T.dispo, r: T.rDispo })
  }
  if (e.venue && e.address) out.push({ d: T.arrivo, r: T.rArrivo })
  return out.length >= MINIMO ? out : []
}

export function faqHub(h: Hub, eventi: Evento[], lang: Lang = 'it'): Faq[] {
  if (!eventi.length) return []
  const titolo = titoloHub(h, lang)
  const nome = nomeHub(h, lang)
  const dataDi = (d: string) => (lang === 'it' ? fmtData(d, 'it') : dataEv(d, lang))
  const prime = eventi.slice(0, 5).map(e => `${e.title} (${[e.date ? dataDi(e.date) : '', h.tipo === 'citta' ? e.venue : nomeCitta(e.city, lang)].filter(Boolean).join(', ')})`)
  const k = eventi.length
  // "Volkshaus" e "Volkshaus Zürich" sono la stessa sala: si tiene il nome piu' lungo
  const tutte = [...new Set(eventi.map(e => (e.venue || '').trim()).filter(Boolean))]
  const sale = tutte.filter(v => !tutte.some(w => w !== v && w.toLowerCase().startsWith(v.toLowerCase())))
  const elencoSale = sale.slice(0, 8).join(', ')
  const minuscola = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)

  const T = {
    it: {
      q1: h.tipo === 'citta' ? `Quali eventi italiani ci sono a ${h.nome}?` : `Quali date ci sono in calendario per ${minuscola(titolo)}?`,
      r1: `In calendario ${k === 1 ? 'c\'è una data' : `ci sono ${k} date`}. ${k > 1 ? 'Le prime' : 'Eccola'}: ${prime.join('; ')}.`,
      q2: `In quali sale di ${h.nome}?`, r2: `${elencoSale}${sale.length > 8 ? ' e altre' : ''}.`,
      q3: 'Dove si comprano i biglietti?',
      r3: 'Ogni scheda evento di TuttoItalia ha il link diretto alla biglietteria ufficiale, con il prezzo quando lo conosciamo.',
    },
    de: {
      q1: h.tipo === 'citta' ? `Welche italienischen Events gibt es in ${nome}?` : `Welche Termine stehen im Kalender für ${titolo}?`,
      r1: `Im Kalender ${k === 1 ? 'steht ein Termin' : `stehen ${k} Termine`}. ${k > 1 ? 'Die ersten' : 'Hier ist er'}: ${prime.join('; ')}.`,
      q2: `An welchen Orten in ${nome}?`, r2: `${elencoSale}${sale.length > 8 ? ' und weitere' : ''}.`,
      q3: 'Wo gibt es Tickets?',
      r3: 'Jede Event-Seite von TuttoItalia hat den direkten Link zur offiziellen Ticketstelle, mit dem Preis, wenn wir ihn kennen.',
    },
    fr: {
      q1: h.tipo === 'citta' ? `Quels événements italiens y a-t-il à ${nome} ?` : `Quelles dates sont au calendrier pour ${minuscola(titolo)} ?`,
      r1: `${k === 1 ? 'Une date est' : `${k} dates sont`} au calendrier. ${k > 1 ? 'Les premières' : 'La voici'} : ${prime.join(' ; ')}.`,
      q2: `Dans quelles salles à ${nome} ?`, r2: `${elencoSale}${sale.length > 8 ? ' et d’autres' : ''}.`,
      q3: 'Où acheter les billets ?',
      r3: 'Chaque fiche événement de TuttoItalia contient le lien direct vers la billetterie officielle, avec le prix quand nous le connaissons.',
    },
    en: {
      q1: h.tipo === 'citta' ? `Which Italian events are on in ${nome}?` : `Which dates are in the calendar for ${titolo}?`,
      r1: `There ${k === 1 ? 'is one date' : `are ${k} dates`} in the calendar. ${k > 1 ? 'The first ones' : 'Here it is'}: ${prime.join('; ')}.`,
      q2: `Which venues in ${nome}?`, r2: `${elencoSale}${sale.length > 8 ? ' and more' : ''}.`,
      q3: 'Where can I buy tickets?',
      r3: 'Every TuttoItalia event page has a direct link to the official box office, with the price when we know it.',
    },
  }[lang]

  const out: Faq[] = [{ d: T.q1, r: T.r1 }]
  if (h.tipo === 'citta' && sale.length > 1) out.push({ d: T.q2, r: T.r2 })
  out.push({ d: T.q3, r: T.r3 })
  return out.length >= MINIMO ? out : []
}

export function schemaFaq(faq: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(f => ({ '@type': 'Question', name: f.d, acceptedAnswer: { '@type': 'Answer', text: f.r } })),
  }
}
