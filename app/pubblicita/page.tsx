import type { Metadata } from 'next'
import BookingForm from './BookingForm'

export const metadata: Metadata = {
  title: 'Pubblicità',
  description:
    'Fai pubblicità su tuttoItalia.ch: banner, articoli redazionali in 4 lingue, newsletter profilate, social e media partnership. Raggiungi gli italiani in Svizzera.',
}

const STATS = [
  { n: "89'000", l: 'visitatori unici al mese' },
  { n: "1'056'000", l: 'pagine viste al mese' },
  { n: "73'800", l: 'contatti newsletter profilati' },
  { n: 'dal 2003', l: 'il media italiano in Svizzera' },
]

const WHY = [
  {
    k: 'Targeting',
    t: 'Per rubrica e per interesse',
    d: 'Attualità, Cinema, Eventi, Gastronomia, Imprese, Motori, Musica, Sport, Turismo, Wellness. Newsletter selezionate per età, zona e interessi.',
  },
  {
    k: 'First-party data',
    t: 'Community registrata',
    d: "57'200 membri attivi con profili e consensi reali: il 95% vive in Svizzera, il 68% ha tra i 18 e i 44 anni.",
  },
  {
    k: 'Multicanale',
    t: 'Sito, newsletter, social, eventi',
    d: 'Banner, articoli redazionali, invii dedicati, post e story, concorsi e presenza diretta ai grandi eventi italiani in Svizzera.',
  },
]

const FORMATI = [
  { f: 'Banner Background', p: 'Sfondo dell’intero portale, tutte le pagine', m: 'JPEG, PNG' },
  { f: 'Banner Big', p: 'Sopra i contenuti, tutte le pagine', m: 'JPEG, PNG, GIF, video' },
  { f: 'Banner Right / Left', p: 'Colonne laterali, tutte le pagine', m: 'JPEG, PNG, GIF' },
  { f: 'Articolo redazionale', p: 'Portale, fino a 4 lingue, rilancio su newsletter e social', m: 'Testo + foto / video' },
  { f: 'Newsletter dedicata', p: 'Invio al pubblico selezionato per età, zona e interessi', m: 'Contenuto su misura' },
  { f: 'Social media', p: 'Facebook, Instagram, YouTube, TikTok, LinkedIn, Pinterest', m: 'Post e story' },
  { f: 'Media partnership', p: 'Sito + newsletter + presenza all’evento', m: 'Su misura' },
]

export default function Pubblicita() {
  return (
    <div>
      {/* HERO */}
      <section className="bg-night text-white">
        {/* .container-tt fissa max-width:1320px e batte le utility max-w-*: serve lo stile inline */}
        <div className="container-tt py-14 sm:py-20 text-center" style={{ maxWidth: 900 }}>
          <div className="font-cooper font-bold text-[12px] uppercase tracking-[.2em] text-white/60">Advertising &amp; Partnership</div>
          <h1 className="font-cooper font-bold text-[34px] sm:text-[46px] leading-[1.1] mt-4">
            Parla agli italiani <span className="text-primary">in Svizzera</span>.
          </h1>
          <p className="font-sans text-[17px] leading-[27px] text-white/80 max-w-2xl mx-auto mt-5">
            Dal 2003 tuttoItalia raggiunge la community italofona in Svizzera: un pubblico premium,
            fedele e difficile da intercettare con i media tradizionali. Portale news, newsletter
            profilate, social e presenza diretta ai grandi eventi italiani.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#prenota" className="btn-red">Richiedi un preventivo</a>
            <a href="#formati" className="inline-block border-2 border-white/40 text-white font-cooper font-semibold text-[14px] leading-[24px] px-[30px] pt-[15px] pb-[13px] hover:border-white">
              Formati &amp; prezzi
            </a>
          </div>
        </div>
      </section>

      <div className="container-tt" style={{ maxWidth: 1080 }}>
        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 mt-10">
          {STATS.map(s => (
            <div key={s.l} className="p-6 sm:p-8 border border-line text-center">
              <div className="font-cooper font-bold text-[26px] sm:text-[30px] leading-none text-ink">{s.n}</div>
              <div className="font-sans text-[13px] text-adlabel mt-2">{s.l}</div>
            </div>
          ))}
        </div>
        <p className="font-sans text-[12px] text-adlabel mt-2">Fonte: media data Tuttoitalia, novembre 2025.</p>

        {/* WHY */}
        <div className="bordered-title mt-12">
          <h2 className="bt-heading">Un pubblico che altrove non trovi</h2>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {WHY.map(x => (
            <div key={x.k} className="border border-line p-5">
              <div className="font-cooper font-bold text-[12px] uppercase tracking-wide text-primary">{x.k}</div>
              <div className="font-cooper font-bold text-[17px] text-ink mt-1">{x.t}</div>
              <p className="font-sans text-[14px] leading-[21px] text-adlabel mt-2">{x.d}</p>
            </div>
          ))}
        </div>

        {/* FORMATI & PREZZI */}
        <div className="bordered-title mt-12" id="formati">
          <h2 className="bt-heading">Formati &amp; prezzi</h2>
        </div>
        <p className="font-sans text-[15px] text-adlabel -mt-3 mb-5">
          Prezzi su richiesta, IVA esclusa. Pacchetti e sconti per pianificazioni su più canali.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse font-sans text-[15px] text-corpo">
            <thead>
              <tr className="text-left">
                <th className="font-cooper font-bold text-[13px] uppercase tracking-wide text-ink border-b-2 border-ink py-3 pr-4">Formato</th>
                <th className="font-cooper font-bold text-[13px] uppercase tracking-wide text-ink border-b-2 border-ink py-3 pr-4">Posizione</th>
                <th className="font-cooper font-bold text-[13px] uppercase tracking-wide text-ink border-b-2 border-ink py-3 pr-4">Materiali</th>
                <th className="font-cooper font-bold text-[13px] uppercase tracking-wide text-ink border-b-2 border-ink py-3">Prezzo</th>
              </tr>
            </thead>
            <tbody>
              {FORMATI.map(r => (
                <tr key={r.f}>
                  <td className="border-b border-line py-3 pr-4 font-bold text-ink whitespace-nowrap">{r.f}</td>
                  <td className="border-b border-line py-3 pr-4">{r.p}</td>
                  <td className="border-b border-line py-3 pr-4">{r.m}</td>
                  <td className="border-b border-line py-3 font-cooper font-bold text-primary whitespace-nowrap">su richiesta</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ESCLUSIVE */}
      <section className="bg-night text-white mt-12">
        <div className="container-tt py-12 text-center" style={{ maxWidth: 1080 }}>
          <div className="font-cooper font-bold text-[12px] uppercase tracking-[.2em] text-white/60">Esclusive</div>
          <h2 className="font-cooper font-bold text-[26px] mt-3">Vuoi di più di un banner?</h2>
          <div className="grid sm:grid-cols-2 gap-4 mt-8 text-left max-w-3xl mx-auto">
            <div className="border border-white/20 p-6">
              <div className="font-cooper font-bold text-[18px]">Media partnership</div>
              <div className="font-cooper font-bold text-[15px] text-primary mt-1">su misura</div>
              <ul className="font-sans text-[14px] leading-[24px] text-white/80 mt-3 list-disc list-inside">
                <li>Campagna su sito, newsletter e social</li>
                <li>Concorsi con biglietti in palio e raccolta dati</li>
                <li>Presenza diretta all&apos;evento con stand e promo</li>
              </ul>
            </div>
            <div className="border border-white/20 p-6">
              <div className="font-cooper font-bold text-[18px]">Esclusiva di rubrica</div>
              <div className="font-cooper font-bold text-[15px] text-primary mt-1">su misura</div>
              <ul className="font-sans text-[14px] leading-[24px] text-white/80 mt-3 list-disc list-inside">
                <li>Sponsor unico di una rubrica (es. Motori, Eventi)</li>
                <li>Spazi in esclusiva + articoli redazionali</li>
                <li>Visibilità continua per tutto il periodo</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <div className="container-tt" style={{ maxWidth: 1080 }}>
        {/* REFERENZE */}
        <div className="bordered-title mt-12">
          <h2 className="bt-heading">Hanno lavorato con noi</h2>
        </div>
        <p className="font-sans text-[16px] leading-[26px] text-corpo max-w-3xl">
          Lavazza, Alfa Romeo, Jeep, Birra Moretti, Helvetic Airways e molti altri brand hanno scelto
          tuttoItalia per parlare al pubblico italiano in Svizzera. Siamo media partner dei grandi
          concerti italiani, da Eros Ramazzotti a Laura Pausini, da Jovanotti a Zucchero, con
          interviste, biglietti in palio e presenza diretta nelle arene di tutta la Svizzera.
        </p>

        {/* PRENOTA */}
        <div className="bordered-title mt-12" id="prenota">
          <h2 className="bt-heading">Richiedi il tuo spazio</h2>
        </div>
        <p className="font-sans text-[15px] text-adlabel -mt-3 mb-6 max-w-2xl">
          Compila il modulo: ti rispondiamo entro un giorno lavorativo con i media data completi,
          disponibilità e preventivo. Oppure scrivici a{' '}
          <a href="mailto:cirano@tuttoitalia.ch" className="text-primary underline">cirano@tuttoitalia.ch</a>{' '}
          o chiamaci al <a href="tel:+41445063052" className="text-primary underline">+41 (0)44 506 30 52</a>.
        </p>
        <div className="border border-line p-6 sm:p-8 mb-12 max-w-3xl">
          <BookingForm />
        </div>
      </div>
    </div>
  )
}
