import Link from 'next/link'
import type { Evento } from '@/lib/eventi'
import { bandieraSrc } from '@/lib/bandiere'
import { dataConGiorno } from '@/lib/evento-vista'
import { IcCalendario, IcPin, IcOrologio, IcTag, IcFreccia } from './Icone'

// Informazioni pratiche con le icone nei cerchi, come sulla scheda di Base44:
// Data (con il giorno della settimana), Luogo (citta, paese e bandiera, poi la sala),
// Orario, Categoria. Ogni riga compare solo se il dato c'e'.
// Dentro il <dl> il gruppo e' un <div> con solo dt e dd come figli diretti (HTML valido): il
// cerchio con l'icona sta dentro il dt, posizionato nel margine sinistro del gruppo.
function Riga({ icona, tinta = '', etichetta, children }: {
  icona: React.ReactNode; tinta?: string; etichetta: string; children: React.ReactNode
}) {
  return (
    <div className="relative min-w-0 pl-[60px]">
      <dt className="font-sans text-[13px] leading-5 text-meta pt-px">
        <span className={`ev-cerchio absolute left-0 top-0 ${tinta}`} aria-hidden>{icona}</span>
        {etichetta}
      </dt>
      <dd className="font-sans text-[17px] font-semibold leading-6 text-ink [overflow-wrap:anywhere]">{children}</dd>
    </div>
  )
}

export default function InfoEvento({ e, mappa, cittaHref, categoriaHref }: {
  e: Evento
  mappa: string | null
  cittaHref: string | null
  categoriaHref: string | null
}) {
  const bandiera = bandieraSrc(e.country)
  const luogoGrande = [e.city, e.country].filter(Boolean).join(', ')
  return (
    <div>
      <dl className="space-y-5">
        {e.date && (
          <Riga icona={<IcCalendario />} etichetta="Data">{dataConGiorno(e.date)}</Riga>
        )}
        {(luogoGrande || e.venue) && (
          <Riga icona={<IcPin />} etichetta="Luogo">
            {luogoGrande && (
              <span className="flex items-center gap-2">
                {bandiera && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={bandiera} alt="" width={20} height={15} className="w-5 h-[15px] flex-none rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,.12)]" />
                )}
                {luogoGrande}
              </span>
            )}
            {(e.venue || e.address) && (
              // Locale e indirizzo su due righe: l'indirizzo va a capo sotto il nome del locale.
              <span className="block font-sans text-[15px] font-normal text-corpo mt-0.5">
                {e.venue && <span className="block">{e.venue}</span>}
                {e.address && <span className="block">{e.address}</span>}
              </span>
            )}
            {mappa && (
              <a href={mappa} target="_blank" rel="noopener noreferrer"
                className="ev-link mt-1 inline-flex items-center gap-1 font-sans text-[14px] font-medium">
                <IcPin size={14} /> Apri la mappa
              </a>
            )}
          </Riga>
        )}
        {(e.time || e.doors) && (
          <Riga icona={<IcOrologio />} etichetta="Orario">
            {e.doors && <span className="block">Apertura porte: {e.doors}</span>}
            {e.time && <span className="block">Inizio evento: {e.time}</span>}
          </Riga>
        )}
        {e.category && (
          <Riga icona={<IcTag />} tinta="ev-cerchio-blu" etichetta="Categoria">
            {categoriaHref
              ? <Link href={categoriaHref} className="ev-link">{e.category}</Link>
              : e.category}
          </Riga>
        )}
      </dl>
      {cittaHref && e.city && (
        <Link href={cittaHref} className="ev-link mt-6 inline-flex items-center gap-1.5 font-sans text-[14px] font-medium">
          Tutti gli eventi italiani a {e.city} <IcFreccia size={16} />
        </Link>
      )}
    </div>
  )
}
