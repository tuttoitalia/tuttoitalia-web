import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Pubblicità',
  description:
    'Fai pubblicità su tuttoItalia.ch: banner, articoli redazionali in 4 lingue, newsletter profilate, social e concorsi. 89\'000 visitatori al mese in Svizzera.',
}

const STATS = [
  { n: "89'000", l: 'visitatori unici al mese' },
  { n: "1'056'000", l: 'pagine viste al mese' },
  { n: "73'800", l: 'contatti newsletter profilati' },
  { n: "57'200", l: 'membri attivi della community' },
]

const AUDIENCE = [
  { n: '95%', l: 'del pubblico vive in Svizzera' },
  { n: '68%', l: 'ha tra i 18 e i 44 anni' },
  { n: '14 min', l: 'di permanenza media per visita' },
]

const FORMATI = [
  {
    t: 'Banner',
    d: 'Background, big, right e left su tutte le pagine del portale. JPEG, PNG, GIF e video.',
  },
  {
    t: 'Articolo redazionale',
    d: 'Contenuto sponsorizzato scritto dalla redazione, fino a 4 lingue (italiano, tedesco, francese, inglese), rilanciato su newsletter e social.',
  },
  {
    t: 'Newsletter dedicata',
    d: 'Invio al pubblico giusto, selezionato per età, zona e interessi: musica, sport, gastronomia, turismo e altro.',
  },
  {
    t: 'Social media',
    d: 'Post e story su Facebook, Instagram, YouTube, TikTok, LinkedIn e Pinterest.',
  },
  {
    t: 'Concorsi e biglietti',
    d: 'Verlosung di biglietti, meet & greet con gli artisti e concorsi con raccolta dati profilati.',
  },
  {
    t: 'Eventi e attivazioni',
    d: 'Presenza con stand, flyering, sampling e promozioni ai grandi eventi italiani in Svizzera.',
  },
]

const STEPS = [
  { t: 'Ci scrivi', d: 'Raccontaci prodotto, obiettivo e budget indicativo.' },
  { t: 'Ricevi la proposta', d: 'Entro 1 o 2 giorni lavorativi ti inviamo una proposta su misura con i media data completi.' },
  { t: 'La campagna va online', d: 'Seguiamo tutto noi: creatività, pubblicazione e report sui risultati.' },
]

export default function Pubblicita() {
  return (
    // .container-tt fissa max-width:1320px e batte le utility max-w-*: serve lo stile inline
    <div className="container-tt py-10" style={{ maxWidth: 1080 }}>
      <div className="bordered-title">
        <h1 className="bt-heading text-[26px]">Pubblicità su tuttoItalia.ch</h1>
      </div>
      <p className="font-sans text-[18px] leading-[28px] text-corpo max-w-3xl">
        Dal 2003 tuttoItalia raggiunge gli italiani che vivono in Svizzera e gli svizzeri che amano
        l&apos;Italia: un pubblico premium, fedele e difficile da intercettare con i media
        tradizionali. Portale news, newsletter profilate, social e presenza diretta ai grandi
        eventi italiani, in un&apos;unica piattaforma.
      </p>

      {/* Numeri chiave */}
      <div className="mt-8 bg-night text-white grid grid-cols-2 lg:grid-cols-4">
        {STATS.map(s => (
          <div key={s.l} className="p-6 sm:p-8 border border-white/10 text-center">
            <div className="font-cooper font-bold text-[28px] sm:text-[32px] leading-none text-white">{s.n}</div>
            <div className="font-sans text-[13px] text-white/70 mt-2">{s.l}</div>
          </div>
        ))}
      </div>
      <p className="font-sans text-[12px] text-adlabel mt-2">Fonte: media data Tuttoitalia, novembre 2025.</p>

      {/* Pubblico */}
      <div className="bordered-title mt-12">
        <h2 className="bt-heading">Il pubblico</h2>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {AUDIENCE.map(a => (
          <div key={a.l} className="border border-line p-5">
            <div className="font-cooper font-bold text-[24px] text-primary leading-none">{a.n}</div>
            <p className="font-sans text-[14px] text-corpo mt-2">{a.l}</p>
          </div>
        ))}
      </div>

      {/* Formati */}
      <div className="bordered-title mt-12">
        <h2 className="bt-heading">Cosa puoi fare con noi</h2>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FORMATI.map(x => (
          <div key={x.t} className="border border-line p-5">
            <div className="font-cooper font-bold text-[17px] text-ink">{x.t}</div>
            <p className="font-sans text-[14px] leading-[21px] text-adlabel mt-2">{x.d}</p>
          </div>
        ))}
      </div>

      {/* Referenze */}
      <div className="bordered-title mt-12">
        <h2 className="bt-heading">Hanno lavorato con noi</h2>
      </div>
      <p className="font-sans text-[16px] leading-[26px] text-corpo max-w-3xl">
        Lavazza, Alfa Romeo, Jeep, Birra Moretti, Helvetic Airways e molti altri brand hanno scelto
        tuttoItalia per parlare al pubblico italiano in Svizzera. Siamo media partner dei grandi
        concerti italiani, da Eros Ramazzotti a Laura Pausini, da Jovanotti a Zucchero, con
        interviste, biglietti in palio e presenza diretta nelle arene di tutta la Svizzera.
      </p>

      {/* Come funziona */}
      <div className="bordered-title mt-12">
        <h2 className="bt-heading">Come funziona</h2>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {STEPS.map((s, i) => (
          <div key={s.t} className="border border-line p-5">
            <div className="font-cooper font-bold text-[13px] text-primary">{i + 1}</div>
            <div className="font-cooper font-bold text-[17px] text-ink mt-1">{s.t}</div>
            <p className="font-sans text-[14px] leading-[21px] text-adlabel mt-2">{s.d}</p>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-12 bg-night text-white p-6 sm:p-10 text-center">
        <h2 className="font-cooper font-bold text-[24px]">Richiedi i media data e un preventivo</h2>
        <p className="font-sans text-[15px] text-white/80 mt-2 max-w-xl mx-auto">
          Scrivici due righe su cosa vuoi promuovere: ti rispondiamo con i media data completi e una
          proposta su misura, senza impegno.
        </p>
        <a href="mailto:cirano@tuttoitalia.ch?subject=Richiesta%20media%20data%20e%20preventivo" className="btn-red mt-6">
          Scrivici
        </a>
        <p className="font-sans text-[14px] text-white/60 mt-4">
          Oppure chiamaci: <a href="tel:+41445063052" className="underline hover:text-white">+41 (0)44 506 30 52</a>
        </p>
      </div>
    </div>
  )
}
