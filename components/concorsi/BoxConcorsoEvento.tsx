import type { ConcorsoPubblico } from './tipi'
import { etichettaPremio, fmtDataOra } from './formato'
import { IcBiglietto, IcEsterno, IcOrologio } from '@/components/evento/Icone'
import SoloSeInCorso from './StatoLive'
import type { Lang } from '@/lib/i18n'
import { TE } from '@/lib/eventi-i18n'
import { SITO, percorsoConc } from './lingua'

/**
 * Riquadro "Vinci i biglietti" della scheda evento, quando c'e' un concorso ATTIVO collegato a
 * quell'evento. La scheda vive su eventi.tuttoitalia.ch e il concorso su www: il collegamento e' un
 * indirizzo assoluto (un'ancora vera, non un <Link>), cosi' funziona dal sottodominio. Non fa altro:
 * la partecipazione avviene sulla pagina del concorso.
 *
 * La scheda si ricostruisce solo di notte (deploy-eventi.yml, 03:00 UTC) o a mano con «Pubblica sul sito» della pagina Eventi
 * del gestionale: NON con «Pubblica sul sito» dei concorsi, che ricostruisce solo www.tuttoitalia.ch. SoloSeInCorso toglie il
 * riquadro se nel frattempo il concorso e' stato chiuso o estratto (stato dato dal gestionale) o se la chiusura e' passata
 * (orologio di chi legge, se il gestionale non risponde). Un concorso pubblicato dopo l'ultimo build compare invece alla
 * ricostruzione successiva degli eventi (lo dice anche il pannello dei concorsi, docs/concorsi.md).
 */
export default function BoxConcorsoEvento({ concorso, className = '', lang = 'it' }: { concorso: ConcorsoPubblico; className?: string; lang?: Lang }) {
  const t = TE[lang]
  const premio = etichettaPremio(concorso)
  const estrazione = fmtDataOra(concorso.data_estrazione, lang, true)
  // Concerto e Cinema regalano biglietti (il vecchio valore "biglietti" arriva dai concorsi scritti prima dei tipi di Base44)
  const intestazione = ['Concerto', 'Cinema', 'biglietti'].includes(concorso.tipo) ? t.vinciBiglietti : concorso.tipo === 'CD' ? t.vinciCd : t.concorso
  // pagina statica: "non ancora aperto" vale all'ora del build; l'API del gestionale dice com'e' davvero quando si apre la pagina
  const apertura = Date.parse(concorso.data_inizio ?? '') > Date.now() ? fmtDataOra(concorso.data_inizio, lang, true) : ''
  return (
    <SoloSeInCorso slug={concorso.slug} chiusura={concorso.data_fine || concorso.data_estrazione}>
      <section aria-labelledby="ev-concorso-titolo" className={`rounded-2xl border border-line bg-card p-5 ${className}`}>
        <h2 id="ev-concorso-titolo" className="flex items-center gap-2 font-cooper text-[15px] font-semibold leading-5 text-[rgb(var(--ev-verde))]">
          <IcBiglietto size={18} /> {intestazione}
        </h2>
        <p className="mt-3 font-cooper text-[19px] font-bold leading-6 text-ink">{concorso.titolo}</p>
        {premio && <p className="mt-1.5 font-sans text-[14px] font-semibold uppercase leading-5 tracking-wide text-corpo">{premio}</p>}
        {apertura && (
          <p className="mt-2 flex items-start gap-2 font-sans text-[14px] leading-5 text-corpo">
            <IcOrologio size={16} className="mt-[2px] flex-none text-meta" />
            <span>{t.iscrizioniDal(apertura)}</span>
          </p>
        )}
        {estrazione && (
          <p className="mt-2 flex items-start gap-2 font-sans text-[14px] leading-5 text-corpo">
            <IcOrologio size={16} className="mt-[2px] flex-none text-meta" />
            <span>{t.estrazione(estrazione)}</span>
          </p>
        )}
        <a href={`${SITO}${percorsoConc(lang, concorso.slug)}`} className="ev-btn mt-4">
          {apertura ? t.scopriConcorso : t.partecipa} <IcEsterno size={15} />
        </a>
      </section>
    </SoloSeInCorso>
  )
}
