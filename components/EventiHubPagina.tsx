import Link from 'next/link'
import { fmtData } from '@/lib/content'
import { eventoUrl, type Evento } from '@/lib/eventi'
import {
  type Hub, type HubTipo, tuttiHub, eventiDelHub, hubPath, hubUrl,
  titoloHub, descrizioneHub,
} from '@/lib/eventi-hub'
import EventoCard from '@/components/EventoCard'
import BannerSlot from '@/components/BannerSlot'
import FaqSezione from '@/components/FaqSezione'
import { faqHub } from '@/lib/faq'

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
  'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']

function perMese(eventi: Evento[]) {
  const g = new Map<string, Evento[]>()
  for (const e of eventi) {
    const k = (e.date || '0000-00').slice(0, 7)
    if (!g.has(k)) g.set(k, [])
    g.get(k)!.push(e)
  }
  return [...g.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, ev]) => {
    const [y, m] = k.split('-')
    const label = `${MESI[Number(m) - 1] || ''} ${y}`.trim()
    return { key: k, label: label.charAt(0).toUpperCase() + label.slice(1), eventi: ev }
  })
}

const ETICHETTA: Record<HubTipo, string> = { citta: 'Città', categoria: 'Categoria', paese: 'Paese' }

// Frase di apertura costruita sui dati veri dell'hub (quante date, quando è la
// prossima, dove si va): serve al lettore e tiene la pagina lontana dal
// "contenuto sottile" agli occhi di Google.
function apertura(h: Hub, ev: Evento[]): string {
  if (!ev.length) return ''
  const prossimo = ev[0]
  const luoghi = [...new Set(ev.map(e => (h.tipo === 'citta' ? e.venue : e.city)).filter(Boolean))] as string[]
  const parti: string[] = []
  parti.push(
    `Sono ${ev.length} ${ev.length === 1 ? 'l’appuntamento in programma' : 'gli appuntamenti in programma'}` +
    `${h.tipo === 'citta' ? ` a ${h.nome}` : ''}.`
  )
  if (prossimo.date) {
    // Alcuni titoli arrivano dalla biglietteria con la coda del pacchetto
    // ("… - Zusätz. Champagner-Paket (1 Magnumflasche)"): in una frase corrente
    // vanno accorciati, se no la riga diventa illeggibile.
    const nome = prossimo.title.length > 70 ? prossimo.title.slice(0, 69).trimEnd() + '…' : prossimo.title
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

export default function EventiHubPagina({ hub }: { hub: Hub }) {
  const eventi = eventiDelHub(hub)
  const gruppi = perMese(eventi)
  const titolo = titoloHub(hub)

  // Hub "fratelli" (stesso taglio) + gli altri tagli: linkarli fra loro è ciò
  // che rende la sezione navigabile sia per il lettore sia per il crawler.
  const fratelli = tuttiHub(hub.tipo).filter(h => h.slug !== hub.slug).slice(0, 12)
  const altri: { tipo: HubTipo; hubs: Hub[] }[] = (['citta', 'categoria', 'paese'] as HubTipo[])
    .filter(t => t !== hub.tipo)
    .map(t => ({ tipo: t, hubs: tuttiHub(t).slice(0, 8) }))

  const jsonld = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: titolo, description: descrizioneHub(hub), url: hubUrl(hub), inLanguage: 'it',
      isPartOf: { '@type': 'WebSite', name: 'TuttoItalia', url: 'https://www.tuttoitalia.ch' },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'TuttoItalia', item: 'https://www.tuttoitalia.ch' },
        { '@type': 'ListItem', position: 2, name: 'Eventi italiani in Svizzera', item: 'https://eventi.tuttoitalia.ch/eventi/' },
        { '@type': 'ListItem', position: 3, name: titolo, item: hubUrl(hub) },
      ],
    },
    ...(eventi.length ? [{
      '@context': 'https://schema.org', '@type': 'ItemList', name: titolo,
      numberOfItems: eventi.length,
      itemListElement: eventi.slice(0, 100).map((e, i) => ({
        '@type': 'ListItem', position: i + 1, url: eventoUrl(e.slug), name: e.title,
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
            <Link href="/eventi" className="hover:text-white">Eventi</Link>
            <span className="mx-1.5">·</span>
            <span>{ETICHETTA[hub.tipo]}</span>
          </nav>
          <h1 className="font-cooper font-bold text-white text-[30px] leading-9 sm:text-[44px] sm:leading-[52px] tracking-[-.02em]">
            {titolo}
          </h1>
          <p className="font-sans text-white/85 text-[16px] sm:text-[18px] leading-[26px] mt-3 max-w-[720px]">
            {eventi.length
              ? `${eventi.length} ${eventi.length === 1 ? 'data' : 'date'} in calendario, aggiornate ogni giorno.`
              : 'Nessuna data in programma al momento. Il calendario si aggiorna ogni giorno.'}
          </p>
        </div>
      </div>

      <div className="container-tt">
        {/* ===== Apertura discorsiva ===== */}
        {eventi.length > 0 && (
          <p className="font-sans text-[17px] leading-[28px] text-corpo max-w-[760px] pt-8">
            {apertura(hub, eventi)}
          </p>
        )}

        {/* ===== Eventi per mese ===== */}
        {gruppi.map(g => (
          <section key={g.key} className="mt-10">
            <div className="bordered-title"><h2 className="bt-heading">{g.label}</h2></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-[30px] gap-y-9">
              {g.eventi.map(e => <EventoCard key={e.id} e={e} />)}
            </div>
          </section>
        ))}

        {eventi.length === 0 && (
          <div className="py-12 max-w-[760px]">
            <p className="font-sans text-[17px] leading-[28px] text-corpo">
              In questo momento non ci sono date in programma. Gli eventi vengono aggiunti
              di continuo: guarda il calendario completo, ci sono appuntamenti italiani in
              tutta la Svizzera e nei paesi vicini.
            </p>
            <Link href="/eventi"
              className="mt-6 inline-flex items-center gap-2 bg-[#0e8a55] text-white font-semibold text-[15px] px-6 py-3 rounded-full hover:bg-[#0a7343]">
              Vai al calendario completo
            </Link>
          </div>
        )}

        <FaqSezione faq={faqHub(hub, eventi)} className="mt-12" />

        <div className="mt-12">
          <BannerSlot slot="eventi-hub" variant="leaderboard" lang="it" label="top" />
        </div>

        {/* ===== Navigazione fra hub ===== */}
        {fratelli.length > 0 && (
          <section className="mt-12">
            <div className="bordered-title">
              <h2 className="bt-heading">
                {hub.tipo === 'citta' ? 'Eventi italiani in altre città'
                  : hub.tipo === 'paese' ? 'Eventi italiani in altri paesi'
                  : 'Altre categorie'}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {fratelli.map(h => (
                <Link key={h.slug} href={hubPath(h)}
                  className="font-sans text-[14px] border border-line rounded-full px-4 py-2 text-ink hover:border-[#0a7343] hover:text-[#0a7343] transition-colors">
                  {h.nome}
                </Link>
              ))}
            </div>
          </section>
        )}

        {altri.map(({ tipo, hubs }) => hubs.length > 0 && (
          <section key={tipo} className="mt-10">
            <h2 className="font-cooper font-semibold text-[15px] uppercase tracking-wide text-ink mb-3">
              {tipo === 'citta' ? 'Sfoglia per città' : tipo === 'categoria' ? 'Sfoglia per categoria' : 'Sfoglia per paese'}
            </h2>
            <div className="flex flex-wrap gap-2">
              {hubs.map(h => (
                <Link key={h.slug} href={hubPath(h)}
                  className="font-sans text-[14px] border border-line rounded-full px-4 py-2 text-ink hover:border-[#0a7343] hover:text-[#0a7343] transition-colors">
                  {titoloHub(h)}
                </Link>
              ))}
            </div>
          </section>
        ))}

        <div className="mt-12 mb-6 text-center">
          <Link href="/eventi" className="font-sans text-[15px] text-[#0a7343] hover:underline">
            Tutti gli eventi italiani in calendario →
          </Link>
        </div>
      </div>
    </div>
  )
}
