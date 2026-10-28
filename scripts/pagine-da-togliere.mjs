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
 * Le pagine dei concorsi: concorsi/<slug>.html, concorsi/<slug>.txt e la cartella concorsi/<slug>/… . Un concorso riportato in
 * bozza o archiviato non e' piu' nell'esportazione e la sua pagina, con titolo, premi e nomi dei vincitori, resterebbe online e
 * indicizzabile. I file dell'elenco (concorsi.html, concorsi/__next.*) non sono pagine di un concorso: non si toccano mai.
 */
export const PAGINE_CONCORSI = /^concorsi\/(?!__next)[^/]+(\.html|\.txt|\/)/
/** Una pagina di un concorso vero (non il segnaposto che l'export statico vuole quando non ce n'e' nessuno). */
const PAGINA_CONCORSO_VERO = /^concorsi\/(?!__next|nessun-concorso\.)[^/]+\.html$/

/**
 * Le schede evento in tutte le lingue: eventi/<slug>.html, .txt e la cartella eventi/<slug>/… . Una data spostata o tolta dal
 * calendario cambia slug o sparisce dalla build, ma il file restava online con i dati di allora: il 29.10.2026 erano 193 schede
 * servite in 200 senza endDate (Search Console «Campo mancante endDate»). La soglia del 25% qui sotto protegge da una build
 * uscita senza eventi. I file del calendario (eventi.html, eventi/__next.*) non si toccano.
 */
export const PAGINE_EVENTI = /^(de\/|fr\/|en\/)?eventi\/(?!__next)[^/]+(\.html|\.txt|\/)/

const daTogliere = p => ARCHIVIO_RUBRICHE.test(p) || PAGINE_CONCORSI.test(p) || PAGINE_EVENTI.test(p)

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
  const giaProvate = new Set(pendenti.filter(daTogliere))
  const sulServer = [...new Set([...Object.keys(online).filter(daTogliere), ...giaProvate])]
  const sparite = sulServer.filter(p => !Object.hasOwn(nuovo, p))
  const riprova = sparite.filter(p => !giaProvate.has(p))
  // Rete di sicurezza, come in eventi-solo-cambiati.mjs: una build con mezzo archivio mancante non
  // deve svuotarlo online. Al giro dopo, a build sana, le pagine tornano a essere caricate.
  const limite = Math.max(100, Math.round(sulServer.length * 0.25))
  if (sparite.length > limite) return { elenco: [], sospese: sparite.length, limite, riprova }
  // I concorsi sono pochi, quindi la soglia sopra non li protegge: una build SENZA nemmeno una pagina di concorso vero vuol dire
  // quasi sempre che l'esportazione dal gestionale e' fallita o e' uscita vuota (export-concorsi.mjs non fa mai fallire la build).
  // In quel caso le loro pagine restano online: al giro dopo, a esportazione sana, tornano nella build oppure si tolgono davvero.
  if (!Object.keys(nuovo).some(p => PAGINA_CONCORSO_VERO.test(p))) {
    const protette = sparite.filter(p => PAGINE_CONCORSI.test(p))
    if (protette.length) return { elenco: sparite.filter(p => !PAGINE_CONCORSI.test(p)), sospese: protette.length, limite, riprova }
  }
  return { elenco: sparite, sospese: 0, limite, riprova }
}
