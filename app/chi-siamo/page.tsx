import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Chi siamo',
  description: 'tuttoItalia.ch, dal 2003 il primo giornale online in lingua italiana in Svizzera: attualità, eventi, cultura e servizi per la comunità italofona.',
  alternates: { canonical: 'https://www.tuttoitalia.ch/chi-siamo' },
}

const STATS = [
  { n: "89'000", l: 'visitatori unici al mese' },
  { n: "1'056'000", l: 'pagine viste al mese' },
  { n: "57'200", l: 'membri attivi' },
  { n: "73'800", l: 'iscritti alla newsletter' },
  { n: '14 min', l: 'durata media della visita' },
]

const CANALI: { titolo: string; voci: string[] }[] = [
  { titolo: 'Sul web', voci: ['Banner sul portale', 'Articoli redazionali con intervista del giornalista', 'Newsletter', 'Concorsi online', 'Post e storie sui social'] },
  { titolo: 'Agli eventi', voci: ['Distribuzione volantini', 'Roll-up brandizzati', 'Proiezione di slide durante i concerti'] },
  { titolo: 'Networking', voci: ['Promozione dell’evento a clienti e partner italiani', 'Coinvolgimento di partner culturali e istituzionali'] },
]

const TEAM = ['Cirano Tondi', 'Silvia Locati', 'Eleonora Ciullo', 'Giuseppe Elmo', 'Victor', 'Michela Dal Toso', 'Norberto Cioffi', 'Gloria Bressan', 'Fabio Montini', 'Tatiana Gaudimonte', 'Antonio De Luca', 'Federica Lupinu', 'Rosa De Vita', 'Giulia Greco']

export default function ChiSiamo() {
  return (
    <div className="container-tt py-10 max-w-4xl">
      <div className="bordered-title"><h1 className="bt-heading text-[26px]">Chi siamo</h1></div>

      <div className="article-body max-w-3xl">
        <p><strong>tuttoItalia.ch</strong> è il portale di riferimento per gli italiani in Svizzera: attualità, eventi, cultura, gastronomia, sport e servizi, in italiano, tedesco, francese e inglese.</p>
        <p>Siamo una media company italiana con sede a Zurigo, nata nel <strong>2003</strong> come <strong>primo giornale online in lingua italiana</strong>. Oltre alle normali rubriche del giornale, comunichiamo per conto delle aziende promuovendo prodotti e servizi agli italiani in Svizzera e agli appassionati d&apos;Italia.</p>
        <p className="!text-ink !text-[18px] !leading-7 font-cooper font-semibold border-l-[3px] border-primary pl-4 my-6">«Promuovere gli artigiani italiani all&apos;estero attraverso il giornale Tuttoitalia.»</p>
      </div>

      {/* Numeri */}
      <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {STATS.map(s => (
          <div key={s.l} className="rounded-xl border border-line bg-card p-4 text-center">
            <div className="font-cooper font-bold text-primary text-[22px] sm:text-[24px] leading-none">{s.n}</div>
            <div className="meta-text mt-1.5 normal-case tracking-normal">{s.l}</div>
          </div>
        ))}
      </div>

      <div className="article-body max-w-3xl mt-10">
        <h2>Cosa raccontiamo</h2>
        <p>Diamo spazio alla musica e alla gastronomia e mettiamo in luce i territori italiani con mete da scoprire stagione dopo stagione. Ogni anno tuttoItalia è <strong>Media Partner</strong> dei grandi eventi e concerti italiani che si tengono in Svizzera, con una presenza diretta sul posto e uno stand dedicato.</p>
      </div>

      {/* Canali */}
      <div className="mt-8">
        <h2 className="font-cooper font-bold text-ink text-[22px] mb-4">Come promuoviamo i nostri partner</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {CANALI.map(c => (
            <div key={c.titolo} className="rounded-xl border border-line bg-card p-5">
              <div className="font-cooper font-semibold text-primary text-[15px] mb-2">{c.titolo}</div>
              <ul className="space-y-1.5">
                {c.voci.map(v => <li key={v} className="font-sans text-[14px] leading-5 text-corpo flex gap-2"><span className="text-primary flex-none">›</span>{v}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Team */}
      <div className="mt-10">
        <h2 className="font-cooper font-bold text-ink text-[22px] mb-4">La redazione</h2>
        <div className="flex flex-wrap gap-2">
          {TEAM.map(nome => (
            <span key={nome} className="inline-flex items-center rounded-full border border-line bg-card px-3.5 py-1.5 font-sans text-[14px] text-ink">
              {nome}{nome === 'Cirano Tondi' && <span className="ml-1.5 text-[11px] font-cooper font-semibold text-primary uppercase tracking-wide">CEO</span>}
            </span>
          ))}
        </div>
      </div>

      {/* Sede */}
      <div className="mt-10 rounded-xl border border-line bg-card p-6">
        <div className="font-cooper font-bold text-ink text-[16px] mb-1">Tuttoitalia GmbH</div>
        <p className="font-sans text-[15px] leading-6 text-corpo">Hermetschloostrasse 77, 8048 Zurigo · Svizzera</p>
        <p className="font-sans text-[15px] leading-6 text-corpo">Telefono: <a href="tel:+41445063052" className="text-primary hover:underline">+41 (0)44 506 30 52</a></p>
        <p className="font-sans text-[15px] leading-6 mt-1"><a href="/contatti" className="text-primary font-cooper font-semibold hover:underline">Scrivici →</a> · <a href="/pubblicita" className="text-primary font-cooper font-semibold hover:underline">Fai pubblicità con noi →</a></p>
      </div>
    </div>
  )
}
