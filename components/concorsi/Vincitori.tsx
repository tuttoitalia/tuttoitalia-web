import type { ConcorsoPubblico } from './tipi'
import { vincitoriMostrabili } from './formato'

/**
 * Vincitori di un concorso: solo nome e iniziale del cognome ("Laura F."), con il premio. Mai email,
 * telefono o cognome intero (vedi vincitoriMostrabili). Senza l'elenco, una riga di cortesia: mai promesse
 * sul "come" sono stati avvisati (non lo sappiamo da qui: alcuni concorsi sono stati conclusi a mano).
 */
export default function Vincitori({ c, estratto }: { c: ConcorsoPubblico; estratto: boolean }) {
  const lista = vincitoriMostrabili(c.vincitori_pubblici)
  return (
    <section aria-labelledby="conc-vincitori" className="mt-10">
      <div className="bordered-title"><h2 id="conc-vincitori" className="bt-heading">I vincitori</h2></div>
      {lista.length > 0 ? (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {lista.map((v, i) => (
              <li key={i} className="rounded-xl border border-line bg-card px-4 py-3">
                <p className="font-cooper text-[18px] font-bold leading-6 text-ink">{v.nome}</p>
                {v.premio && <p className="mt-0.5 font-sans text-[14px] leading-5 text-corpo">{v.premio}</p>}
              </li>
            ))}
          </ul>
          <p className="mt-3 font-sans text-[13px] leading-5 text-meta">Per tutelare la privacy pubblichiamo solo il nome e l'iniziale del cognome.</p>
        </>
      ) : (
        <p className="font-sans text-[16px] leading-6 text-corpo">
          {estratto
            ? "L'estrazione è stata effettuata. L'elenco dei vincitori non è ancora disponibile in questa pagina."
            : "Le iscrizioni sono chiuse. I vincitori saranno pubblicati qui dopo l'estrazione."}
        </p>
      )}
    </section>
  )
}
