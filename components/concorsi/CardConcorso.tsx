import Link from 'next/link'
import type { ConcorsoPubblico } from './tipi'
import type { FaseConcorso, EventoCollegato } from '@/lib/concorsi'
import { vincitoriMostrabili, etichettaPremio, etichettaOrdine, fmtDataOra, fmtDataEvento } from './formato'
import ImmagineConcorso from './ImmagineConcorso'
import { IcPin, IcCalendario, IcOrologio, IcBiglietto } from '@/components/evento/Icone'

const BADGE = 'inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold uppercase tracking-wide'

/** Etichetta di stato del concorso (a colori sobri, testo sempre leggibile in chiaro e in scuro). */
export function BadgeFase({ fase }: { fase: FaseConcorso }) {
  if (fase === 'aperto') return <span className={`${BADGE} bg-[#0a7d33] text-white`}>Iscrizioni aperte</span>
  if (fase === 'non_ancora') return <span className={`${BADGE} bg-[#8a5a00] text-white`}>In arrivo</span>
  if (fase === 'estratto') return <span className={`${BADGE} bg-ink text-page`}>Concorso concluso</span>
  return <span className={`${BADGE} bg-ink text-page`}>Iscrizioni chiuse</span>
}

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

/** Dove e quando si svolge l'evento del concorso (testi gia' pronti, vuoti se non ci sono dati). */
export function doveQuando(c: ConcorsoPubblico, evento: EventoCollegato | null) {
  const luogo = [c.venue || evento?.venue, c.luogo || evento?.citta].filter(Boolean).join(', ')
  const quando = fmtDataEvento(c.data_evento || evento?.data, 'it', true)
  return { luogo, quando }
}

/** Card di un concorso in corso: immagine, premio, titolo, dove e quando, estrazione, pulsante. */
export function CardAttuale({ c, fase, evento }: { c: ConcorsoPubblico; fase: FaseConcorso; evento: EventoCollegato | null }) {
  const href = `/concorsi/${c.slug}`
  const premio = etichettaPremio(c)
  const { luogo, quando } = doveQuando(c, evento)
  const estrazione = fmtDataOra(c.data_estrazione, 'it', true)
  const apre = fase === 'non_ancora' ? fmtDataOra(c.data_inizio, 'it', true) : ''
  const testoPulsante = fase === 'aperto' ? 'Partecipa' : 'Scopri il concorso'
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-card">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
        <ImmagineConcorso src={c.immagine_url} alternativa={evento?.immagine} className="aspect-[16/10]" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <BadgeFase fase={fase} />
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
          {apre && <RigaInfo icona="ora">Iscrizioni dal {apre}</RigaInfo>}
          {estrazione && <RigaInfo icona="ora">Estrazione: {estrazione}</RigaInfo>}
        </ul>
        <div className="mt-auto pt-5">
          {/* il nome accessibile parte dal testo visibile (WCAG 2.5.3: chi usa il comando vocale dice quello che legge) */}
          <Link href={href} className="conc-btn" aria-label={`${testoPulsante}: ${c.titolo}`}>
            {testoPulsante}
          </Link>
        </div>
      </div>
    </article>
  )
}

const MAX_VINCITORI_CARD = 6

/** Card di un concorso terminato: premi regalati e vincitori (solo nomi pubblici) con il link alla pagina. */
export function CardTerminato({ c, fase, evento }: { c: ConcorsoPubblico; fase: FaseConcorso; evento: EventoCollegato | null }) {
  const href = `/concorsi/${c.slug}`
  const premio = etichettaPremio(c)
  const { luogo, quando } = doveQuando(c, evento)
  const vincitori = vincitoriMostrabili(c.vincitori_pubblici)
  // la data dell'estrazione si scrive solo se e' ancora futura: un concorso chiuso con la data gia' passata e senza
  // vincitori vuol dire che l'estrazione non e' ancora registrata nel gestionale, e 'in programma' sarebbe falso
  const estrazione = Date.parse(c.data_estrazione ?? '') > Date.now() ? fmtDataOra(c.data_estrazione, 'it', true) : ''
  return (
    <article className="grid overflow-hidden rounded-2xl border border-line bg-card sm:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
        <ImmagineConcorso src={c.immagine_url} alternativa={evento?.immagine} larghezza={c.immagine_larghezza}
          className="aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-[200px]" />
      </Link>
      <div className="min-w-0 p-5">
        <BadgeFase fase={fase} />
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
            <p className="font-sans text-[12px] font-bold uppercase tracking-[.08em] text-meta">Premi</p>
            <ul className="mt-1 font-sans text-[15px] leading-[22px] text-corpo">
              {c.premi.map((p, i) => (
                <li key={`${p.ordine}-${i}`}><span className="font-semibold text-ink">{etichettaOrdine(p)}:</span> {p.descrizione}{p.vincitori > 1 ? ` (${p.vincitori} vincitori)` : ''}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4">
          <p className="font-sans text-[12px] font-bold uppercase tracking-[.08em] text-meta">Vincitori</p>
          {vincitori.length > 0 ? (
            <ul className="mt-1 font-sans text-[15px] leading-[22px] text-corpo">
              {vincitori.slice(0, MAX_VINCITORI_CARD).map((v, i) => (
                <li key={i}><span className="font-semibold text-ink">{v.nome}</span>{v.premio ? `, ${v.premio}` : ''}</li>
              ))}
              {vincitori.length > MAX_VINCITORI_CARD && <li className="text-meta">e altri {vincitori.length - MAX_VINCITORI_CARD}</li>}
            </ul>
          ) : (
            <p className="mt-1 font-sans text-[15px] leading-[22px] text-corpo">
              {fase === 'estratto'
                ? 'Estrazione effettuata.'
                : estrazione ? `L'estrazione è in programma ${estrazione}.` : "Iscrizioni chiuse: i vincitori saranno pubblicati qui appena disponibili."}
            </p>
          )}
        </div>

        <Link href={href} className="leggi mt-2 inline-block py-2" aria-label={`Vedi il concorso: ${c.titolo}`}>Vedi il concorso</Link>
      </div>
    </article>
  )
}
