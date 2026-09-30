import Link from 'next/link'
import type { Metadata } from 'next'
import { eventiArchivio, EVENTI_BASE } from '@/lib/eventi'
import EventoCard from '@/components/EventoCard'

// Indice dell'archivio.
// Serve a due cose: dare a chi legge un posto dove ritrovare un concerto a cui
// è stato, e dare ai motori un punto d'ingresso HTML verso le schede passate.
// Senza questa pagina quelle schede sarebbero orfane: raggiungibili solo dal
// sitemap, che è un suggerimento, non un collegamento.
const URL_ARCHIVIO = `${EVENTI_BASE}/eventi/archivio/`

export const metadata: Metadata = {
  title: 'Archivio eventi italiani in Svizzera | TuttoItalia',
  description:
    'Gli eventi italiani in Svizzera già svolti dal 2008 a oggi: concerti, spettacoli e feste della comunità italiana, anno per anno, con data e luogo.',
  keywords: ['archivio eventi italiani', 'concerti italiani Svizzera', 'eventi passati', 'comunità italiana'],
  alternates: { canonical: URL_ARCHIVIO },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  openGraph: {
    title: 'Archivio eventi italiani in Svizzera',
    description: 'Concerti, spettacoli e feste della comunità italiana in Svizzera già svolti, anno per anno.',
    url: URL_ARCHIVIO,
    type: 'website',
    siteName: 'TuttoItalia',
    locale: 'it_IT',
    images: [`${EVENTI_BASE}/eventi-svizzera.jpg`],
  },
}

/** Raggruppa per anno, dal più recente. */
function perAnno(eventi: ReturnType<typeof eventiArchivio>) {
  const gruppi = new Map<string, typeof eventi>()
  for (const e of eventi) {
    const anno = (e.date || '').slice(0, 4) || 'Senza data'
    if (!gruppi.has(anno)) gruppi.set(anno, [])
    gruppi.get(anno)!.push(e)
  }
  return [...gruppi.entries()].sort((a, b) => b[0].localeCompare(a[0]))
}

export default function ArchivioPagina() {
  const eventi = eventiArchivio()
  const anni = perAnno(eventi)

  return (
    <div>
      <div className="border-t border-line">
        <div className="max-w-[980px] mx-auto px-5 sm:px-10 pt-5 pb-8">
          <nav className="meta-text mb-3">
            <Link href="/eventi" className="hover:text-[#0a7343]">Eventi</Link> · <span>Archivio</span>
          </nav>
          <h1 className="font-cooper font-bold text-ink text-[30px] leading-9 sm:text-[45px] sm:leading-[55px] tracking-[-.02em] mt-2.5 mb-4">
            Archivio eventi
          </h1>
          <p className="font-sans text-[17px] sm:text-[19px] leading-[28px] text-corpo max-w-[720px]">
            {eventi.length > 0
              ? <>Gli eventi italiani già svolti, dal 2008 a oggi: {`${eventi.length} date anno per anno.`} Per quelli in programma
                  c&apos;è il <Link href="/eventi" className="underline hover:text-[#0a7343]">calendario</Link>.</>
              : <>Qui finiranno gli eventi già svolti. Per ora ci sono solo quelli in
                  programma, nel <Link href="/eventi" className="underline hover:text-[#0a7343]">calendario</Link>.</>}
          </p>
        </div>
      </div>

      <div className="container-tt pb-16">
        {anni.map(([anno, lista]) => (
          <section key={anno} className="pt-10">
            <h2 className="font-cooper font-semibold text-ink text-[22px] sm:text-[26px] mb-5">{anno}</h2>
            {/* Gli eventi raccontati hanno la card con la foto; le altre date (dal 2008,
                importate da Base44) stanno in un elenco compatto: sono centinaia e con la
                foto la pagina peserebbe megabyte. */}
            {lista.some(e => !e.breve) && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-[30px] gap-y-[36px]">
                {lista.filter(e => !e.breve).map(e => <EventoCard key={e.slug} e={e} />)}
              </div>
            )}
            {lista.some(e => e.breve) && (
              <ul className={`grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 ${lista.some(e => !e.breve) ? 'mt-8' : ''}`}>
                {lista.filter(e => e.breve).map(e => (
                  <li key={e.slug} className="border-b border-line py-2.5">
                    <Link href={`/eventi/${e.slug}/`} className="group block">
                      <span className="block font-sans font-semibold text-[15px] text-ink group-hover:text-[#0a7343] transition-colors">{e.title}</span>
                      <span className="block font-sans text-[13px] text-corpo">
                        {[e.date ? new Date(e.date + 'T00:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'long' }) : '', e.venue, e.city].filter(Boolean).join(' · ')}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
