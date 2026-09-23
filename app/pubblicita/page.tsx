import type { Metadata } from 'next'
import localFont from 'next/font/local'
import BookingForm from './BookingForm'
import './pubblicita.css'

// Inter self-hosted (woff2 nel repo): evita il bug di Turbopack su next/font/google in output:export.
const inter = localFont({
  src: [
    { path: '../fonts/Inter-300.woff2', weight: '300', style: 'normal' },
    { path: '../fonts/Inter-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/Inter-500.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/Inter-600.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/Inter-700.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/Inter-800.woff2', weight: '800', style: 'normal' },
  ],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Pubblicità',
  description:
    'Fai pubblicità su tuttoItalia.ch: banner, articoli redazionali in 4 lingue, newsletter profilate, social e media partnership. Raggiungi gli italiani in Svizzera.',
}

const STATS: { n: string; l: string; pre?: string; txt?: boolean }[] = [
  { n: "114'000", l: 'visitatori unici al mese' },
  { n: '2,1 mio', pre: 'oltre', l: 'pagine viste al mese', txt: true },
  { n: "82'000", l: 'contatti newsletter profilati' },
  { n: 'dal 2003', l: 'primo giornale italiano online in CH' },
]

const WHY = [
  {
    k: 'Targeting',
    t: 'Per rubrica e per interesse',
    d: 'Attualità, Cinema, Eventi, Gastronomia, Imprese, Motori, Musica, Politica, Sport, Turismo, Wellness & Salute. Il 74% dei lettori è in Svizzera, il 14% fra Germania, Francia e Paesi Bassi.',
  },
  {
    k: 'First-party data',
    t: 'Community registrata',
    d: "57'200 membri attivi, profili reali e consensi: campagne rilevanti, niente sprechi. Le newsletter segmentate vengono aperte dal 60%.",
  },
  {
    k: 'Multicanale',
    t: 'Sito, newsletter, social, eventi',
    d: 'Banner, articoli redazionali, media partnership e presenza agli eventi dal vivo.',
  },
]

const FORMATI = [
  { f: 'Banner Background', p: 'Sfondo dell’intero portale, tutte le pagine', m: 'JPEG, PNG' },
  { f: 'Banner Big', p: 'Sopra i contenuti, tutte le pagine', m: 'JPEG, PNG, GIF, video' },
  { f: 'Banner Right / Left', p: 'Colonne laterali, tutte le pagine', m: 'JPEG, PNG, GIF' },
  { f: 'Articolo redazionale', p: 'Portale, fino a 4 lingue, rilancio su newsletter e social', m: 'Testo + foto / video' },
  { f: 'Newsletter dedicata', p: "Invio al pubblico selezionato per età, zona e interessi: da 1'800 a 3'000 letture reali per invio", m: 'Contenuto su misura' },
  { f: 'Social media', p: 'Facebook, Instagram, YouTube, TikTok, LinkedIn, Pinterest', m: 'Post e story' },
  { f: 'Media partnership', p: 'Sito + newsletter + presenza all’evento', m: 'Su misura' },
]

export default function Pubblicita() {
  return (
    <div className={`padv ${inter.className}`}>
      {/* HERO */}
      <section className="phero">
        <div className="container">
          <div className="phero__eyebrow">Advertising &amp; Agenzie</div>
          <h1 className="phero__title">Parla agli italiani <em>in Svizzera</em>.</h1>
          <p className="phero__sub">
            Una community italofona profilata, fedele e altospendente. Formati premium, gestione
            semplice e un&apos;area dedicata alle agenzie che comprano e rivendono i nostri spazi.
          </p>
          <div className="phero__cta">
            <a className="btn btn--red" href="#prenota">Prenota uno spazio</a>
            <a className="btn btn--ghost-light" href="#formati">Formati &amp; prezzi →</a>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="psection">
        <div className="container">
          <div className="stats">
            {STATS.map(s => (
              <div key={s.l}>
                <div className={`stat__num${s.txt ? ' stat__num--txt' : ''}`}>
                  {s.pre && <span className="stat__pre">{s.pre}</span>}{s.n}
                </div>
                <div className="stat__lbl">{s.l}</div>
              </div>
            ))}
          </div>
          <p className="fonte">Fonte: media data Tuttoitalia, agosto 2026.</p>
        </div>
      </section>

      {/* WHY */}
      <section className="psection psection--line">
        <div className="container">
          <div className="psection__head">
            <div className="psection__eyebrow">Perché tuttoItalia.ch</div>
            <h2 className="psection__title">Un pubblico che altrove non trovi.</h2>
            <p className="psection__lead">
              Italiani e italofoni residenti in Svizzera: alto potere d&apos;acquisto, legame forte
              con l&apos;Italia, interessi precisi, da eventi e motori a viaggi, gastronomia e casa. E chi arriva resta: il coinvolgimento è fra il 78 e l&apos;81 per cento, tre volte la media dei media online.
            </p>
          </div>
          <div className="grid grid--3">
            {WHY.map(x => (
              <article key={x.k} className="lcard">
                <div className="lcard__body">
                  <div className="kicker">{x.k}</div>
                  <h3 className="lcard__title">{x.t}</h3>
                  <p className="lcard__meta">{x.d}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FORMATI & PREZZI */}
      <section className="psection psection--line" id="formati">
        <div className="container">
          <div className="section-head-row">
            <div>
              <h2>Formati &amp; prezzi</h2>
              <p>Prezzi su richiesta, IVA esclusa. Pacchetti e tariffe agenzia su richiesta.</p>
            </div>
          </div>
          <div className="twrap">
            <table className="table">
              <thead>
                <tr><th>Formato</th><th>Posizione</th><th>Materiali</th><th>Prezzo</th></tr>
              </thead>
              <tbody>
                {FORMATI.map(r => (
                  <tr key={r.f}>
                    <td><b>{r.f}</b></td>
                    <td>{r.p}</td>
                    <td>{r.m}</td>
                    <td className="table__price">su richiesta</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* AREA AGENZIE */}
      <section className="membership" id="agenzie">
        <div className="container">
          <div className="psection__eyebrow">Area Agenzie</div>
          <h2 className="psection__title">Compra spazi. Rivendili ai tuoi clienti.</h2>
          <p className="psection__lead">
            Le agenzie partner accedono a tariffe riservate, spazi in esclusiva e un pannello per
            gestire i banner dei propri clienti. Tu vendi, noi pubblichiamo.
          </p>
          <div className="membership__grid">
            <div className="plan">
              <div className="plan__name">Agenzia Partner</div>
              <div className="plan__price">−25% <small>tariffe riservate</small></div>
              <ul>
                <li>Sconto agenzia su tutti i formati</li>
                <li>Pannello gestione banner multi-cliente</li>
                <li>Report mensili di rendimento</li>
                <li>Fatturazione unica</li>
              </ul>
              <a className="btn btn--ghost-light btn--block" href="#prenota">Diventa partner</a>
            </div>
            <div className="plan plan--featured">
              <div className="plan__name">Esclusiva di rubrica</div>
              <div className="plan__price">su misura</div>
              <ul>
                <li>Sponsor unico di una rubrica (es. Motori, Eventi)</li>
                <li>Spazi in esclusiva + articoli redazionali</li>
                <li>Presenza agli eventi dal vivo</li>
                <li>Rivendibile ai tuoi clienti</li>
              </ul>
              <a className="btn btn--red btn--block" href="#prenota">Richiedi un&apos;offerta</a>
            </div>
          </div>
        </div>
      </section>

      {/* PRENOTA */}
      <section className="psection" id="prenota">
        <div className="container bookwrap">
          <div className="psection__head">
            <div className="psection__eyebrow">Prenota</div>
            <h2 className="psection__title">Richiedi il tuo spazio</h2>
            <p className="psection__lead">
              Compila il modulo: ti rispondiamo entro un giorno lavorativo con disponibilità e
              preventivo. Oppure scrivici a{' '}
              <a href="mailto:pubblicita@tuttoitalia.ch" style={{ color: 'var(--red)', textDecoration: 'underline' }}>pubblicita@tuttoitalia.ch</a>.
            </p>
          </div>
          <BookingForm />
        </div>
      </section>
    </div>
  )
}
