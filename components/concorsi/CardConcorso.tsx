import Link from '@/components/Link'
import type { ConcorsoPubblico } from './tipi'
import type { FaseConcorso, EventoCollegato } from '@/lib/concorsi'
import { vincitoriConNome, etichettaPremio, etichettaOrdine, fmtDataOra, fmtDataEvento, partiLuogo, type LangConc } from './formato'
import { TP, percorsoConc } from './lingua'
import { nomeCitta, nomePaese } from '@/lib/eventi-i18n'
import ImmagineConcorso from './ImmagineConcorso'
import { BadgeFase } from './BadgeFase'
import { BadgeFaseLive, PulsanteCardLive } from './TestataLive'
import { IcPin, IcCalendario, IcOrologio, IcBiglietto } from '@/components/evento/Icone'

// L'etichetta di stato sta in BadgeFase.tsx: la usa anche TestataLive, che importiamo qui sopra (cosi' non c'e' nessun giro di import).

/** Una riga di informazione con la sua icona (decorativa: il significato sta nel testo). */
export function RigaInfo({ icona, children }: { icona: 'pin' | 'data' | 'ora' | 'evento'; children: React.ReactNode }) {
  const Icona = icona === 'pin' ? IcPin : icona === 'data' ? IcCalendario : icona === 'evento' ? IcBiglietto : IcOrologio
  return (
    <li className="flex items-start gap-2.5 font-sans text-[15px] leading-[22px] text-corpo">
      <Icona size={18} className="mt-[2px] flex-none text-meta" />
      <span className="min-w-0">{children}</span>
    </li>
  )
}

const E_LINGUA: Record<LangConc, string> = { it: 'e', de: 'und', fr: 'et', en: 'and' }

/**
 * Una parte del luogo nella lingua della pagina (30.11.2026): luogo e sala non si traducono con il resto del concorso, quindi
 * nelle pagine tedesche, francesi e inglesi restavano «Zurigo», «Ginevra», «Berna» (Zurigo 77 volte per lingua). Citta' e paesi
 * prendono il nome della lingua come negli eventi (nomeCitta, nomePaese di lib/eventi-i18n.ts), anche due citta' unite da
 * «e» («Montreux e Zurigo»); sale e indirizzi restano come sono.
 */
function parteInLingua(p: string, lang: LangConc): string {
  if (lang === 'it') return p
  const paese = nomePaese(p, lang)
  if (paese !== p) return paese
  const pezzi = p.split(/\s+e\s+/)
  if (pezzi.length > 1 && pezzi.some(x => nomeCitta(x, lang) !== x)) return pezzi.map(x => nomeCitta(x, lang)).join(` ${E_LINGUA[lang]} `)
  return nomeCitta(p, lang)
}

/** Sala e luogo senza parti ripetute (vedi partiLuogo), con citta' e paesi nella lingua della pagina. */
export function luogoInLingua(lang: LangConc, ...testi: (string | null | undefined)[]): string {
  return partiLuogo(...testi).map(p => parteInLingua(p, lang)).join(', ')
}

/** Dove e quando si svolge l'evento del concorso (testi gia' pronti, vuoti se non ci sono dati). */
export function doveQuando(c: ConcorsoPubblico, evento: EventoCollegato | null, lang: LangConc = 'it') {
  const luogo = luogoInLingua(lang, c.venue || evento?.venue, c.luogo || evento?.citta)
  const quando = fmtDataEvento(c.data_evento || evento?.data, lang, true)
  return { luogo, quando }
}

/** Card di un concorso in corso: immagine, premio, titolo, dove e quando, estrazione, pulsante. */
export function CardAttuale({ c, fase, evento, lang = 'it' }: { c: ConcorsoPubblico; fase: FaseConcorso; evento: EventoCollegato | null; lang?: LangConc }) {
  const t = TP[lang]
  const href = percorsoConc(lang, c.slug)
  const premio = etichettaPremio(c)
  const { luogo, quando } = doveQuando(c, evento, lang)
  const estrazione = fmtDataOra(c.data_estrazione, lang, true)
  const apre = fase === 'non_ancora' ? fmtDataOra(c.data_inizio, lang, true) : ''
  return (
    // In orizzontale: locandina a sinistra, estrazione, premio e pulsante visibili insieme (sul telefono in colonna)
    <article className="grid overflow-hidden rounded-2xl border border-line bg-card sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
        {/* foto a tutto riquadro, senza bande sfocate ai lati (Cirano, 23.10.2026) */}
        <ImmagineConcorso src={c.immagine_url} alternativa={evento?.immagine} larghezza={c.immagine_larghezza} riempi className="aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-[260px]" />
      </Link>
      <div className="flex min-w-0 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          {/* la pagina e' statica: badge e pulsante partono dal valore del build e si allineano allo stato vero del gestionale (chiuso, estratto, riaperto) */}
          <BadgeFaseLive slug={c.slug} fase={fase} lang={lang} />
        </div>
        {premio && <p className="mt-3 font-cooper text-[12px] font-bold uppercase tracking-[.1em] text-primary">{premio}</p>}
        <h3 className="mt-1.5 font-cooper text-[21px] font-bold leading-[26px] text-ink">
          <Link href={href} className="hover:text-primary">{c.titolo}</Link>
        </h3>
        <ul className="mt-3 space-y-1.5">
          {evento && evento.titolo.toLowerCase() !== c.titolo.toLowerCase() && (
            <RigaInfo icona="evento"><span className="font-semibold text-ink">{evento.titolo}</span></RigaInfo>
          )}
          {luogo && <RigaInfo icona="pin">{luogo}</RigaInfo>}
          {quando && <RigaInfo icona="data">{quando}</RigaInfo>}
          {apre && <RigaInfo icona="ora">{t.iscrizioniDal(apre)}</RigaInfo>}
          {estrazione && <RigaInfo icona="ora">{t.estrazioneDi(estrazione)}</RigaInfo>}
        </ul>
        <div className="mt-auto pt-5">
          {/* il nome accessibile parte dal testo visibile (WCAG 2.5.3: chi usa il comando vocale dice quello che legge) */}
          <PulsanteCardLive slug={c.slug} fase={fase} href={href} titolo={c.titolo} lang={lang} />
        </div>
      </div>
    </article>
  )
}

const MAX_VINCITORI_CARD = 6

/** Card di un concorso terminato: premi regalati e vincitori (solo nomi pubblici) con il link alla pagina. */
export function CardTerminato({ c, fase, evento, lang = 'it' }: { c: ConcorsoPubblico; fase: FaseConcorso; evento: EventoCollegato | null; lang?: LangConc }) {
  const t = TP[lang]
  const href = percorsoConc(lang, c.slug)
  const premio = etichettaPremio(c)
  const { luogo, quando } = doveQuando(c, evento, lang)
  // per nome solo i vincitori veri: i segnaposto «Partecipante» contano in «e altri N» (30.11.2026)
  const { nomi: vincitori, senzaNome } = vincitoriConNome(c.vincitori_pubblici)
  const altri = Math.max(0, vincitori.length - MAX_VINCITORI_CARD) + senzaNome
  // la data dell'estrazione si scrive solo se e' ancora futura: un concorso chiuso con la data gia' passata e senza
  // vincitori vuol dire che l'estrazione non e' ancora registrata nel gestionale, e 'in programma' sarebbe falso
  const estrazione = Date.parse(c.data_estrazione ?? '') > Date.now() ? fmtDataOra(c.data_estrazione, lang, true) : ''
  return (
    <article className="grid overflow-hidden rounded-2xl border border-line bg-card sm:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
        <ImmagineConcorso src={c.immagine_url} alternativa={evento?.immagine} larghezza={c.immagine_larghezza}
          className="aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-[200px]" />
      </Link>
      <div className="min-w-0 p-5">
        {/* «estratto» e' definitivo: niente richiesta allo stato live (l'archivio storico ne ha decine). Chiuso o scaduto puo' cambiare. */}
        {fase === 'estratto' ? <BadgeFase fase={fase} lang={lang} /> : <BadgeFaseLive slug={c.slug} fase={fase} lang={lang} />}
        {premio && <p className="mt-3 font-cooper text-[12px] font-bold uppercase tracking-[.1em] text-primary">{premio}</p>}
        <h3 className="mt-1.5 font-cooper text-[20px] font-bold leading-[25px] text-ink">
          <Link href={href} className="hover:text-primary">{c.titolo}</Link>
        </h3>
        <ul className="mt-2.5 space-y-1.5">
          {luogo && <RigaInfo icona="pin">{luogo}</RigaInfo>}
          {quando && <RigaInfo icona="data">{quando}</RigaInfo>}
        </ul>

        {c.premi.length > 0 && (
          <div className="mt-4">
            <p className="font-sans text-[12px] font-bold uppercase tracking-[.08em] text-meta">{t.premi}</p>
            <ul className="mt-1 font-sans text-[15px] leading-[22px] text-corpo">
              {c.premi.map((p, i) => (
                <li key={`${p.ordine}-${i}`}><span className="font-semibold text-ink">{etichettaOrdine(p, lang)}:</span> {p.descrizione}{p.vincitori > 1 ? ` (${t.vincitoriDi(p.vincitori)})` : ''}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4">
          <p className="font-sans text-[12px] font-bold uppercase tracking-[.08em] text-meta">{t.vincitori}</p>
          {vincitori.length > 0 ? (
            <ul className="mt-1 font-sans text-[15px] leading-[22px] text-corpo">
              {vincitori.slice(0, MAX_VINCITORI_CARD).map((v, i) => (
                <li key={i}><span className="font-semibold text-ink">{v.nome}</span>{v.premio ? `, ${v.premio}` : ''}</li>
              ))}
              {altri > 0 && <li className="text-meta">{t.altriVincitori(altri)}</li>}
            </ul>
          ) : (
            <p className="mt-1 font-sans text-[15px] leading-[22px] text-corpo">
              {fase === 'estratto' || senzaNome > 0 ? t.estrazioneFatta : estrazione ? t.estrazioneInProgramma(estrazione) : t.chiuseAttesa}
            </p>
          )}
        </div>

        <Link href={href} className="leggi mt-2 inline-block py-2" aria-label={t.vediConc(c.titolo)}>{t.vedi}</Link>
      </div>
    </article>
  )
}
