/**
 * Pagine dell'archivio delle rubriche (rubrica/<slug>/pagina/<n>.html e i file .txt che Next
 * esporta con loro) che sono online ma non fanno piu' parte della build: una rubrica che scende
 * sotto una soglia (per esempio una notizia tolta quando l'ultima pagina ne aveva una sola) perde
 * l'ultima pagina. unzip.php aggiunge e sovrascrive soltanto: la pagina resterebbe online con
 * l'elenco vecchio. Le toglie scripts/ftps_elimina.py dopo l'estrazione, da un elenco scritto
 * da solo-cambiati.mjs (da-eliminare.txt).
 *
 * Il manifest nuovo va online a fine estrazione, PRIMA della cancellazione: se ftps_elimina.py perde
 * la connessione a meta' (o la cancellazione viene sospesa, vedi sotto) il manifest non elencherebbe
 * piu' le pagine rimaste e nessuno le riproverebbe. Per questo ogni pagina da togliere viene
 * annotata nel manifest (daTogliere) e al deploy dopo e' riprovata una seconda volta, poi dimenticata.
 *
 * Solo queste: per il resto del sito vale la regola di sempre, niente si cancella dal server.
 * Funzione pura, senza accesso ai file, per poterla provare senza lanciare un deploy.
 */

/** Percorsi (relativi alla radice del sito) dei file d'archivio: rubrica/<slug>/pagina/… o rubrica/<slug>/pagina.… */
export const ARCHIVIO_RUBRICHE = /^rubrica\/[^/]+\/pagina(\/|\.)/

/**
 * @param {Record<string,string>} nuovo   manifest COMPLETO della build appena fatta (percorso -> impronta)
 * @param {Record<string,string>} online  manifest del sito online (stessa forma)
 * @param {string[]} [pendenti]  daTogliere del manifest online: le pagine date da togliere al deploy
 *   prima, che il manifest online gia' non elenca piu' ma potrebbero essere rimaste sul server
 * @returns {{ elenco: string[], sospese: number, limite: number, riprova: string[] }}
 *   elenco: i file da togliere dal server. sospese: se non zero, quanti file sarebbero da togliere
 *   ma sono troppi per fidarsi (build venuta male): in quel caso elenco e' vuoto e non si cancella niente.
 *   riprova: da scrivere come daTogliere nel manifest nuovo, cioe' le pagine sparite per la prima volta
 *   (quelle che erano gia' pendenti hanno avuto la loro seconda possibilita': non si riprovano ancora).
 */
export function pagineDaTogliere(nuovo, online, pendenti = []) {
  const giaProvate = new Set(pendenti.filter(p => ARCHIVIO_RUBRICHE.test(p)))
  const sulServer = [...new Set([...Object.keys(online).filter(p => ARCHIVIO_RUBRICHE.test(p)), ...giaProvate])]
  const sparite = sulServer.filter(p => !Object.hasOwn(nuovo, p))
  const riprova = sparite.filter(p => !giaProvate.has(p))
  // Rete di sicurezza, come in eventi-solo-cambiati.mjs: una build con mezzo archivio mancante non
  // deve svuotarlo online. Al giro dopo, a build sana, le pagine tornano a essere caricate.
  const limite = Math.max(100, Math.round(sulServer.length * 0.25))
  if (sparite.length > limite) return { elenco: [], sospese: sparite.length, limite, riprova }
  return { elenco: sparite, sospese: 0, limite, riprova }
}
