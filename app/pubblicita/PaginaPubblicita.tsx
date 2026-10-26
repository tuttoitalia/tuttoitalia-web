// Corpo della pagina Pubblicità, comune alle 4 lingue (rotte: app/pubblicita, app/de/werbung,
// app/fr/publicite, app/en/advertising).
import { PUBBLICITA_HREF } from '@/lib/i18n'
import BookingForm from './BookingForm'
import PropostaPopup from './PropostaPopup'
import { TESTI_PUBB, type LinguaPubb } from './testi'
import './pubblicita.css'
import BoxDiventaMP, { linkDiventaMP, testoBreveMP } from '@/components/media-partner/BoxDiventaMP'

const B = 'https://www.tuttoitalia.ch'

/** Canonical e hreflang della pagina nella lingua data (stesso schema di app/de/contatti). */
export function alternatesPubb(lang: LinguaPubb) {
  const HREF = { 'it-CH': B + PUBBLICITA_HREF.it, 'de-CH': B + PUBBLICITA_HREF.de, 'fr-CH': B + PUBBLICITA_HREF.fr, 'en': B + PUBBLICITA_HREF.en, 'x-default': B + PUBBLICITA_HREF.it }
  return { canonical: B + PUBBLICITA_HREF[lang], languages: HREF }
}

const MAIL = 'pubblicita@tuttoitalia.ch'
const TEL = '+41 (0)44 506 30 52'
const TEL_HREF = 'tel:+41445063052'

// Icone dei canali (stesso ordine di TESTI.pubblico.canali)
const ICONE_CANALI = [
  <><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M8 21h8" /></>,
  <path d="M4 4h16v16H4zM8 9h8M8 13h8M8 17h5" />,
  <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6 8.5 7 8.5-7" /></>,
  <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17" /></>,
]

export default function PaginaPubblicita({ lang, premium = false }: { lang: LinguaPubb; premium?: boolean }) {
  const t = TESTI_PUBB[lang] ?? TESTI_PUBB.it
  const p = t.pubblico
  return (
    <div className="padv">
      <div className="padv__wrap">
        {/* TESTATA */}
        {premium ? (
          // Variante premium (in prova su /de/pubblicita-premium): il modulo sta nella testata,
          // a destra dei testi, dentro una scheda con la fascia rossa dell'invito all'azione.
          <header className="phero phero--form">
            <div className="phero__testi">
              <p className="pocchiello">{t.hero.occhiello}</p>
              <h1>{t.hero.titolo} <em>{t.hero.titoloEvid}</em></h1>
              <p className="phero__lead">
                {t.hero.leadPrima}<b>{t.hero.leadForte}</b>{t.hero.leadDopo}
              </p>
              <ul className="pperche pperche--hero">
                {t.richiesta.perche.map(x => <li key={x}>{x}</li>)}
              </ul>
              <div className="phero__contatti">
                <span>{t.richiesta.scriviPrima} <a href={`mailto:${MAIL}`}><b>{MAIL}</b></a></span>
                <span>{t.richiesta.telefono} <a href={TEL_HREF}><b>{TEL}</b></a></span>
              </div>
              <a href={linkDiventaMP(lang)} className="mt-4 inline-flex items-center gap-1.5 font-sans font-semibold text-[15px] !text-[#e6b422] hover:underline">★ {testoBreveMP(lang)} <span aria-hidden>›</span></a>
            </div>
            <div className="pcta">
              <span id="prenota" aria-hidden="true" />
              <section className="pcta__scheda" id="richiesta" aria-labelledby="t-richiesta">
                <div className="pcta__testa">
                  <div>
                    <h2 id="t-richiesta">{t.ctaHero.titolo}</h2>
                    <p>{t.ctaHero.sotto}</p>
                  </div>
                  <span className="pcta__durata">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2M9 2h6" /></svg>
                    {t.ctaHero.durata}
                  </span>
                </div>
                <BookingForm lang={lang} premium />
              </section>
            </div>
          </header>
        ) : (
        // Questionario dentro la testata, a destra del titolo (simulazione B, ottobre 2026):
        // scheda chiara incassata nel nero. Le ancore #richiesta e #prenota portano qui.
        <header className="phero phero--quiz">
          <div className="phero__testi">
            <p className="pocchiello">{t.hero.occhiello}</p>
            <h1>{t.hero.titolo} <em>{t.hero.titoloEvid}</em></h1>
            <p className="phero__lead">
              {t.hero.leadPrima}<b>{t.hero.leadForte}</b>{t.hero.leadDopo}
            </p>
            <div className="phero__azioni">
              <span className="phero__mail">{t.hero.oppure} <a href={`mailto:${MAIL}`}><b>{MAIL}</b></a></span>
            </div>
            <a href={linkDiventaMP(lang)} className="mt-4 inline-flex items-center gap-1.5 font-sans font-semibold text-[15px] !text-[#e6b422] hover:underline">★ {testoBreveMP(lang)} <span aria-hidden>›</span></a>
          </div>
          <section className="pquiz" id="richiesta" aria-label={t.richiesta.titolo}>
            <span id="prenota" aria-hidden="true" />
            <BookingForm lang={lang} />
          </section>
        </header>
        )}

        {/* NUMERI */}
        <dl className="pnumeri">
          {t.numeri.map(s => (
            <div key={s.l}>
              <dt>{s.l}</dt>
              <dd>{s.pre && <small>{s.pre} </small>}{s.n}</dd>
            </div>
          ))}
        </dl>
        <p className="pfonte">{t.fonte}</p>

        {/* PUBBLICO */}
        <section className="psezione" aria-labelledby="t-pubblico">
          <p className="pocchiello">{p.occhiello}</p>
          <h2 id="t-pubblico">{p.titolo}</h2>
          <p className="pintro">{p.intro}</p>

          <div className="pmosaico">
            <article className="ptessera ptessera--forte">
              <small>{p.doveK}</small>
              <div className="pgrande">{p.doveNum}</div>
              <p>{p.doveTesto}</p>
              <div className="pbarre" role="list" aria-label={p.doveAria}>
                {p.paesi.map(x => (
                  <div key={x.l} role="listitem">
                    <span>{x.l}</span>
                    <span aria-hidden="true"><i style={{ width: `${x.v}%` }} /></span>
                    <b>{x.v}%</b>
                  </div>
                ))}
              </div>
            </article>
            <article className="ptessera">
              <small>{p.targetK}</small>
              <h3>{p.targetT}</h3>
              <div className="prubriche">
                {p.rubriche.map(r => <span key={r}>{r}</span>)}
              </div>
            </article>
            <article className="ptessera">
              <small>{p.datiK}</small>
              <h3>{p.datiT}</h3>
              <p>{p.datiTesto}</p>
            </article>
            <article className="ptessera ptessera--larga">
              <small>{p.multiK}</small>
              <h3>{p.multiT}</h3>
              <div className="pcanali">
                {p.canali.map((c, i) => (
                  <span className="pcanale" key={c}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{ICONE_CANALI[i]}</svg>
                    {c}
                  </span>
                ))}
              </div>
            </article>
          </div>
        </section>

        {/* Area riservata ai promoter: chi organizza un evento trova qui i vantaggi del Media Partner */}
        <BoxDiventaMP lang={lang} className="mt-14" />

        {/* Il percorso a passi sta nella testata in entrambe le varianti: qui restano i motivi e i contatti. */}
        {!premium && (
        <section className="prichiesta prichiesta--contatti" aria-labelledby="t-richiesta">
          <div>
            <p className="pocchiello">{t.richiesta.occhiello}</p>
            <h2 id="t-richiesta">{t.richiesta.titolo}</h2>
            <p className="pintro">{t.richiesta.intro}</p>
            <PropostaPopup lang={lang} testo={t.hero.cta} />
          </div>
          <div>
            <ul className="pperche">
              {t.richiesta.perche.map(x => <li key={x}>{x}</li>)}
            </ul>
            <div className="pcontatto">
              <span>{t.richiesta.scriviPrima} <a href={`mailto:${MAIL}`}><b>{MAIL}</b></a></span>
              <span>{t.richiesta.telefono} <a href={TEL_HREF}><b>{TEL}</b></a></span>
            </div>
          </div>
        </section>
        )}
      </div>
    </div>
  )
}
