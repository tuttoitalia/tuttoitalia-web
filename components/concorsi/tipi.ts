// Tipi del meccanismo dei concorsi lato sito. CONTRATTO col gestionale (repo tuttoitalia-platform,
// src/lib/concorsi/tipi.ts): sono una copia fedele dei tipi pubblici, perche' i due repo non
// condividono codice. Se la' si aggiunge un campo si aggiunge anche qui; i nomi esistenti non cambiano.

export type StatoConcorso = 'bozza' | 'pubblicato' | 'chiuso' | 'estratto' | 'archiviato'

/** Come su Base44. Evento collegato, luogo, sala e data evento valgono solo per Concerto. */
export type TipoConcorso = 'Concerto' | 'Cinema' | 'CD' | 'Altro'

// Regole ereditate da Base44 (copia delle costanti del gestionale: servono ai testi del modulo)
/** Fra una partecipazione e la successiva, a QUALSIASI concorso, devono passare 2 ore (come su Base44). */
export const INTERVALLO_ISCRIZIONI_MINUTI = 1440
/** Dopo un quiz a passi non superato si riprova dopo 30 minuti (applicato dal server). */
export const QUIZ_ATTESA_MINUTI = 30
/** Validita del gettone di superamento del quiz a passi. */
export const QUIZ_TOKEN_MINUTI = 30

export type Premio = { ordine: number; descrizione: string; vincitori: number }

/** Domanda del quiz come la vede il pubblico: la risposta corretta NON arriva mai al browser. */
export type DomandaQuiz = {
  id: string; testo: string; opzioni: string[]; obbligatoria: boolean
  /** opzioni tradotte, solo da mostrare (stesso ordine di `opzioni`): al server va sempre il testo di `opzioni` */
  etichette?: string[]
}

export type DomandaSondaggio = {
  id: string; testo: string; tipo: 'scelta' | 'multipla' | 'testo'; opzioni: string[]
  /** se vero il server rifiuta l'iscrizione senza risposta: il modulo la chiede con lo stesso criterio */
  obbligatoria?: boolean
  ordine?: number
  /** sulla PRIMA domanda di ogni sondaggio della copia pubblica: la descrizione del sondaggio, da mostrare sopra le sue domande */
  introduzione?: string
  /** opzioni tradotte, solo da mostrare (stesso ordine di `opzioni`): al server va sempre il testo di `opzioni` */
  etichette?: string[]
}

/** Vincitore come si mostra sul sito: SOLO nome e iniziale del cognome ("Laura F."), mai email o telefono. */
export type VincitorePubblico = { nome: string; premio: string }

/** Una riga di content/concorsi.json: le sole colonne pubbliche di `concorsi` (COLONNE_PUBBLICHE_CONCORSI). */
export type ConcorsoPubblico = {
  id: string
  slug: string
  titolo: string
  sottotitolo: string | null
  tipo: TipoConcorso | string
  descrizione: string | null          // HTML del gestionale
  immagine_url: string | null
  galleria_urls: string[]
  evento_id: string | null
  luogo: string | null
  venue: string | null
  paese: string | null
  data_evento: string | null          // YYYY-MM-DD
  data_inizio: string | null          // ISO, apertura iscrizioni (null = subito)
  data_fine: string | null            // ISO, chiusura iscrizioni
  data_estrazione: string | null      // ISO
  premi: Premio[]
  usa_quiz: boolean
  /** quiz a passi: una domanda per volta con la risposta giusta subito, si partecipa solo con tutte giuste */
  quiz_a_passi: boolean
  /** concorso gia concluso inserito a mano: pagina senza modulo, con vincitori e galleria */
  datato: boolean
  domande: DomandaQuiz[]
  sondaggio: DomandaSondaggio[]
  termini_id: string | null
  eta_minima: number
  paesi_ammessi: string[]
  stato: StatoConcorso
  seo_title: string | null
  seo_description: string | null
  seo_keywords: string[]
  traduzioni: Record<string, Record<string, string>>
  vincitori_pubblici: VincitorePubblico[]
  pubblicato_at: string | null
  updated_at: string | null
  // ── SOLO SITO (non sono colonne del gestionale): compilati da lib/concorsi.ts per le voci dell'archivio storico ──
  /** vero per i concorsi di content/concorsi-storico.json (Base44) che il gestionale non ha ancora */
  storico?: boolean
  /** dimensioni dell'immagine, note solo per l'archivio: servono a non ingrandire le immagini piccole */
  immagine_larghezza?: number | null
  immagine_altezza?: number | null
}

/** Una riga di content/concorsi-termini.json: i termini ATTIVI (colonne pubbliche di concorsi_termini). */
export type TerminiPubblici = {
  id: string
  titolo: string
  contenuto: string                   // HTML
  lingua: 'it' | 'de' | 'fr' | 'en'
  versione: number
  updated_at: string | null
}

// ── API pubbliche del gestionale (NEXT_PUBLIC_ADMIN_URL + /api/pubblico/concorsi/*) ──
// Copia di RispostaStato / RichiestaPartecipa / RispostaPartecipa e dei tipi del quiz del gestionale.

export type StatoIscrizione = 'aperto' | 'non_ancora' | 'chiuso' | 'estratto' | 'inesistente'

/** GET /api/pubblico/concorsi/stato?slug=<slug>   (Authorization: Bearer <token membro>, facoltativo) */
export type RispostaStato = {
  stato: StatoIscrizione
  apre: string | null
  chiude: string | null
  estrazione: string | null
  /** il concorso usa il quiz a passi: il modulo parte dalle domande una per volta (POST /quiz/verifica e /quiz/esito) */
  quizAPassi?: boolean
  /** solo con token valido: fino a quando il quiz resta bloccato dopo un tentativo non superato (ISO) */
  quizRiprovaDopo?: string
  /** solo con token valido: prima di questo istante (ISO) non si puo partecipare a nessun concorso (2 ore dall'ultima iscrizione) */
  prossimaIscrizione?: string
  /** solo con token valido */
  giaPartecipato?: boolean
  /** solo con token valido: id delle domande di sondaggi gia' compilati in altri concorsi, da non mostrare */
  sondaggioSaltato?: string[]
  /** solo con token valido: per precompilare il modulo */
  profilo?: Partial<{ nome: string; cognome: string; data_nascita: string; sesso: string; telefono: string; indirizzo: string; numero_civico: string; cap: string; luogo: string; nazione: string }>
  /** solo con token valido: email dell'account */
  email?: string
}

/** Sesso come lo vuole il gestionale: F, M oppure altro. */
export type Sesso = 'F' | 'M' | 'altro'

/** POST /api/pubblico/concorsi/partecipa   (Authorization: Bearer <token membro>, OBBLIGATORIO) */
export type RichiestaPartecipa = {
  slug: string
  /** Come su Base44 TUTTI obbligatori: nome, cognome, data di nascita, sesso (M, F, altro), telefono, indirizzo, numero civico, CAP, luogo, nazione. */
  dati: { nome: string; cognome: string; data_nascita: string; sesso: string; telefono: string; indirizzo: string; numero_civico: string; cap: string; luogo: string; nazione: string }
  risposte?: Record<string, string>
  sondaggio?: Record<string, string | string[]>
  termini: boolean
  /** id del testo dei termini che il modulo ha mostrato: il server registra quello come accettato */
  termini_id?: string
  /** gettone di superamento del quiz a passi (RispostaQuizEsito.token): obbligatorio se il concorso e quiz_a_passi */
  quiz_token?: string
  marketing?: boolean
  /** trappola anti robot: deve restare vuoto */
  hp?: string
  /** millisecondi passati dall'apertura del modulo */
  t?: number
}
export type CodiceErrorePartecipa =
  | 'non_autenticato' | 'concorso_inesistente' | 'concorso_non_aperto' | 'concorso_chiuso' | 'gia_partecipato'
  | 'dati_non_validi' | 'eta_minima' | 'paese_non_ammesso' | 'termini_non_accettati' | 'risposte_mancanti'
  | 'troppe_richieste' | 'errore_server' | 'attendi_intervallo' | 'quiz_non_superato'
export type RispostaPartecipa =
  | { ok: true }
  | { ok: false; errore: CodiceErrorePartecipa; messaggio: string; campi?: Record<string, string>; riprova_dopo?: string }

// ── Quiz a passi ──

/** POST /api/pubblico/concorsi/quiz/verifica  (token OBBLIGATORIO): controlla UNA risposta e dice subito se e' giusta. */
export type RichiestaQuizVerifica = { slug: string; domandaId: string; risposta: string }
export type RispostaQuizVerifica =
  // come su Base44, se sbagliata mostra la risposta giusta. Una risposta sbagliata chiude il tentativo (con tutte giuste si
  // supera): il server registra subito il blocco e lo scrive in `riprova_dopo` (ISO). Da li' in poi verifica ed esito
  // rispondono quiz_bloccato fino a quell'ora, cosi' la risposta rivelata non serve a superare il quiz subito.
  | { ok: true; corretta: boolean; rispostaGiusta?: string; riprova_dopo?: string }
  | { ok: false; errore: CodiceErrorePartecipa | 'quiz_bloccato'; messaggio: string; riprova_dopo?: string }

/** POST /api/pubblico/concorsi/quiz/esito  (token OBBLIGATORIO): controlla TUTTE le risposte. Superato = tutte giuste. */
export type RichiestaQuizEsito = { slug: string; risposte: Record<string, string> }
export type RispostaQuizEsito =
  | { ok: true; superato: true; punteggio: number; totale: number; token: string; scade: string }
  | { ok: true; superato: false; punteggio: number; totale: number; riprova_dopo: string }
  // campi: mappa risposte.<idDomanda> → messaggio, quando manca una risposta o non e' fra le opzioni (400, nessun blocco)
  | { ok: false; errore: CodiceErrorePartecipa | 'quiz_bloccato'; messaggio: string; riprova_dopo?: string; campi?: Record<string, string> }
