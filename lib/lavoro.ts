// Bacheca Lavoro (www.tuttoitalia.ch/lavoro): tipi, testi in 4 lingue, formati.
// Le API stanno su my.tuttoitalia.ch (/api/pubblico/lavoro/*); le offerte già online
// al momento del build sono anche in content/lavoro.json (pagine statiche per Google).
import '@/lib/primo-del-mese'
import type { Lang } from '@/lib/i18n'
import { senzaTrattinoDeep } from '@/lib/senza-trattino.mjs'

export const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
export const PREF: Record<Lang, string> = { it: '', de: '/de', fr: '/fr', en: '/en' }

export type Offerta = {
  id: string; slug: string; titolo: string; azienda: string; azienda_sito: string | null; logo: string | null
  settore: string | null; cantone: string | null; zona: 'italiana' | 'francese' | 'tedesca' | null; localita: string | null
  contratto: string | null; perc_min: number | null; perc_max: number | null; lingue: string[]
  stip_min: number | null; stip_max: number | null; stip_unita: string; inizio: string | null; lang: string
  pubblicato_at: string | null; scade_at: string | null; verificata: boolean
  candidatura: { modo: 'tuttoitalia' | 'link' | 'email' | 'telefono'; link: string | null; email: string | null; telefono: string | null; whatsapp: boolean }
  descrizione?: string
  /** Solo nelle pagine tradotte al build (lib/lavoro-dati.ts, offertaInLingua): il testo originale. */
  originale?: { titolo: string; descrizione?: string }
}

export const SETTORI = ['ristorazione', 'vendita', 'eventi', 'edilizia', 'artigianato', 'industria', 'sanita', 'pulizie', 'trasporti', 'ufficio', 'informatica', 'insegnamento', 'altro'] as const
export const CONTRATTI = ['fisso', 'temporaneo', 'stagionale', 'apprendistato', 'stage', 'freelance'] as const
export const CANTONI = ['AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL', 'GR', 'JU', 'LU', 'NE', 'NW', 'OW', 'SG', 'SH', 'SO', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH']
export const ZONE = ['tedesca', 'francese', 'italiana'] as const
export const zonaCantone = (c: string) => (c === 'TI' ? 'italiana' : ['GE', 'VD', 'NE', 'JU', 'VS', 'FR'].includes(c) ? 'francese' : 'tedesca')

// Occupazione: filtri a "fasce" facili da toccare col pollice.
export const FASCE = ['pieno', 'parziale', 'ore'] as const
export function inFascia(o: Offerta, f: string) {
  const max = o.perc_max ?? o.perc_min ?? 100
  if (f === 'pieno') return max >= 90
  if (f === 'parziale') return (o.perc_min ?? max) < 90
  if (f === 'ore') return o.stip_unita === 'ora' || (o.perc_max ?? 100) <= 40
  return true
}

type Testi = {
  titolo: string; sottotitolo: string; cerca: string; ovunque: string; tutti: string; filtri: string; azzera: string
  risultati: (n: number) => string; nessuno: string; nessunoSub: string; nuova: string; oggi: string; ieri: string; giorniFa: (n: number) => string
  zone: Record<string, string>; settori: Record<string, string>; contratti: Record<string, string>; fasce: Record<string, string>; lingue: Record<string, string>
  perMese: string; perOra: string; perAnno: string; daSubito: string; dal: string; stipendio: string; occupazione: string; contratto: string
  lingueRichieste: string; inizio: string; luogo: string; salva: string; salvata: string; salvate: string; condividi: string; copiato: string
  candidati: string; candidatiSito: string; chiama: string; whatsapp: string; scrivi: string; verificata: string; pubblicata: string; scade: string
  chiusa: string; chiusaSub: string; altreOfferte: string; torna: string; caricamento: string
  aziendeTitolo: string; aziendeSub: string; pubblicaGratis: string; mandaci: string
  avvisiTitolo: string; avvisiSub: string; avvisiEmail: string; avvisiBtn: string; avvisiOk: string; avvisiConfermato: string; avvisiStop: string; avvisiErr: string
  // candidatura
  cTitolo: string; cNome: string; cEmail: string; cTel: string; cMsg: string; cMsgPh: string; cCv: string; cCvSub: string; cCvCambia: string
  cInvia: string; cInvio: string; cOk: string; cOkSub: string; cPrivacy: string; cErr: string; chiudi: string
  // pubblicazione
  pTitolo: string; pSub: string; pModoForm: string; pModoFormSub: string; pModoMail: string; pModoMailSub: string
  passo: (a: number, b: number) => string; avanti: string; indietro: string
  pRuolo: string; pRuoloPh: string; pAzienda: string; pSito: string; pLogo: string; pLogoSub: string; pLogoUrl: string; pLogoTogli: string; pSettore: string; pCantone: string; pLocalita: string
  pDescr: string; pDescrPh: string; pDescrNota: string; pPerc: string; pPercDa: string; pPercA: string; pStip: string; pStipNota: string; pInizio: string; pData: string
  pCome: string; pModi: Record<string, string>; pEmailCv: string; pEmailCand: string; pLink: string; pTel: string; pWa: string
  pTuaEmail: string; pTuaEmailSub: string; pReferente: string; pTelAz: string; pPubblica: string; pInvio: string; pOk: string; pOkSub: string; pOkSubVer: string
  pNeutro: string; mTitolo: string; mSub: string; mTesto: string; mTestoPh: string; mFile: string; mInvia: string; mOk: string; mOkSub: string
  gratis: string; scegli: string; facoltativo: string
  // area aziende
  aTitolo: string; aSub: string; aEmail: string; aBtn: string; aOk: string; aOkSub: string; aEsci: string; aNuova: string; aNessuna: string
  aStati: Record<string, string>; aCand: (n: number) => string; aVisite: (n: number) => string; aRinnova: string; aChiudi: string; aRiapri: string; aModifica: string
  aVedi: string; aChiudiConf: string; aNota: string; aScadeIl: string; aCandTitolo: string; aNessunaCand: string; aScaricaCv: string; aElimina: string; aEliminaConf: string
  aVerificata: string; aSalva: string; aAnnulla: string; errGen: string
}

const IT: Testi = {
  titolo: 'Lavoro', sottotitolo: 'Offerte di lavoro in Svizzera per chi parla italiano. Gratis, senza registrazione.',
  cerca: 'Mestiere, azienda, città', ovunque: 'Tutta la Svizzera', tutti: 'Tutti', filtri: 'Filtri', azzera: 'Azzera',
  risultati: n => n === 1 ? '1 offerta' : `${n} offerte`, nessuno: 'Nessuna offerta con questi filtri', nessunoSub: 'Prova a togliere qualche filtro, oppure attiva gli avvisi: ti scriviamo appena arriva un\'offerta adatta.',
  nuova: 'Nuova', oggi: 'oggi', ieri: 'ieri', giorniFa: n => `${n} giorni fa`,
  zone: { tedesca: 'Svizzera tedesca', francese: 'Svizzera romanda', italiana: 'Ticino e Grigioni it.' },
  settori: { ristorazione: 'Ristorazione e hotel', vendita: 'Vendita e negozi', eventi: 'Eventi e spettacoli', edilizia: 'Edilizia', artigianato: 'Artigianato', industria: 'Industria', sanita: 'Sanità e cura', pulizie: 'Pulizie', trasporti: 'Trasporti e logistica', ufficio: 'Ufficio', informatica: 'Informatica', insegnamento: 'Insegnamento', altro: 'Altro' },
  contratti: { fisso: 'Posto fisso', temporaneo: 'Temporaneo', stagionale: 'Stagionale', apprendistato: 'Apprendistato', stage: 'Stage', freelance: 'Freelance' },
  fasce: { pieno: 'Tempo pieno', parziale: 'Part-time', ore: 'A ore' },
  lingue: { it: 'Italiano', de: 'Tedesco', fr: 'Francese', en: 'Inglese' },
  perMese: 'al mese', perOra: "all'ora", perAnno: "all'anno", daSubito: 'Da subito', dal: 'Dal', stipendio: 'Stipendio', occupazione: 'Grado di occupazione', contratto: 'Contratto',
  lingueRichieste: 'Lingue richieste', inizio: 'Inizio', luogo: 'Luogo', salva: 'Salva', salvata: 'Salvata', salvate: 'Salvate', condividi: 'Condividi', copiato: 'Link copiato',
  candidati: 'Candidati', candidatiSito: 'Candidati sul sito dell\'azienda', chiama: 'Chiama', whatsapp: 'WhatsApp', scrivi: 'Scrivi un\'email', verificata: 'Azienda verificata',
  pubblicata: 'Pubblicata', scade: 'Scade il', chiusa: 'Questa offerta non è più disponibile', chiusaSub: 'Il posto è stato occupato o l\'annuncio è scaduto. Ecco le altre offerte.',
  altreOfferte: 'Tutte le offerte di lavoro', torna: 'Tutte le offerte', caricamento: 'Caricamento…',
  aziendeTitolo: 'Cercate personale che parli italiano?', aziendeSub: 'Pubblicate la vostra offerta gratis: la vedono gli italiani in Svizzera che leggono tuttoItalia.ch.', pubblicaGratis: 'Pubblica un\'offerta gratis', mandaci: 'Area aziende',
  avvisiTitolo: 'Ricevi le nuove offerte via email', avvisiSub: 'Con i filtri che hai scelto. Al massimo una email al giorno, ti disiscrivi con un clic.', avvisiEmail: 'La tua email', avvisiBtn: 'Attiva gli avvisi',
  avvisiOk: 'Quasi fatto: ti abbiamo mandato un\'email, clicca sul link per confermare.', avvisiConfermato: 'Avvisi attivati: ti scriviamo quando arrivano nuove offerte.', avvisiStop: 'Fatto: non riceverai più questi avvisi.', avvisiErr: 'Il link non è valido o è scaduto.',
  cTitolo: 'Candidati', cNome: 'Nome e cognome', cEmail: 'Email', cTel: 'Telefono', cMsg: 'Messaggio', cMsgPh: 'Due righe su di te: esperienza, disponibilità, lingue…', cCv: 'Aggiungi il CV',
  cCvSub: 'PDF, Word o una foto. Facoltativo.', cCvCambia: 'Cambia', cInvia: 'Invia la candidatura', cInvio: 'Invio…', cOk: 'Candidatura inviata', cOkSub: 'L\'azienda ha ricevuto i tuoi dati e ti risponde direttamente. Ti abbiamo mandato una conferma via email.',
  cPrivacy: 'I tuoi dati vanno solo a questa azienda e restano da noi al massimo 6 mesi.', cErr: 'Invio non riuscito. Riprova.', chiudi: 'Chiudi',
  pTitolo: 'Pubblica un\'offerta di lavoro', pSub: 'Gratis, sempre. La vedono gli italiani in Svizzera: sul sito, nella newsletter e sui social.',
  pModoForm: 'Compilo io il modulo', pModoFormSub: '3 passi, circa 3 minuti. Online di solito in giornata.', pModoMail: 'Mandatecelo, lo mettete voi', pModoMailSub: 'Incollate il testo o allegate un PDF o una foto: pensiamo noi al resto.',
  passo: (a, b) => `Passo ${a} di ${b}`, avanti: 'Avanti', indietro: 'Indietro',
  pRuolo: 'Chi cercate?', pRuoloPh: 'Es. Cameriere/a, Muratore/trice, Commesso/a', pAzienda: 'Nome dell\'azienda', pSito: 'Sito web', pLogo: 'Logo', pLogoSub: 'Facoltativo, rende l\'offerta più riconoscibile.', pLogoUrl: 'oppure incolla il link del logo (https://...)', pLogoTogli: 'Togli il file',
  pSettore: 'Settore', pCantone: 'Cantone', pLocalita: 'Località', pDescr: 'Descrizione del lavoro', pDescrPh: 'Mansioni, requisiti, cosa offrite…\n- Una riga che inizia col trattino diventa un punto elenco',
  pDescrNota: 'Scrivete in modo neutro (es. «cerchiamo una persona»): in Svizzera la legge vieta annunci riservati a donne o uomini.',
  pPerc: 'Grado di occupazione', pPercDa: 'da %', pPercA: 'a %', pStip: 'Stipendio (CHF)', pStipNota: 'Facoltativo, ma le offerte con lo stipendio ricevono più candidature.', pInizio: 'Inizio', pData: 'Data',
  pCome: 'Come ci si candida?', pModi: { tuttoitalia: 'Con il modulo di tuttoItalia: i CV arrivano nella vostra email', email: 'Via email', link: 'Sul nostro sito (link)', telefono: 'Per telefono o WhatsApp' },
  pEmailCv: 'Email dove ricevere i CV', pEmailCand: 'Email per le candidature', pLink: 'Link alla pagina di candidatura', pTel: 'Numero di telefono', pWa: 'Anche su WhatsApp',
  pTuaEmail: 'La vostra email', pTuaEmailSub: 'Qui vi mandiamo il link per modificare, rinnovare o chiudere l\'offerta. Nessuna password.', pReferente: 'Il vostro nome', pTelAz: 'Telefono (per la redazione)',
  pPubblica: 'Pubblica gratis', pInvio: 'Invio…', pOk: 'Offerta ricevuta', pOkSub: 'La controlliamo e la mettiamo online al più presto, di solito in giornata. Vi abbiamo mandato un\'email con il link per gestirla.', pOkSubVer: 'La vostra offerta è online: sul sito entro pochi minuti.',
  pNeutro: '', mTitolo: 'Mandateci l\'annuncio', mSub: 'Lo impaginiamo noi e vi scriviamo quando è online.', mTesto: 'Testo dell\'annuncio', mTestoPh: 'Incollate qui il testo, anche così com\'è su Instagram o Facebook', mFile: 'Oppure allegate un PDF o una foto',
  mInvia: 'Mandate alla redazione', mOk: 'Ricevuto, grazie', mOkSub: 'Pubblichiamo l\'offerta al più presto e vi scriviamo quando è online.',
  gratis: 'Gratis', scegli: 'Scegli…', facoltativo: 'facoltativo',
  aTitolo: 'Area aziende', aSub: 'Le vostre offerte di lavoro, le candidature ricevute, i rinnovi. Senza password: vi mandiamo un link via email.', aEmail: 'Email dell\'azienda', aBtn: 'Mandami il link di accesso',
  aOk: 'Controllate la vostra email', aOkSub: 'Vi abbiamo mandato il link per entrare. Vale 30 giorni.', aEsci: 'Esci', aNuova: 'Nuova offerta', aNessuna: 'Non avete ancora offerte online.',
  aStati: { in_attesa: 'In revisione', pubblicato: 'Online', rifiutato: 'Non pubblicata', scaduto: 'Chiusa' }, aCand: n => n === 1 ? '1 candidatura' : `${n} candidature`, aVisite: n => `${n} visite`,
  aRinnova: 'Rinnova 30 giorni', aChiudi: 'Posto occupato: chiudi', aRiapri: 'Rimetti online', aModifica: 'Modifica', aVedi: 'Vedi', aChiudiConf: 'Chiudere l\'offerta? Sparisce dal sito.', aNota: 'Nota della redazione',
  aScadeIl: 'online fino al', aCandTitolo: 'Candidature', aNessunaCand: 'Nessuna candidatura per ora.', aScaricaCv: 'Scarica il CV', aElimina: 'Elimina', aEliminaConf: 'Eliminare questa candidatura e il CV?',
  aVerificata: 'Azienda verificata: le vostre offerte vanno online senza attesa.', aSalva: 'Salva le modifiche', aAnnulla: 'Annulla', errGen: 'Qualcosa non ha funzionato. Riprova.',
}

const DE: Testi = {
  ...IT,
  titolo: 'Jobs', sottotitolo: 'Stellenangebote in der Schweiz für Italienischsprachige. Kostenlos, ohne Registrierung.',
  cerca: 'Beruf, Firma, Ort', ovunque: 'Ganze Schweiz', tutti: 'Alle', filtri: 'Filter', azzera: 'Zurücksetzen',
  risultati: n => n === 1 ? '1 Angebot' : `${n} Angebote`, nessuno: 'Keine Angebote mit diesen Filtern', nessunoSub: 'Entferne einige Filter oder aktiviere die Job-Alerts: wir schreiben dir, sobald ein passendes Angebot kommt.',
  nuova: 'Neu', oggi: 'heute', ieri: 'gestern', giorniFa: n => `vor ${n} Tagen`,
  zone: { tedesca: 'Deutschschweiz', francese: 'Romandie', italiana: 'Tessin und it. Graubünden' },
  settori: { ristorazione: 'Gastronomie und Hotel', vendita: 'Verkauf und Detailhandel', eventi: 'Events und Shows', edilizia: 'Bau', artigianato: 'Handwerk', industria: 'Industrie', sanita: 'Gesundheit und Pflege', pulizie: 'Reinigung', trasporti: 'Transport und Logistik', ufficio: 'Büro', informatica: 'Informatik', insegnamento: 'Unterricht', altro: 'Andere' },
  contratti: { fisso: 'Festanstellung', temporaneo: 'Temporär', stagionale: 'Saisonstelle', apprendistato: 'Lehrstelle', stage: 'Praktikum', freelance: 'Freelance' },
  fasce: { pieno: 'Vollzeit', parziale: 'Teilzeit', ore: 'Stundenlohn' },
  lingue: { it: 'Italienisch', de: 'Deutsch', fr: 'Französisch', en: 'Englisch' },
  perMese: 'pro Monat', perOra: 'pro Stunde', perAnno: 'pro Jahr', daSubito: 'Ab sofort', dal: 'Ab', stipendio: 'Lohn', occupazione: 'Pensum', contratto: 'Anstellung',
  lingueRichieste: 'Sprachen', inizio: 'Beginn', luogo: 'Ort', salva: 'Merken', salvata: 'Gemerkt', salvate: 'Gemerkt', condividi: 'Teilen', copiato: 'Link kopiert',
  candidati: 'Bewerben', candidatiSito: 'Auf der Firmenseite bewerben', chiama: 'Anrufen', whatsapp: 'WhatsApp', scrivi: 'E-Mail schreiben', verificata: 'Verifizierte Firma',
  pubblicata: 'Veröffentlicht', scade: 'Läuft ab am', chiusa: 'Dieses Angebot ist nicht mehr verfügbar', chiusaSub: 'Die Stelle ist besetzt oder das Inserat abgelaufen. Hier sind die anderen Angebote.',
  altreOfferte: 'Alle Stellenangebote', torna: 'Alle Angebote', caricamento: 'Wird geladen…',
  aziendeTitolo: 'Sie suchen italienischsprachiges Personal?', aziendeSub: 'Veröffentlichen Sie Ihr Angebot kostenlos: es sehen die Italienerinnen und Italiener in der Schweiz, die tuttoItalia.ch lesen.', pubblicaGratis: 'Angebot kostenlos veröffentlichen', mandaci: 'Firmenbereich',
  avvisiTitolo: 'Neue Angebote per E-Mail', avvisiSub: 'Mit deinen Filtern. Höchstens eine E-Mail pro Tag, Abmeldung mit einem Klick.', avvisiEmail: 'Deine E-Mail', avvisiBtn: 'Alerts aktivieren',
  avvisiOk: 'Fast geschafft: wir haben dir eine E-Mail geschickt, klicke auf den Link zur Bestätigung.', avvisiConfermato: 'Alerts aktiviert: wir schreiben dir bei neuen Angeboten.', avvisiStop: 'Erledigt: du erhältst keine Alerts mehr.', avvisiErr: 'Der Link ist ungültig oder abgelaufen.',
  cTitolo: 'Bewerben', cNome: 'Vor- und Nachname', cEmail: 'E-Mail', cTel: 'Telefon', cMsg: 'Nachricht', cMsgPh: 'Ein paar Zeilen über dich: Erfahrung, Verfügbarkeit, Sprachen…', cCv: 'Lebenslauf hinzufügen',
  cCvSub: 'PDF, Word oder ein Foto. Freiwillig.', cCvCambia: 'Ändern', cInvia: 'Bewerbung senden', cInvio: 'Wird gesendet…', cOk: 'Bewerbung gesendet', cOkSub: 'Die Firma hat deine Angaben erhalten und antwortet dir direkt. Du hast eine Bestätigung per E-Mail.',
  cPrivacy: 'Deine Daten gehen nur an diese Firma und bleiben höchstens 6 Monate bei uns.', cErr: 'Senden fehlgeschlagen. Bitte erneut versuchen.', chiudi: 'Schliessen',
  pTitolo: 'Stellenangebot veröffentlichen', pSub: 'Immer kostenlos. Sichtbar für die Italienerinnen und Italiener in der Schweiz: auf der Website, im Newsletter und in den sozialen Medien.',
  pModoForm: 'Ich fülle das Formular aus', pModoFormSub: '3 Schritte, etwa 3 Minuten. Meist am selben Tag online.', pModoMail: 'Schicken Sie es uns', pModoMailSub: 'Text einfügen oder PDF bzw. Foto anhängen: den Rest machen wir.',
  passo: (a, b) => `Schritt ${a} von ${b}`, avanti: 'Weiter', indietro: 'Zurück',
  pRuolo: 'Wen suchen Sie?', pRuoloPh: 'z. B. Servicemitarbeiter/in, Maurer/in, Verkäufer/in', pAzienda: 'Name der Firma', pSito: 'Website', pLogo: 'Logo', pLogoSub: 'Freiwillig, macht das Angebot besser erkennbar.', pLogoUrl: 'oder den Link zum Logo einfügen (https://...)', pLogoTogli: 'Datei entfernen',
  pSettore: 'Branche', pCantone: 'Kanton', pLocalita: 'Ort', pDescr: 'Stellenbeschreibung', pDescrPh: 'Aufgaben, Anforderungen, was Sie bieten…\n- Eine Zeile mit Bindestrich wird zum Aufzählungspunkt',
  pDescrNota: 'Bitte neutral formulieren (z. B. «wir suchen eine Person»): in der Schweiz sind Inserate nur für Frauen oder Männer verboten.',
  pPerc: 'Pensum', pPercDa: 'von %', pPercA: 'bis %', pStip: 'Lohn (CHF)', pStipNota: 'Freiwillig, aber Angebote mit Lohnangabe erhalten mehr Bewerbungen.', pInizio: 'Beginn', pData: 'Datum',
  pCome: 'Wie bewirbt man sich?', pModi: { tuttoitalia: 'Mit dem Formular von tuttoItalia: die Lebensläufe kommen per E-Mail', email: 'Per E-Mail', link: 'Auf unserer Website (Link)', telefono: 'Per Telefon oder WhatsApp' },
  pEmailCv: 'E-Mail für die Lebensläufe', pEmailCand: 'E-Mail für Bewerbungen', pLink: 'Link zur Bewerbungsseite', pTel: 'Telefonnummer', pWa: 'Auch auf WhatsApp',
  pTuaEmail: 'Ihre E-Mail', pTuaEmailSub: 'Hierhin senden wir den Link, um das Angebot zu bearbeiten, zu verlängern oder zu schliessen. Kein Passwort.', pReferente: 'Ihr Name', pTelAz: 'Telefon (für die Redaktion)',
  pPubblica: 'Kostenlos veröffentlichen', pInvio: 'Wird gesendet…', pOk: 'Angebot erhalten', pOkSub: 'Wir prüfen es und schalten es so schnell wie möglich auf, meist am selben Tag. Sie haben eine E-Mail mit dem Link zur Verwaltung.', pOkSubVer: 'Ihr Angebot ist online: in wenigen Minuten auf der Website.',
  mTitolo: 'Schicken Sie uns das Inserat', mSub: 'Wir gestalten es und melden uns, sobald es online ist.', mTesto: 'Text des Inserats', mTestoPh: 'Fügen Sie den Text hier ein, auch direkt aus Instagram oder Facebook', mFile: 'Oder hängen Sie ein PDF oder ein Foto an',
  mInvia: 'An die Redaktion senden', mOk: 'Erhalten, danke', mOkSub: 'Wir veröffentlichen das Angebot so schnell wie möglich und melden uns, wenn es online ist.',
  gratis: 'Kostenlos', scegli: 'Wählen…', facoltativo: 'freiwillig',
  aTitolo: 'Firmenbereich', aSub: 'Ihre Stellenangebote, die Bewerbungen, die Verlängerungen. Ohne Passwort: wir senden Ihnen einen Link per E-Mail.', aEmail: 'E-Mail der Firma', aBtn: 'Zugangslink senden',
  aOk: 'Prüfen Sie Ihre E-Mails', aOkSub: 'Wir haben Ihnen den Zugangslink geschickt. Er ist 30 Tage gültig.', aEsci: 'Abmelden', aNuova: 'Neues Angebot', aNessuna: 'Sie haben noch keine Angebote online.',
  aStati: { in_attesa: 'In Prüfung', pubblicato: 'Online', rifiutato: 'Nicht veröffentlicht', scaduto: 'Geschlossen' }, aCand: n => n === 1 ? '1 Bewerbung' : `${n} Bewerbungen`, aVisite: n => `${n} Aufrufe`,
  aRinnova: 'Um 30 Tage verlängern', aChiudi: 'Stelle besetzt: schliessen', aRiapri: 'Wieder online stellen', aModifica: 'Bearbeiten', aVedi: 'Ansehen', aChiudiConf: 'Angebot schliessen? Es verschwindet von der Website.', aNota: 'Hinweis der Redaktion',
  aScadeIl: 'online bis', aCandTitolo: 'Bewerbungen', aNessunaCand: 'Noch keine Bewerbungen.', aScaricaCv: 'Lebenslauf herunterladen', aElimina: 'Löschen', aEliminaConf: 'Diese Bewerbung und den Lebenslauf löschen?',
  aVerificata: 'Verifizierte Firma: Ihre Angebote gehen ohne Wartezeit online.', aSalva: 'Änderungen speichern', aAnnulla: 'Abbrechen', errGen: 'Etwas hat nicht funktioniert. Bitte erneut versuchen.',
}

const FR: Testi = {
  ...IT,
  titolo: 'Emploi', sottotitolo: "Offres d'emploi en Suisse pour les italophones. Gratuit, sans inscription.",
  cerca: 'Métier, entreprise, ville', ovunque: 'Toute la Suisse', tutti: 'Tous', filtri: 'Filtres', azzera: 'Réinitialiser',
  risultati: n => n === 1 ? '1 offre' : `${n} offres`, nessuno: 'Aucune offre avec ces filtres', nessunoSub: "Retire quelques filtres ou active les alertes : nous t'écrivons dès qu'une offre correspondante arrive.",
  nuova: 'Nouveau', oggi: "aujourd'hui", ieri: 'hier', giorniFa: n => `il y a ${n} jours`,
  zone: { tedesca: 'Suisse alémanique', francese: 'Suisse romande', italiana: 'Tessin et Grisons it.' },
  settori: { ristorazione: 'Restauration et hôtellerie', vendita: 'Vente et commerce', eventi: 'Événements et spectacles', edilizia: 'Construction', artigianato: 'Artisanat', industria: 'Industrie', sanita: 'Santé et soins', pulizie: 'Nettoyage', trasporti: 'Transport et logistique', ufficio: 'Bureau', informatica: 'Informatique', insegnamento: 'Enseignement', altro: 'Autre' },
  contratti: { fisso: 'Poste fixe', temporaneo: 'Temporaire', stagionale: 'Saisonnier', apprendistato: 'Apprentissage', stage: 'Stage', freelance: 'Freelance' },
  fasce: { pieno: 'Plein temps', parziale: 'Temps partiel', ore: "À l'heure" },
  lingue: { it: 'Italien', de: 'Allemand', fr: 'Français', en: 'Anglais' },
  perMese: 'par mois', perOra: "de l'heure", perAnno: 'par an', daSubito: 'Dès que possible', dal: 'Dès le', stipendio: 'Salaire', occupazione: "Taux d'activité", contratto: 'Contrat',
  lingueRichieste: 'Langues', inizio: 'Début', luogo: 'Lieu', salva: 'Sauver', salvata: 'Sauvée', salvate: 'Sauvées', condividi: 'Partager', copiato: 'Lien copié',
  candidati: 'Postuler', candidatiSito: "Postuler sur le site de l'entreprise", chiama: 'Appeler', whatsapp: 'WhatsApp', scrivi: 'Écrire un e-mail', verificata: 'Entreprise vérifiée',
  pubblicata: 'Publiée', scade: 'Expire le', chiusa: "Cette offre n'est plus disponible", chiusaSub: "Le poste est pourvu ou l'annonce a expiré. Voici les autres offres.",
  altreOfferte: "Toutes les offres d'emploi", torna: 'Toutes les offres', caricamento: 'Chargement…',
  aziendeTitolo: 'Vous cherchez du personnel italophone ?', aziendeSub: 'Publiez votre offre gratuitement : les Italiens de Suisse qui lisent tuttoItalia.ch la verront.', pubblicaGratis: 'Publier une offre gratuitement', mandaci: 'Espace entreprises',
  avvisiTitolo: 'Reçois les nouvelles offres par e-mail', avvisiSub: 'Avec tes filtres. Au maximum un e-mail par jour, désinscription en un clic.', avvisiEmail: 'Ton e-mail', avvisiBtn: 'Activer les alertes',
  avvisiOk: 'Presque fini : nous t\'avons envoyé un e-mail, clique sur le lien pour confirmer.', avvisiConfermato: 'Alertes activées : nous t\'écrivons à chaque nouvelle offre.', avvisiStop: 'C\'est fait : tu ne recevras plus ces alertes.', avvisiErr: 'Le lien n\'est pas valide ou a expiré.',
  cTitolo: 'Postuler', cNome: 'Prénom et nom', cEmail: 'E-mail', cTel: 'Téléphone', cMsg: 'Message', cMsgPh: 'Quelques lignes sur toi : expérience, disponibilité, langues…', cCv: 'Ajouter le CV',
  cCvSub: 'PDF, Word ou une photo. Facultatif.', cCvCambia: 'Changer', cInvia: 'Envoyer la candidature', cInvio: 'Envoi…', cOk: 'Candidature envoyée', cOkSub: "L'entreprise a reçu tes données et te répond directement. Tu as reçu une confirmation par e-mail.",
  cPrivacy: 'Tes données vont uniquement à cette entreprise et restent chez nous 6 mois au maximum.', cErr: "L'envoi n'a pas abouti. Réessaie.", chiudi: 'Fermer',
  pTitolo: "Publier une offre d'emploi", pSub: 'Toujours gratuit. Visible par les Italiens de Suisse : sur le site, dans la newsletter et sur les réseaux sociaux.',
  pModoForm: 'Je remplis le formulaire', pModoFormSub: '3 étapes, environ 3 minutes. En ligne généralement dans la journée.', pModoMail: 'Envoyez-la-nous', pModoMailSub: 'Collez le texte ou joignez un PDF ou une photo : on s\'occupe du reste.',
  passo: (a, b) => `Étape ${a} sur ${b}`, avanti: 'Suivant', indietro: 'Retour',
  pRuolo: 'Qui cherchez-vous ?', pRuoloPh: 'Ex. Serveur/euse, Maçon/ne, Vendeur/euse', pAzienda: "Nom de l'entreprise", pSito: 'Site web', pLogo: 'Logo', pLogoSub: "Facultatif, rend l'offre plus reconnaissable.", pLogoUrl: 'ou collez le lien du logo (https://...)', pLogoTogli: 'Retirer le fichier',
  pSettore: 'Secteur', pCantone: 'Canton', pLocalita: 'Localité', pDescr: 'Description du poste', pDescrPh: 'Tâches, exigences, ce que vous offrez…\n- Une ligne qui commence par un tiret devient une puce',
  pDescrNota: 'Rédigez de façon neutre (ex. « nous cherchons une personne ») : en Suisse, les annonces réservées aux femmes ou aux hommes sont interdites.',
  pPerc: "Taux d'activité", pPercDa: 'de %', pPercA: 'à %', pStip: 'Salaire (CHF)', pStipNota: 'Facultatif, mais les offres avec salaire reçoivent plus de candidatures.', pInizio: 'Début', pData: 'Date',
  pCome: 'Comment postuler ?', pModi: { tuttoitalia: 'Avec le formulaire de tuttoItalia : les CV arrivent dans votre e-mail', email: 'Par e-mail', link: 'Sur notre site (lien)', telefono: 'Par téléphone ou WhatsApp' },
  pEmailCv: 'E-mail pour recevoir les CV', pEmailCand: 'E-mail pour les candidatures', pLink: 'Lien vers la page de candidature', pTel: 'Numéro de téléphone', pWa: 'Aussi sur WhatsApp',
  pTuaEmail: 'Votre e-mail', pTuaEmailSub: "Nous y envoyons le lien pour modifier, renouveler ou clôturer l'offre. Pas de mot de passe.", pReferente: 'Votre nom', pTelAz: 'Téléphone (pour la rédaction)',
  pPubblica: 'Publier gratuitement', pInvio: 'Envoi…', pOk: 'Offre reçue', pOkSub: 'Nous la vérifions et la mettons en ligne au plus vite, généralement dans la journée. Vous avez reçu un e-mail avec le lien de gestion.', pOkSubVer: 'Votre offre est en ligne : sur le site dans quelques minutes.',
  mTitolo: "Envoyez-nous l'annonce", mSub: 'Nous la mettons en page et vous écrivons quand elle est en ligne.', mTesto: "Texte de l'annonce", mTestoPh: 'Collez ici le texte, même tel quel depuis Instagram ou Facebook', mFile: 'Ou joignez un PDF ou une photo',
  mInvia: 'Envoyer à la rédaction', mOk: 'Reçu, merci', mOkSub: "Nous publions l'offre au plus vite et vous écrivons quand elle est en ligne.",
  gratis: 'Gratuit', scegli: 'Choisir…', facoltativo: 'facultatif',
  aTitolo: 'Espace entreprises', aSub: 'Vos offres, les candidatures reçues, les renouvellements. Sans mot de passe : nous vous envoyons un lien par e-mail.', aEmail: "E-mail de l'entreprise", aBtn: "Envoyer le lien d'accès",
  aOk: 'Consultez votre e-mail', aOkSub: "Nous vous avons envoyé le lien d'accès. Il est valable 30 jours.", aEsci: 'Déconnexion', aNuova: 'Nouvelle offre', aNessuna: "Vous n'avez pas encore d'offres en ligne.",
  aStati: { in_attesa: 'En vérification', pubblicato: 'En ligne', rifiutato: 'Non publiée', scaduto: 'Clôturée' }, aCand: n => n === 1 ? '1 candidature' : `${n} candidatures`, aVisite: n => `${n} vues`,
  aRinnova: 'Renouveler 30 jours', aChiudi: 'Poste pourvu : clôturer', aRiapri: 'Remettre en ligne', aModifica: 'Modifier', aVedi: 'Voir', aChiudiConf: "Clôturer l'offre ? Elle disparaît du site.", aNota: 'Note de la rédaction',
  aScadeIl: "en ligne jusqu'au", aCandTitolo: 'Candidatures', aNessunaCand: 'Aucune candidature pour le moment.', aScaricaCv: 'Télécharger le CV', aElimina: 'Supprimer', aEliminaConf: 'Supprimer cette candidature et le CV ?',
  aVerificata: 'Entreprise vérifiée : vos offres sont en ligne sans attente.', aSalva: 'Enregistrer', aAnnulla: 'Annuler', errGen: "Quelque chose n'a pas fonctionné. Réessayez.",
}

const EN: Testi = {
  ...IT,
  titolo: 'Jobs', sottotitolo: 'Job offers in Switzerland for Italian speakers. Free, no registration.',
  cerca: 'Job, company, city', ovunque: 'All of Switzerland', tutti: 'All', filtri: 'Filters', azzera: 'Reset',
  risultati: n => n === 1 ? '1 job' : `${n} jobs`, nessuno: 'No jobs with these filters', nessunoSub: 'Try removing some filters, or turn on job alerts: we will write to you as soon as a matching job arrives.',
  nuova: 'New', oggi: 'today', ieri: 'yesterday', giorniFa: n => `${n} days ago`,
  zone: { tedesca: 'German-speaking CH', francese: 'French-speaking CH', italiana: 'Ticino and Italian Grisons' },
  settori: { ristorazione: 'Restaurants and hotels', vendita: 'Sales and retail', eventi: 'Events and shows', edilizia: 'Construction', artigianato: 'Crafts', industria: 'Industry', sanita: 'Health and care', pulizie: 'Cleaning', trasporti: 'Transport and logistics', ufficio: 'Office', informatica: 'IT', insegnamento: 'Teaching', altro: 'Other' },
  contratti: { fisso: 'Permanent', temporaneo: 'Temporary', stagionale: 'Seasonal', apprendistato: 'Apprenticeship', stage: 'Internship', freelance: 'Freelance' },
  fasce: { pieno: 'Full time', parziale: 'Part time', ore: 'Hourly' },
  lingue: { it: 'Italian', de: 'German', fr: 'French', en: 'English' },
  perMese: 'per month', perOra: 'per hour', perAnno: 'per year', daSubito: 'Immediately', dal: 'From', stipendio: 'Salary', occupazione: 'Workload', contratto: 'Contract',
  lingueRichieste: 'Languages', inizio: 'Start', luogo: 'Location', salva: 'Save', salvata: 'Saved', salvate: 'Saved', condividi: 'Share', copiato: 'Link copied',
  candidati: 'Apply', candidatiSito: "Apply on the company's website", chiama: 'Call', whatsapp: 'WhatsApp', scrivi: 'Send an email', verificata: 'Verified company',
  pubblicata: 'Posted', scade: 'Expires on', chiusa: 'This job is no longer available', chiusaSub: 'The position has been filled or the listing has expired. Here are the other jobs.',
  altreOfferte: 'All job offers', torna: 'All jobs', caricamento: 'Loading…',
  aziendeTitolo: 'Looking for Italian-speaking staff?', aziendeSub: 'Post your job for free: Italians in Switzerland who read tuttoItalia.ch will see it.', pubblicaGratis: 'Post a job for free', mandaci: 'Company area',
  avvisiTitolo: 'Get new jobs by email', avvisiSub: 'With your filters. At most one email a day, unsubscribe in one click.', avvisiEmail: 'Your email', avvisiBtn: 'Turn on alerts',
  avvisiOk: 'Almost done: we sent you an email, click the link to confirm.', avvisiConfermato: 'Alerts on: we will write when new jobs arrive.', avvisiStop: 'Done: you will no longer receive these alerts.', avvisiErr: 'The link is invalid or has expired.',
  cTitolo: 'Apply', cNome: 'First and last name', cEmail: 'Email', cTel: 'Phone', cMsg: 'Message', cMsgPh: 'A few lines about you: experience, availability, languages…', cCv: 'Add your CV',
  cCvSub: 'PDF, Word or a photo. Optional.', cCvCambia: 'Change', cInvia: 'Send application', cInvio: 'Sending…', cOk: 'Application sent', cOkSub: 'The company received your details and will reply to you directly. We sent you a confirmation email.',
  cPrivacy: 'Your details only go to this company and stay with us for at most 6 months.', cErr: 'Sending failed. Please try again.', chiudi: 'Close',
  pTitolo: 'Post a job', pSub: 'Always free. Seen by Italians in Switzerland: on the website, in the newsletter and on social media.',
  pModoForm: 'I will fill in the form', pModoFormSub: '3 steps, about 3 minutes. Usually online the same day.', pModoMail: 'Send it to us', pModoMailSub: 'Paste the text or attach a PDF or photo: we take care of the rest.',
  passo: (a, b) => `Step ${a} of ${b}`, avanti: 'Next', indietro: 'Back',
  pRuolo: 'Who are you looking for?', pRuoloPh: 'e.g. Waiter/Waitress, Bricklayer, Sales assistant', pAzienda: 'Company name', pSito: 'Website', pLogo: 'Logo', pLogoSub: 'Optional, makes the job easier to recognise.', pLogoUrl: 'or paste the logo link (https://...)', pLogoTogli: 'Remove file',
  pSettore: 'Sector', pCantone: 'Canton', pLocalita: 'Town', pDescr: 'Job description', pDescrPh: 'Tasks, requirements, what you offer…\n- A line starting with a dash becomes a bullet point',
  pDescrNota: 'Please write neutrally (e.g. "we are looking for a person"): in Switzerland job ads reserved for women or men are prohibited.',
  pPerc: 'Workload', pPercDa: 'from %', pPercA: 'to %', pStip: 'Salary (CHF)', pStipNota: 'Optional, but jobs with a salary get more applications.', pInizio: 'Start', pData: 'Date',
  pCome: 'How do people apply?', pModi: { tuttoitalia: 'With the tuttoItalia form: CVs arrive in your inbox', email: 'By email', link: 'On our website (link)', telefono: 'By phone or WhatsApp' },
  pEmailCv: 'Email to receive CVs', pEmailCand: 'Email for applications', pLink: 'Link to the application page', pTel: 'Phone number', pWa: 'Also on WhatsApp',
  pTuaEmail: 'Your email', pTuaEmailSub: 'We send you the link to edit, renew or close the job here. No password.', pReferente: 'Your name', pTelAz: 'Phone (for the editors)',
  pPubblica: 'Post for free', pInvio: 'Sending…', pOk: 'Job received', pOkSub: 'We will check it and put it online as soon as possible, usually the same day. We sent you an email with the link to manage it.', pOkSubVer: 'Your job is online: on the website within minutes.',
  mTitolo: 'Send us your job ad', mSub: 'We lay it out and let you know when it is online.', mTesto: 'Job ad text', mTestoPh: 'Paste the text here, even exactly as it is on Instagram or Facebook', mFile: 'Or attach a PDF or a photo',
  mInvia: 'Send to the editors', mOk: 'Received, thank you', mOkSub: 'We will publish the job as soon as possible and let you know when it is online.',
  gratis: 'Free', scegli: 'Choose…', facoltativo: 'optional',
  aTitolo: 'Company area', aSub: 'Your jobs, the applications received, renewals. No password: we send you a link by email.', aEmail: 'Company email', aBtn: 'Send me the access link',
  aOk: 'Check your email', aOkSub: 'We sent you the access link. It is valid for 30 days.', aEsci: 'Log out', aNuova: 'New job', aNessuna: 'You have no jobs online yet.',
  aStati: { in_attesa: 'Under review', pubblicato: 'Online', rifiutato: 'Not published', scaduto: 'Closed' }, aCand: n => n === 1 ? '1 application' : `${n} applications`, aVisite: n => `${n} views`,
  aRinnova: 'Renew 30 days', aChiudi: 'Position filled: close', aRiapri: 'Put back online', aModifica: 'Edit', aVedi: 'View', aChiudiConf: 'Close this job? It disappears from the website.', aNota: 'Note from the editors',
  aScadeIl: 'online until', aCandTitolo: 'Applications', aNessunaCand: 'No applications yet.', aScaricaCv: 'Download CV', aElimina: 'Delete', aEliminaConf: 'Delete this application and the CV?',
  aVerificata: 'Verified company: your jobs go online without waiting.', aSalva: 'Save changes', aAnnulla: 'Cancel', errGen: 'Something went wrong. Please try again.',
}

export const TL: Record<Lang, Testi> = { it: IT, de: DE, fr: FR, en: EN }

// ── formati ──
const LOC: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }
const num = (n: number) => n.toLocaleString('de-CH', { maximumFractionDigits: 0 })
export function fmtStipendio(o: Pick<Offerta, 'stip_min' | 'stip_max' | 'stip_unita'>, lang: Lang): string | null {
  if (!o.stip_min && !o.stip_max) return null
  const t = TL[lang]
  const u = o.stip_unita === 'ora' ? t.perOra : o.stip_unita === 'anno' ? t.perAnno : t.perMese
  const v = o.stip_min && o.stip_max && o.stip_min !== o.stip_max ? `${num(o.stip_min)}–${num(o.stip_max)}` : num((o.stip_min || o.stip_max)!)
  return `CHF ${v} ${u}`
}
export function fmtPerc(o: Pick<Offerta, 'perc_min' | 'perc_max'>): string | null {
  if (!o.perc_min && !o.perc_max) return null
  return o.perc_min && o.perc_max && o.perc_min !== o.perc_max ? `${o.perc_min}–${o.perc_max}%` : `${o.perc_max || o.perc_min}%`
}
export const fmtLuogo = (o: Pick<Offerta, 'localita' | 'cantone'>) => [o.localita, o.cantone].filter(Boolean).join(', ')
export function fmtQuando(iso: string | null, lang: Lang): string {
  if (!iso) return ''
  const t = TL[lang]
  const giorni = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5)
  if (giorni <= 0) return t.oggi
  if (giorni === 1) return t.ieri
  if (giorni < 14) return t.giorniFa(giorni)
  return new Date(iso).toLocaleDateString(LOC[lang], { day: 'numeric', month: 'short' })
}
export const fmtData = (iso: string, lang: Lang) => new Date(iso).toLocaleDateString(LOC[lang], { day: 'numeric', month: 'long', year: 'numeric' })
export const eNuova = (o: Pick<Offerta, 'pubblicato_at'>) => !!o.pubblicato_at && Date.now() - new Date(o.pubblicato_at).getTime() < 3 * 864e5

/** Descrizione: paragrafi separati da riga vuota, righe "- " come elenco. Testo puro (niente HTML). */
export function blocchiDescrizione(testo: string): ({ t: 'p'; v: string } | { t: 'ul'; v: string[] })[] {
  const out: ({ t: 'p'; v: string } | { t: 'ul'; v: string[] })[] = []
  for (const blocco of testo.split(/\n{2,}/)) {
    const righe = blocco.split('\n').map(r => r.trim()).filter(Boolean)
    let para: string[] = []
    let lista: string[] = []
    const chiudiPara = () => { if (para.length) { out.push({ t: 'p', v: para.join(' ') }); para = [] } }
    const chiudiLista = () => { if (lista.length) { out.push({ t: 'ul', v: lista }); lista = [] } }
    for (const r of righe) {
      const m = /^[-*•·]\s+(.*)$/.exec(r)
      if (m) { chiudiPara(); lista.push(m[1]) } else { chiudiLista(); para.push(r) }
    }
    chiudiPara(); chiudiLista()
  }
  return out
}

// ── Traduzioni ──
// Le pagine statiche arrivano con titolo e descrizione tradotti al build (offertaInLingua in
// lib/lavoro-dati.ts); nel browser l'offerta si ricarica dall'API, che ha solo il testo
// originale. Si tiene la traduzione finche' il testo originale e' lo stesso del build.
const pari = (a?: string | null, b?: string | null) => (a || '').replace(/\r\n?/g, '\n').trim() === (b || '').replace(/\r\n?/g, '\n').trim()
export function conTraduzione(nuova: Offerta, build: Offerta | null | undefined): Offerta {
  const orig = build?.originale
  if (!build || !orig || build.id !== nuova.id) return nuova
  if (!pari(nuova.titolo, orig.titolo)) return nuova
  if (orig.descrizione !== undefined && nuova.descrizione !== undefined && !pari(nuova.descrizione, orig.descrizione)) return nuova
  return { ...nuova, titolo: build.titolo, ...(orig.descrizione !== undefined && build.descrizione !== undefined ? { descrizione: build.descrizione } : {}), originale: orig }
}

// ── API ──
export async function apiLavoro(path: string, init?: RequestInit & { token?: string | null }) {
  const { token, ...resto } = init || {}
  const r = await fetch(`${ADMIN}/api/pubblico/lavoro${path}`, {
    ...resto,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(resto.headers || {}) },
  })
  // senzaTrattinoDeep: il trattino lungo non deve mai comparire sul sito
  const dati = senzaTrattinoDeep(await r.json().catch(() => ({})))
  return { ok: r.ok, status: r.status, dati }
}

/** File -> data URL. Le immagini vengono rimpicciolite (lato max) e ricompresse in JPEG. */
export async function fileInDataUrl(file: File, latoImg = 1600): Promise<string> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') {
    return new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = ko; r.readAsDataURL(file) })
  }
  const img = await new Promise<HTMLImageElement>((ok, ko) => {
    const u = URL.createObjectURL(file); const i = new Image()
    i.onload = () => { URL.revokeObjectURL(u); ok(i) }; i.onerror = () => { URL.revokeObjectURL(u); ko(new Error('img')) }; i.src = u
  })
  const k = Math.min(1, latoImg / Math.max(img.naturalWidth, img.naturalHeight))
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k)
  const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.85)
}

// Offerte salvate dal visitatore (solo in questo browser).
const LS_SALVATE = 'lavoro-salvate'
export function leggiSalvate(): string[] { try { return JSON.parse(localStorage.getItem(LS_SALVATE) || '[]') } catch { return [] } }
export function scriviSalvate(ids: string[]) { try { localStorage.setItem(LS_SALVATE, JSON.stringify(ids.slice(0, 200))) } catch { /* storage non disponibile */ } }
