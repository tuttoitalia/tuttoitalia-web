import Link from 'next/link'
import type { DatiArtista, RigaTour } from '@/lib/artista-evento'
import { eventoPath } from '@/lib/eventi'
import { bandieraSrc } from '@/lib/bandiere'
import { dataSenzaAnno } from '@/lib/evento-vista'
import { IcPercorso, IcFreccia } from './Icone'

// Riquadro "Il tour" / "La tappa". Mostra SOLO quello che i dati dicono davvero: il nome
// del tour e il testo scritti nel gestionale, la posizione della data fra quelle ancora in
// programma, quante date svizzere ci sono, la tappa prima e quella dopo.
// Numero e totale della tappa contano le sole date future (non c'e' modo di sapere quelle
// gia' passate): il testo lo dice, senza far credere a una posizione assoluta nel tour.
function Vicina({ etichetta, riga }: { etichetta: string; riga: RigaTour }) {
  const bandiera = bandieraSrc(riga.paese)
  const testo = (
    <>
      <span className="block font-sans text-[12px] leading-4 text-meta">{etichetta}</span>
      <span className="flex items-center gap-1.5 font-sans text-[15px] font-semibold leading-5 text-ink">
        {bandiera && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={bandiera} alt="" width={16} height={12} className="w-4 h-3 flex-none rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,.12)]" />
        )}
        {riga.citta}
        <span className="font-normal text-corpo">· {dataSenzaAnno(riga.data)}</span>
      </span>
    </>
  )
  return riga.eventoSlug
    ? <Link href={eventoPath(riga.eventoSlug)} className="block rounded-lg border border-line px-3 py-2 hover:border-ink transition-colors">{testo}</Link>
    : <div className="rounded-lg border border-line px-3 py-2">{testo}</div>
}

export default function BoxTappa({ dati, haCalendario, className = '' }: {
  dati: DatiArtista
  /** C'e' la tabella delle date piu' in basso (ancora #date). */
  haCalendario: boolean
  className?: string
}) {
  const { tour, tappa } = dati
  if (!tour && !tappa) return null
  // Come "Tappa N di M" conta solo le date ancora in programma: la pillola lo dice, perche' una
  // data svizzera gia' passata non c'e' piu' nei dati e "Unica" sarebbe falso.
  const ch = tappa && tappa.inSvizzera > 0
    ? (tappa.unicaInSvizzera ? 'Unica data in Svizzera ancora in programma'
      : tappa.inSvizzera === 1 ? 'Una data in Svizzera ancora in programma'
      : `${tappa.inSvizzera} date in Svizzera ancora in programma`)
    : null

  return (
    <section aria-labelledby="ev-tappa-titolo" className={`rounded-2xl border border-line bg-card p-5 ${className}`}>
      <h2 id="ev-tappa-titolo" className="flex items-center gap-2 font-cooper font-semibold text-[15px] leading-5 text-[rgb(var(--ev-verde))]">
        <IcPercorso size={18} /> {tour ? 'Il tour' : 'La tappa'}
      </h2>

      {tour?.nome && <p className="mt-3 font-cooper font-bold text-[19px] leading-6 text-ink">{tour.nome}</p>}
      {tour?.descrizione && <p className="mt-2 font-sans text-[14px] leading-[21px] text-corpo">{tour.descrizione}</p>}

      {tappa && (
        <div className={`${tour ? 'mt-4 pt-4 border-t border-line' : 'mt-3'}`}>
          <p className="font-sans text-[16px] font-semibold text-ink">
            Tappa {tappa.numero} di {tappa.totale}
            <span className="block font-sans text-[13px] font-normal text-meta">fra le date ancora in programma</span>
          </p>
          {ch && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-2xl bg-[rgb(var(--ev-verde)/.12)] px-3 py-1 font-sans text-[13px] font-semibold leading-[18px] text-[rgb(var(--ev-verde))]">
              {ch}
            </p>
          )}
          {(tappa.precedente || tappa.successiva) && (
            <div className="mt-3 grid gap-2">
              {tappa.precedente && <Vicina etichetta="Tappa precedente" riga={tappa.precedente} />}
              {tappa.successiva && <Vicina etichetta="Tappa successiva" riga={tappa.successiva} />}
            </div>
          )}
        </div>
      )}

      {haCalendario && (
        <a href="#date" className="ev-link mt-4 inline-flex items-center gap-1.5 font-sans text-[14px] font-medium">
          Tutte le date <IcFreccia size={16} />
        </a>
      )}
    </section>
  )
}
