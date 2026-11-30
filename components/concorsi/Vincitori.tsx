import type { ConcorsoPubblico } from './tipi'
import { vincitoriConNome, type LangConc } from './formato'
import { TP } from './lingua'

// I vincitori rimasti senza nome nell'archivio di Base44 (segnaposto «Partecipante», 30.11.2026) non si scrivono uno per uno:
// dopo i nomi veri una riga sola. Senza nessun nome vero resta il fatto che l'estrazione c'e' stata.
const ALTRI: Record<LangConc, (n: number) => string> = {
  it: n => (n === 1 ? 'e un altro vincitore' : `e altri ${n} vincitori`),
  de: n => (n === 1 ? 'und ein weiterer Gewinner' : `und ${n} weitere Gewinner`),
  fr: n => (n === 1 ? 'et un autre gagnant' : `et ${n} autres gagnants`),
  en: n => (n === 1 ? 'and one more winner' : `and ${n} more winners`),
}

/**
 * Vincitori di un concorso: solo nome e iniziale del cognome ("Laura F."), con il premio. Mai email,
 * telefono o cognome intero (vedi vincitoriMostrabili). Senza l'elenco, una riga di cortesia: mai promesse
 * sul "come" sono stati avvisati (non lo sappiamo da qui: alcuni concorsi sono stati conclusi a mano).
 */
export default function Vincitori({ c, estratto, lang = 'it', compatto = false }: { c: ConcorsoPubblico; estratto: boolean; lang?: LangConc; compatto?: boolean }) {
  const t = TP[lang]
  const { nomi: lista, senzaNome } = vincitoriConNome(c.vincitori_pubblici)
  const senzaLista = senzaNome > 0 ? t.estrazioneFatta : estratto ? t.estrattoSenzaLista : t.vincitoriDopo
  // Dentro il riquadro «Premi e vincitori» della pagina concorso: pillole con l'iniziale (23.10.2026)
  if (compatto) {
    return lista.length > 0 ? (
      <div className="mt-3.5">
        <ul aria-label={t.iVincitori} className="flex flex-wrap gap-2">
          {lista.map((v, i) => (
            <li key={i} className="inline-flex items-center gap-2 rounded-full bg-[#f4f2ed] dark:bg-white/5 py-1.5 pl-1.5 pr-3.5" title={v.premio || undefined}>
              <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-[#0a7343] font-sans text-[13px] font-bold text-white">{v.nome.trim().charAt(0).toUpperCase()}</span>
              <span className="font-cooper text-[18px] font-bold leading-none text-ink">{v.nome}</span>
            </li>
          ))}
          {senzaNome > 0 && <li className="inline-flex items-center py-1.5 font-sans text-[15px] leading-none text-corpo">{ALTRI[lang](senzaNome)}</li>}
        </ul>
        <p className="mt-2.5 font-sans text-[12.5px] leading-5 text-meta">{t.privacy}</p>
      </div>
    ) : (
      <p className="mt-3 font-sans text-[15px] leading-6 text-corpo">{senzaLista}</p>
    )
  }
  return (
    <section aria-labelledby="conc-vincitori" className="mt-10">
      <div className="bordered-title"><h2 id="conc-vincitori" className="bt-heading">{t.iVincitori}</h2></div>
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
          {senzaNome > 0 && <p className="mt-3 font-sans text-[15px] leading-6 text-corpo">{ALTRI[lang](senzaNome)}</p>}
          <p className="mt-3 font-sans text-[13px] leading-5 text-meta">{t.privacy}</p>
        </>
      ) : (
        <p className="font-sans text-[16px] leading-6 text-corpo">
          {senzaLista}
        </p>
      )}
    </section>
  )
}
