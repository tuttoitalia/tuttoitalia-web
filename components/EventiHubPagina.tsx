import Link from '@/components/Link'
import { fmtData, type Lang } from '@/lib/i18n'
import { eventoUrl, eventoInLingua, type Evento } from '@/lib/eventi'
import {
  type Hub, type HubTipo, tuttiHub, eventiDelHub, hubPath, hubUrl,
  titoloHub, descrizioneHub, nomeHub,
} from '@/lib/eventi-hub'
import { TE, eventiPathL, eventiUrlL, eventoUrlL, dataEv, meseAnnoEv, aCitta, nomeCitta } from '@/lib/eventi-i18n'
import EventoCard from '@/components/EventoCard'
import BannerSlot from '@/components/BannerSlot'
import FaqSezione from '@/components/FaqSezione'
import { faqHub } from '@/lib/faq'

function perMese(eventi: Evento[], lang: Lang) {
  const g = new Map<string, Evento[]>()
  for (const e of eventi) {
    const k = (e.date || '0000-00').slice(0, 7)
    if (!g.has(k)) g.set(k, [])
    g.get(k)!.push(e)
  }
  return [...g.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, ev]) => ({ key: k, label: meseAnnoEv(k, lang), eventi: ev }))
}

// Testi della pagina hub nelle quattro lingue (l'italiano e' quello storico).
const TH = {
  it: {
    date: (k: number) => `${k} ${k === 1 ? 'data' : 'date'} in calendario, aggiornate ogni giorno.`,
    nessuna: 'Nessuna data in programma al momento. Il calendario si aggiorna ogni giorno.',
    vuoto: 'In questo momento non ci sono date in programma. Gli eventi vengono aggiunti di continuo: guarda il calendario completo, ci sono appuntamenti italiani in tutta la Svizzera e nei paesi vicini.',
    vai: 'Vai al calendario completo',
    altre: { citta: 'Eventi italiani in altre città', paese: 'Eventi italiani in altri paesi', categoria: 'Altre categorie' },
    sfoglia: { citta: 'Sfoglia per città', categoria: 'Sfoglia per categoria', paese: 'Sfoglia per paese' },
    tutti: 'Tutti gli eventi italiani in calendario →', calendario: 'Eventi italiani in Svizzera',
  },
  de: {
    date: (k: number) => `${k} ${k === 1 ? 'Termin' : 'Termine'} im Kalender, täglich aktualisiert.`,
    nessuna: 'Zurzeit sind keine Termine geplant. Der Kalender wird täglich aktualisiert.',
    vuoto: 'Zurzeit sind keine Termine geplant. Es kommen laufend neue Events dazu: Im vollständigen Kalender findest du italienische Termine in der ganzen Schweiz und in den Nachbarländern.',
    vai: 'Zum vollständigen Kalender',
    altre: { citta: 'Italienische Events in anderen Städten', paese: 'Italienische Events in anderen Ländern', categoria: 'Weitere Kategorien' },
    sfoglia: { citta: 'Nach Stadt', categoria: 'Nach Kategorie', paese: 'Nach Land' },
    tutti: 'Alle italienischen Events im Kalender →', calendario: 'Italienische Events in der Schweiz',
  },
  fr: {
    date: (k: number) => `${k} ${k === 1 ? 'date' : 'dates'} au calendrier, mises à jour chaque jour.`,
    nessuna: 'Aucune date prévue pour le moment. Le calendrier est mis à jour chaque jour.',
    vuoto: 'Aucune date n’est prévue pour le moment. De nouveaux événements sont ajoutés en continu : consulte le calendrier complet, il y a des rendez-vous italiens dans toute la Suisse et dans les pays voisins.',
    vai: 'Voir le calendrier complet',
    altre: { citta: 'Événements italiens dans d’autres villes', paese: 'Événements italiens dans d’autres pays', categoria: 'Autres catégories' },
    sfoglia: { citta: 'Par ville', categoria: 'Par catégorie', paese: 'Par pays' },
    tutti: 'Tous les événements italiens au calendrier →', calendario: 'Événements italiens en Suisse',
  },
  en: {
    date: (k: number) => `${k} ${k === 1 ? 'date' : 'dates'} in the calendar, updated daily.`,
    nessuna: 'No dates scheduled at the moment. The calendar is updated daily.',
    vuoto: 'There are no dates scheduled right now. New events are added all the time: check the full calendar for Italian events across Switzerland and neighbouring countries.',
    vai: 'Go to the full calendar',
    altre: { citta: 'Italian events in other cities', paese: 'Italian events in other countries', categoria: 'Other categories' },
    sfoglia: { citta: 'Browse by city', categoria: 'Browse by category', paese: 'Browse by country' },
    tutti: 'All Italian events in the calendar →', calendario: 'Italian events in Switzerland',
  },
}

const ETICHETTA: Record<Lang, Record<HubTipo, string>> = {
  it: { citta: 'Città', categoria: 'Categoria', paese: 'Paese' },
  de: { citta: 'Stadt', categoria: 'Kategorie', paese: 'Land' },
  fr: { citta: 'Ville', categoria: 'Catégorie', paese: 'Pays' },
  en: { citta: 'City', categoria: 'Category', paese: 'Country' },
}

// Frase di apertura costruita sui dati veri dell'hub (quante date, quando è la
// prossima, dove si va): serve al lettore e tiene la pagina lontana dal
// "contenuto sottile" agli occhi di Google.
function apertura(h: Hub, ev: Evento[], lang: Lang): string {
  if (!ev.length) return ''
  const prossimo = ev[0]
  const luoghi = [...new Set(ev.map(e => (h.tipo === 'citta' ? e.venue : nomeCitta(e.city, lang))).filter(Boolean))] as string[]
  // Alcuni titoli arrivano dalla biglietteria con la coda del pacchetto
  // ("… - Zusätz. Champagner-Paket (1 Magnumflasche)"): in una frase corrente
  // vanno accorciati, se no la riga diventa illeggibile.
  const nome = prossimo.title.length > 70 ? prossimo.title.slice(0, 69).trimEnd() + '…' : prossimo.title
  const k = ev.length
  const parti: string[] = []

  if (lang === 'it') {
    parti.push(
      `Sono ${k} ${k === 1 ? 'l’appuntamento in programma' : 'gli appuntamenti in programma'}` +
      `${h.tipo === 'citta' ? ` a ${h.nome}` : ''}.`
    )
    if (prossimo.date) {
      parti.push(
        `Il primo è ${nome}, ${fmtData(prossimo.date, 'it')}` +
        `${prossimo.venue ? ` al ${prossimo.venue}` : ''}${h.tipo !== 'citta' && prossimo.city ? ` di ${prossimo.city}` : ''}.`
      )
    }
    if (luoghi.length > 1) {
      const elenco = luoghi.slice(0, 6).join(', ')
      parti.push(h.tipo === 'citta'
        ? `Le sale coinvolte: ${elenco}${luoghi.length > 6 ? ' e altre' : ''}.`
        : `Si va da ${luoghi[0]} a ${luoghi[luoghi.length - 1]}${luoghi.length > 2 ? `, passando per ${luoghi.slice(1, 4).join(', ')}` : ''}.`)
    }
    parti.push('Ogni scheda ha data, luogo, prezzi quando li conosciamo e il link diretto alla biglietteria ufficiale.')
    return parti.join(' ')
  }

  const dove = h.tipo === 'citta' ? ` ${aCitta(h.nome, lang)}` : ''
  const primo = [nome, prossimo.date ? dataEv(prossimo.date, lang) : '', prossimo.venue, h.tipo !== 'citta' ? nomeCitta(prossimo.city, lang) : ''].filter(Boolean).join(', ')
  const elenco = luoghi.slice(0, 6).join(', ')
  const giro = luoghi.length > 2 ? luoghi.slice(1, 4).join(', ') : ''
  if (lang === 'de') {
    parti.push(`Im Programm ${k === 1 ? 'steht 1 Termin' : `stehen ${k} Termine`}${dove}.`)
    if (prossimo.date) parti.push(`Als Erstes: ${primo}.`)
    if (luoghi.length > 1) parti.push(h.tipo === 'citta'
      ? `Die Veranstaltungsorte: ${elenco}${luoghi.length > 6 ? ' und weitere' : ''}.`
      : `Von ${luoghi[0]} bis ${luoghi[luoghi.length - 1]}${giro ? `, über ${giro}` : ''}.`)
    parti.push('Jede Seite enthält Datum, Ort, Preise (wenn bekannt) und den direkten Link zur offiziellen Ticketstelle.')
  } else if (lang === 'fr') {
    parti.push(`${k} rendez-vous au programme${dove}.`)
    if (prossimo.date) parti.push(`Le premier : ${primo}.`)
    if (luoghi.length > 1) parti.push(h.tipo === 'citta'
      ? `Les salles : ${elenco}${luoghi.length > 6 ? ' et d’autres' : ''}.`
      : `De ${luoghi[0]} à ${luoghi[luoghi.length - 1]}${giro ? `, en passant par ${giro}` : ''}.`)
    parti.push('Chaque fiche indique la date, le lieu, les prix quand nous les connaissons et le lien direct vers la billetterie officielle.')
  } else {
    parti.push(`${k} ${k === 1 ? 'event' : 'events'} on the programme${dove}.`)
    if (prossimo.date) parti.push(`The first is ${primo}.`)
    if (luoghi.length > 1) parti.push(h.tipo === 'citta'
      ? `Venues: ${elenco}${luoghi.length > 6 ? ' and more' : ''}.`
      : `From ${luoghi[0]} to ${luoghi[luoghi.length - 1]}${giro ? `, via ${giro}` : ''}.`)
    parti.push('Each page has the date, venue, prices when we know them and a direct link to the official box office.')
  }
  return parti.join(' ')
}

export default function EventiHubPagina({ hub, lang = 'it' }: { hub: Hub; lang?: Lang }) {
  const eventi = eventiDelHub(hub).map(e => eventoInLingua(e, lang))
  const gruppi = perMese(eventi, lang)
  const titolo = titoloHub(hub, lang)
  const th = TH[lang]
  const t = TE[lang]

  // Hub "fratelli" (stesso taglio) + gli altri tagli: linkarli fra loro è ciò
  // che rende la sezione navigabile sia per il lettore sia per il crawler.
  const fratelli = tuttiHub(hub.tipo).filter(h => h.slug !== hub.slug).slice(0, 12)
  const altri: { tipo: HubTipo; hubs: Hub[] }[] = (['citta', 'categoria', 'paese'] as HubTipo[])
    .filter(x => x !== hub.tipo)
    .map(x => ({ tipo: x, hubs: tuttiHub(x).slice(0, 8) }))

  const jsonld = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: titolo, description: descrizioneHub(hub, lang), url: hubUrl(hub, lang), inLanguage: lang,
      isPartOf: { '@type': 'WebSite', '@id': 'https://www.tuttoitalia.ch/#website', name: 'tuttoItalia.ch', url: 'https://www.tuttoitalia.ch/' },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'tuttoItalia.ch', item: 'https://www.tuttoitalia.ch/' },
        { '@type': 'ListItem', position: 2, name: th.calendario, item: eventiUrlL(lang) },
        { '@type': 'ListItem', position: 3, name: titolo, item: hubUrl(hub, lang) },
      ],
    },
    ...(eventi.length ? [{
      '@context': 'https://schema.org', '@type': 'ItemList', name: titolo,
      numberOfItems: eventi.length,
      itemListElement: eventi.slice(0, 100).map((e, i) => ({
        '@type': 'ListItem', position: i + 1, url: lang === 'it' ? eventoUrl(e.slug) : eventoUrlL(e.slug, lang), name: e.title,
      })),
    }] : []),
  ]

  return (
    <div>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonld).replace(/</g, '\\u003c') }} />

      {/* ===== Testata ===== */}
      <div className="bg-[linear-gradient(135deg,#1aa06a,#0a7343)]">
        <div className="container-tt py-10 sm:py-14">
          <nav className="text-white/75 font-sans text-[13px] mb-3">
            <Link href={eventiPathL(lang)} className="hover:text-white">{t.eventi}</Link>
            <span className="mx-1.5">·</span>
            <span>{ETICHETTA[lang][hub.tipo]}</span>
          </nav>
          <h1 className="font-cooper font-bold text-white text-[30px] leading-9 sm:text-[44px] sm:leading-[52px] tracking-[-.02em]">
            {titolo}
          </h1>
          <p className="font-sans text-white/85 text-[16px] sm:text-[18px] leading-[26px] mt-3 max-w-[720px]">
            {eventi.length ? th.date(eventi.length) : th.nessuna}
          </p>
        </div>
      </div>

      <div className="container-tt">
        {/* ===== Apertura discorsiva ===== */}
        {eventi.length > 0 && (
          <p className="font-sans text-[17px] leading-[28px] text-corpo max-w-[760px] pt-8">
            {apertura(hub, eventi, lang)}
          </p>
        )}

        {/* ===== Eventi per mese ===== */}
        {gruppi.map(g => (
          <section key={g.key} className="mt-10">
            <div className="bordered-title"><h2 className="bt-heading">{g.label}</h2></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-[30px] gap-y-9">
              {g.eventi.map(e => <EventoCard key={e.id} e={e} lang={lang} />)}
            </div>
          </section>
        ))}

        {eventi.length === 0 && (
          <div className="py-12 max-w-[760px]">
            <p className="font-sans text-[17px] leading-[28px] text-corpo">{th.vuoto}</p>
            <Link href={eventiPathL(lang)}
              className="mt-6 inline-flex items-center gap-2 bg-[#0e8a55] text-white font-semibold text-[15px] px-6 py-3 rounded-full hover:bg-[#0a7343]">
              {th.vai}
            </Link>
          </div>
        )}

        <FaqSezione faq={faqHub(hub, eventi, lang)} className="mt-12" titolo={t.domandeFrequenti} />

        <div className="mt-12 bg-[rgb(var(--adfill))] py-10">
          <BannerSlot slot="eventi-hub" variant="leaderboard" lang={lang} label="top" />
        </div>

        {/* ===== Navigazione fra hub ===== */}
        {fratelli.length > 0 && (
          <section className="mt-12">
            <div className="bordered-title">
              <h2 className="bt-heading">{th.altre[hub.tipo]}</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {fratelli.map(h => (
                <Link key={h.slug} href={hubPath(h, lang)}
                  className="font-sans text-[14px] border border-line rounded-full px-4 py-2 text-ink hover:border-[#0a7343] hover:text-[#0a7343] transition-colors">
                  {nomeHub(h, lang)}
                </Link>
              ))}
            </div>
          </section>
        )}

        {altri.map(({ tipo, hubs }) => hubs.length > 0 && (
          <section key={tipo} className="mt-10">
            <h2 className="font-cooper font-semibold text-[15px] uppercase tracking-wide text-ink mb-3">
              {th.sfoglia[tipo]}
            </h2>
            <div className="flex flex-wrap gap-2">
              {hubs.map(h => (
                <Link key={h.slug} href={hubPath(h, lang)}
                  className="font-sans text-[14px] border border-line rounded-full px-4 py-2 text-ink hover:border-[#0a7343] hover:text-[#0a7343] transition-colors">
                  {titoloHub(h, lang)}
                </Link>
              ))}
            </div>
          </section>
        ))}

        <div className="mt-12 mb-6 text-center">
          <Link href={eventiPathL(lang)} className="font-sans text-[15px] text-[#0a7343] hover:underline">
            {th.tutti}
          </Link>
        </div>
      </div>
    </div>
  )
}
