// Testi dell'interfaccia community (annunci, incontri, messaggi, club, membership) in 4 lingue.
import type { Lang } from '@/lib/i18n'

export type TipoAnnuncio = 'lavoro' | 'mercatino' | 'immobiliare' | 'casa_vacanza'

type Opz = Record<string, string>
export type TestiCommunity = {
  // comuni
  pubblica: string; cerca: string; cercaPh: string; tutte: string; categoria: string; regione: string; paese: string
  svizzera: string; italia: string; paeseCasa: string; avvisoCasaCH: string; prezzo: string; prezzoMin: string; prezzoMax: string; ordina: string
  recenti: string; prezzoSu: string; prezzoGiu: string; nessuno: string; caricamento: string; altri: string
  indietro: string; contatta: string; scriviMessaggio: string; invia: string; inviato: string; vaiMessaggi: string
  segnala: string; segnalaMotivo: string; segnalato: string; accediPer: string; registratiGratis: string; accedi: string
  errGen: string; inArrivo: string; foto: string; aggiungiFoto: string; caricoFoto: string; togli: string
  titolo: string; descrizione: string; localita: string; telefono: string; mostraEmail: string; chiudi: string; annulla: string
  inviaModerazione: string; modOk: string; modifica: string; ritira: string; rinnova: string; rinnovato: string
  scade: string; visite: string; pubblicatoIl: string; da: string; email: string; regalo: string; risultati: string
  stati: Opz; sicurezza: string; ritiraConf: string; valuta: string
  // annunci per tipo
  tipi: Record<TipoAnnuncio, { titolo: string; intro: string; nuovo: string; categorie: Opz }>
  unita: Opz; perUnita: Opz
  dettagli: { azienda: string; contratto: string; percentuale: string; lingue: string; offroCerco: string; condizione: string
    tipologia: string; locali: string; mq: string; ospiti: string; camere: string; servizi: string; stipendio: string }
  opzioni: { contratto: Opz; offro_cerco: Opz; condizione: Opz; tipologia: Opz }
  immTab: { vendita: string; affitto: string; vacanza: string }
  // incontri
  inc: {
    titolo: string; intro: string; accedi: string; creaProfilo: string; mioProfilo: string; nome: string; anno: string
    genere: string; cercaL: string; citta: string; cantone: string; origine: string; bio: string; interessi: string; interessiPh: string
    visibile: string; salva: string; salvatoOk: string; elimina: string; eliminaConf: string; anni: string
    etaMin: string; etaMax: string; scrivi: string; serveProfilo: string; blocca: string; bloccaConf: string
    statoInAttesa: string; statoRifiutato: string; statoApprovato: string; generi: Opz; cerca: Opz; nessuno: string
    regole: string; nascosto: string
  }
  // messaggi
  msg: { titolo: string; nessuno: string; risposta: string; bloccato: string; blocca: string; sblocca: string; segnala: string; annuncio: string; tu: string }
  // club sportivi
  club: {
    titolo: string; intro: string; proponi: string; nome: string; sportL: string; sito: string; emailL: string; descrizione: string
    iscritti: string; unisciti: string; lascia: string; propostoOk: string; nessuno: string; sport: Opz; coni: string
  }
  // account
  acc: { annunci: string; messaggi: string; membership: string; statistiche: string; stPeriodo: string; stVisto: string; stAperto: string; stScritto: string; stGiorni: string; stDove: string; stUltime: string; stScheda: string; stNessuna: string; stIgnota: string; stSenzaProfilo: string; nessunAnnuncio: string; nuovoAnnuncio: string; nota: string
    pianoGratis: string; pianoMembro: string; diventa: string; gestisci: string; nonDisponibile: string; attivato: string; vantaggi: string; membroDesc: string; gratisDesc: string }
}

const it: TestiCommunity = {
  pubblica: 'Pubblica un annuncio', cerca: 'Cerca', cercaPh: 'Cosa cerchi?', tutte: 'Tutte', categoria: 'Categoria', regione: 'Cantone o regione', paese: 'Paese',
  svizzera: 'Svizzera', italia: 'Italia', paeseCasa: 'Dove si trova la casa', avvisoCasaCH: 'Hai scelto Svizzera: qui va il paese dove si trova la casa, non quello dove vivi tu. Se la casa è in Italia scegli Italia.', prezzo: 'Prezzo', prezzoMin: 'Prezzo min', prezzoMax: 'Prezzo max', ordina: 'Ordina',
  recenti: 'Più recenti', prezzoSu: 'Prezzo crescente', prezzoGiu: 'Prezzo decrescente', nessuno: 'Nessun annuncio trovato. Prova a cambiare i filtri oppure pubblica il primo!', caricamento: 'Caricamento…', altri: 'Mostra altri',
  indietro: '← Tutti gli annunci', contatta: 'Contatta', scriviMessaggio: 'Scrivi un messaggio all\'inserzionista…', invia: 'Invia', inviato: 'Messaggio inviato. La risposta arriverà nei tuoi messaggi.', vaiMessaggi: 'Vai ai messaggi',
  segnala: 'Segnala', segnalaMotivo: 'Perché lo segnali? (truffa, contenuto offensivo, annuncio falso…)', segnalato: 'Grazie, la redazione controllerà.', accediPer: 'Accedi o registrati gratis per continuare.', registratiGratis: 'Registrati gratis', accedi: 'Accedi',
  errGen: 'Qualcosa non ha funzionato, riprova.', inArrivo: 'Il servizio sarà attivo a breve. Registrati: ti avvisiamo quando parte.', foto: 'Foto', aggiungiFoto: 'Aggiungi foto', caricoFoto: 'Carico la foto…', togli: 'Togli',
  titolo: 'Titolo', descrizione: 'Descrizione', localita: 'Località', telefono: 'Telefono (facoltativo)', mostraEmail: 'Mostra la mia email nell\'annuncio', chiudi: 'Chiudi', annulla: 'Annulla',
  inviaModerazione: 'Invia l\'annuncio', modOk: 'Grazie! L\'annuncio è in revisione: lo pubblichiamo appena la redazione lo approva. Lo trovi nel tuo account.', modifica: 'Modifica', ritira: 'Ritira', rinnova: 'Rinnova 60 giorni', rinnovato: 'Rinnovato.',
  scade: 'Scade il', visite: 'visite', pubblicatoIl: 'Pubblicato il', da: 'di', email: 'Email', regalo: 'In regalo', risultati: 'annunci',
  stati: { in_attesa: 'In revisione', pubblicato: 'Online', rifiutato: 'Non approvato', scaduto: 'Scaduto', ritirato: 'Ritirato' },
  sicurezza: 'Consiglio: non pagare mai in anticipo senza aver visto l\'oggetto o la casa. Nessuno di tuttoItalia ti chiederà mai dati bancari.',
  ritiraConf: 'Vuoi ritirare questo annuncio? Non sarà più visibile.', valuta: 'Valuta',
  tipi: {
    lavoro: { titolo: 'Cerco lavoro', intro: 'Italiani in Svizzera che cercano lavoro. Se hai un locale o un\'azienda scrivi direttamente alla persona: il contatto resta privato.', nuovo: 'Pubblica il tuo annuncio',
      categorie: { ristorazione: 'Ristorazione', edilizia: 'Edilizia', ufficio: 'Ufficio e amministrazione', sanita: 'Sanità e cura', vendita: 'Vendita', pulizie: 'Pulizie', trasporti: 'Trasporti e logistica', informatica: 'Informatica', insegnamento: 'Insegnamento', artigianato: 'Artigianato', altro: 'Altro' } },
    mercatino: { titolo: 'Mercatino', intro: 'Compra e vendi tra italiani in Svizzera: dalla Vespa alla macchina del caffè.', nuovo: 'Vendi un oggetto',
      categorie: { casa: 'Casa e arredamento', elettronica: 'Elettronica', veicoli: 'Veicoli e moto', abbigliamento: 'Abbigliamento', sport: 'Sport e tempo libero', bambini: 'Bambini', libri: 'Libri', musica: 'Musica', altro: 'Altro' } },
    immobiliare: { titolo: 'Immobiliare', intro: 'Case in Italia e in Svizzera da vendere o affittare, proposte da italiani per italiani.', nuovo: 'Pubblica un immobile',
      categorie: { vendita: 'In vendita', affitto: 'In affitto' } },
    casa_vacanza: { titolo: 'Case vacanza', intro: 'Case per le vacanze in Italia offerte da italiani che vivono in Svizzera.', nuovo: 'Proponi una casa vacanza',
      categorie: { mare: 'Mare', montagna: 'Montagna', lago: 'Lago', campagna: 'Campagna', citta: 'Città' } },
  },
  unita: { mese: 'al mese', ora: 'all\'ora', anno: 'all\'anno', totale: 'totale', notte: 'a notte', settimana: 'a settimana' },
  perUnita: { mese: '/ mese', ora: '/ ora', anno: '/ anno', notte: '/ notte', settimana: '/ settimana' },
  dettagli: { azienda: 'Azienda', contratto: 'Contratto', percentuale: 'Grado di occupazione (es. 80-100%)', lingue: 'Lingue parlate', offroCerco: 'Tipo', condizione: 'Condizione',
    tipologia: 'Tipologia', locali: 'Locali', mq: 'Superficie (m²)', ospiti: 'Ospiti', camere: 'Camere', servizi: 'Servizi (piscina, wifi, parcheggio…)', stipendio: 'Stipendio' },
  opzioni: {
    contratto: { tempo_pieno: 'Tempo pieno', part_time: 'Part time', temporaneo: 'Temporaneo', stage: 'Stage', freelance: 'Freelance' },
    offro_cerco: { offro: 'Offro lavoro', cerco: 'Cerco lavoro' },
    condizione: { nuovo: 'Nuovo', come_nuovo: 'Come nuovo', buono: 'Buono', usato: 'Usato' },
    tipologia: { appartamento: 'Appartamento', casa: 'Casa', villa: 'Villa', rustico: 'Rustico', terreno: 'Terreno', locale: 'Locale commerciale', trullo: 'Trullo', camera: 'Camera' },
  },
  immTab: { vendita: 'In vendita', affitto: 'In affitto', vacanza: 'Case vacanza' },
  inc: {
    titolo: 'Incontri', intro: 'Conosci italiane e italiani che vivono in Svizzera. Stessa lingua, stessa cultura, stesso cuore.', accedi: 'I profili sono visibili solo ai membri registrati. Registrati gratis per vederli e crea il tuo profilo.',
    creaProfilo: 'Crea il tuo profilo', mioProfilo: 'Il mio profilo', nome: 'Nome da mostrare', anno: 'Anno di nascita', genere: 'Sono', cercaL: 'Cerco', citta: 'Città', cantone: 'Cantone', origine: 'Regione italiana di origine',
    bio: 'Raccontati in poche righe', interessi: 'Interessi', interessiPh: 'cucina, calcio, montagna…', visibile: 'Profilo visibile agli altri membri', salva: 'Salva e invia in revisione', salvatoOk: 'Profilo salvato: la redazione lo controlla prima di mostrarlo.',
    elimina: 'Elimina il profilo', eliminaConf: 'Eliminare il tuo profilo incontri?', anni: 'anni', etaMin: 'Età da', etaMax: 'a', scrivi: 'Scrivi',
    serveProfilo: 'Per scrivere ai profili serve il tuo profilo approvato.', blocca: 'Blocca', bloccaConf: 'Bloccare questo membro? Non potrà più scriverti né vedere il tuo profilo.',
    statoInAttesa: 'Il tuo profilo è in revisione: sarà visibile appena approvato.', statoRifiutato: 'Il tuo profilo non è stato approvato. Correggilo e salvalo di nuovo.', statoApprovato: 'Il tuo profilo è online.',
    generi: { donna: 'Donna', uomo: 'Uomo', altro: 'Altro' }, cerca: { donna: 'Donne', uomo: 'Uomini', tutti: 'Tutti' }, nessuno: 'Nessun profilo trovato con questi filtri.',
    regole: 'Solo maggiorenni. Niente dati di contatto nel profilo: usa i messaggi. Ogni profilo viene controllato dalla redazione.', nascosto: 'Nascosto',
  },
  msg: { titolo: 'Messaggi', nessuno: 'Nessun messaggio. Quando contatti un annuncio o un profilo, la conversazione compare qui.', risposta: 'Scrivi una risposta…', bloccato: 'Hai bloccato questo membro.', blocca: 'Blocca', sblocca: 'Sblocca', segnala: 'Segnala', annuncio: 'Annuncio', tu: 'Tu' },
  club: {
    titolo: 'Sport e CONI', intro: 'Trova la squadra, il club o il gruppo sportivo italofono vicino a te, in collaborazione con il CONI Svizzera.', proponi: 'Proponi un club',
    nome: 'Nome del club', sportL: 'Sport', sito: 'Sito web', emailL: 'Email di contatto', descrizione: 'Descrizione', iscritti: 'membri', unisciti: 'Unisciti', lascia: 'Lascia',
    propostoOk: 'Grazie! La redazione verifica il club e lo pubblica.', nessuno: 'Nessun club ancora in questa zona. Proponi il tuo!',
    sport: { calcio: 'Calcio', bocce: 'Bocce', ciclismo: 'Ciclismo', corsa: 'Corsa', tennis: 'Tennis', pallavolo: 'Pallavolo', basket: 'Basket', nuoto: 'Nuoto', sci: 'Sci', escursionismo: 'Escursionismo', arti_marziali: 'Arti marziali', altro: 'Altro' },
    coni: 'In collaborazione con il CONI Svizzera',
  },
  acc: {
    annunci: 'I miei annunci', messaggi: 'Messaggi', membership: 'Membership', nessunAnnuncio: 'Non hai ancora pubblicato annunci.', nuovoAnnuncio: 'Pubblica un annuncio', nota: 'Nota della redazione',
    statistiche: 'Statistiche incontri', stPeriodo: 'Ultimi 30 giorni', stVisto: 'persone hanno visto il tuo profilo', stAperto: 'hanno aperto la scheda', stScritto: 'ti hanno scritto', stGiorni: 'Giorno per giorno', stDove: 'Da dove', stUltime: 'Ultime visite', stScheda: 'scheda aperta', stNessuna: 'Ancora nessuna visita.', stIgnota: 'Provenienza non indicata', stSenzaProfilo: 'Non hai ancora un profilo incontri.',
    pianoGratis: 'Piano gratuito', pianoMembro: 'Sei Membro', diventa: 'Diventa Membro: primo mese a CHF 1', gestisci: 'Gestisci l\'abbonamento', nonDisponibile: 'Il piano Membro sarà disponibile a breve.', attivato: 'Benvenuto tra i Membri!',
    vantaggi: 'Vedi tutti i vantaggi', membroDesc: 'Nessuna pubblicità, piano alimentare completo e tessera Membro digitale.', gratisDesc: 'Hai accesso a tutti i servizi gratuiti della community.',
  },
}

const de: TestiCommunity = {
  pubblica: 'Inserat aufgeben', cerca: 'Suchen', cercaPh: 'Was suchst du?', tutte: 'Alle', categoria: 'Kategorie', regione: 'Kanton oder Region', paese: 'Land',
  svizzera: 'Schweiz', italia: 'Italien', paeseCasa: 'Wo steht das Haus', avvisoCasaCH: 'Du hast Schweiz gewählt: hier gehört das Land hin, in dem das Haus steht, nicht dein Wohnort. Steht das Haus in Italien, wähle Italien.', prezzo: 'Preis', prezzoMin: 'Preis min', prezzoMax: 'Preis max', ordina: 'Sortieren',
  recenti: 'Neueste', prezzoSu: 'Preis aufsteigend', prezzoGiu: 'Preis absteigend', nessuno: 'Keine Inserate gefunden. Ändere die Filter oder gib das erste auf!', caricamento: 'Wird geladen…', altri: 'Mehr anzeigen',
  indietro: '← Alle Inserate', contatta: 'Kontaktieren', scriviMessaggio: 'Schreib dem Inserenten eine Nachricht…', invia: 'Senden', inviato: 'Nachricht gesendet. Die Antwort erscheint in deinen Nachrichten.', vaiMessaggi: 'Zu den Nachrichten',
  segnala: 'Melden', segnalaMotivo: 'Warum meldest du es? (Betrug, beleidigender Inhalt, falsches Inserat…)', segnalato: 'Danke, die Redaktion prüft es.', accediPer: 'Melde dich an oder registriere dich kostenlos, um fortzufahren.', registratiGratis: 'Kostenlos registrieren', accedi: 'Anmelden',
  errGen: 'Etwas ist schiefgelaufen, versuch es erneut.', inArrivo: 'Der Dienst startet in Kürze. Registriere dich: wir informieren dich zum Start.', foto: 'Fotos', aggiungiFoto: 'Foto hinzufügen', caricoFoto: 'Foto wird hochgeladen…', togli: 'Entfernen',
  titolo: 'Titel', descrizione: 'Beschreibung', localita: 'Ort', telefono: 'Telefon (optional)', mostraEmail: 'Meine E-Mail im Inserat anzeigen', chiudi: 'Schliessen', annulla: 'Abbrechen',
  inviaModerazione: 'Inserat senden', modOk: 'Danke! Das Inserat wird geprüft und veröffentlicht, sobald die Redaktion es freigibt. Du findest es in deinem Konto.', modifica: 'Bearbeiten', ritira: 'Zurückziehen', rinnova: 'Um 60 Tage verlängern', rinnovato: 'Verlängert.',
  scade: 'Läuft ab am', visite: 'Aufrufe', pubblicatoIl: 'Veröffentlicht am', da: 'von', email: 'E-Mail', regalo: 'Zu verschenken', risultati: 'Inserate',
  stati: { in_attesa: 'In Prüfung', pubblicato: 'Online', rifiutato: 'Nicht freigegeben', scaduto: 'Abgelaufen', ritirato: 'Zurückgezogen' },
  sicurezza: 'Tipp: Zahle nie im Voraus, ohne den Gegenstand oder die Wohnung gesehen zu haben. Niemand von tuttoItalia fragt dich nach Bankdaten.',
  ritiraConf: 'Dieses Inserat zurückziehen? Es ist dann nicht mehr sichtbar.', valuta: 'Währung',
  tipi: {
    lavoro: { titolo: 'Suche Stelle', intro: 'Italienischsprachige in der Schweiz, die eine Stelle suchen. Haben Sie einen Betrieb? Schreiben Sie der Person direkt: der Kontakt bleibt privat.', nuovo: 'Inserat veröffentlichen',
      categorie: { ristorazione: 'Gastronomie', edilizia: 'Bau', ufficio: 'Büro und Verwaltung', sanita: 'Gesundheit und Pflege', vendita: 'Verkauf', pulizie: 'Reinigung', trasporti: 'Transport und Logistik', informatica: 'Informatik', insegnamento: 'Unterricht', artigianato: 'Handwerk', altro: 'Anderes' } },
    mercatino: { titolo: 'Marktplatz', intro: 'Kaufen und verkaufen unter Italienern in der Schweiz: von der Vespa bis zur Kaffeemaschine.', nuovo: 'Etwas verkaufen',
      categorie: { casa: 'Haus und Einrichtung', elettronica: 'Elektronik', veicoli: 'Fahrzeuge und Motorräder', abbigliamento: 'Kleidung', sport: 'Sport und Freizeit', bambini: 'Kinder', libri: 'Bücher', musica: 'Musik', altro: 'Anderes' } },
    immobiliare: { titolo: 'Immobilien', intro: 'Häuser in Italien und der Schweiz zum Kaufen oder Mieten, von Italienern für Italiener.', nuovo: 'Immobilie inserieren',
      categorie: { vendita: 'Zu verkaufen', affitto: 'Zu vermieten' } },
    casa_vacanza: { titolo: 'Ferienhäuser', intro: 'Ferienhäuser in Italien, angeboten von Italienern, die in der Schweiz leben.', nuovo: 'Ferienhaus anbieten',
      categorie: { mare: 'Meer', montagna: 'Berge', lago: 'See', campagna: 'Land', citta: 'Stadt' } },
  },
  unita: { mese: 'pro Monat', ora: 'pro Stunde', anno: 'pro Jahr', totale: 'gesamt', notte: 'pro Nacht', settimana: 'pro Woche' },
  perUnita: { mese: '/ Monat', ora: '/ Std.', anno: '/ Jahr', notte: '/ Nacht', settimana: '/ Woche' },
  dettagli: { azienda: 'Unternehmen', contratto: 'Anstellung', percentuale: 'Pensum (z.B. 80-100%)', lingue: 'Sprachen', offroCerco: 'Art', condizione: 'Zustand',
    tipologia: 'Objektart', locali: 'Zimmer', mq: 'Fläche (m²)', ospiti: 'Gäste', camere: 'Schlafzimmer', servizi: 'Ausstattung (Pool, WLAN, Parkplatz…)', stipendio: 'Lohn' },
  opzioni: {
    contratto: { tempo_pieno: 'Vollzeit', part_time: 'Teilzeit', temporaneo: 'Temporär', stage: 'Praktikum', freelance: 'Freelance' },
    offro_cerco: { offro: 'Biete Stelle', cerco: 'Suche Stelle' },
    condizione: { nuovo: 'Neu', come_nuovo: 'Wie neu', buono: 'Gut', usato: 'Gebraucht' },
    tipologia: { appartamento: 'Wohnung', casa: 'Haus', villa: 'Villa', rustico: 'Rustico', terreno: 'Grundstück', locale: 'Gewerberaum', trullo: 'Trullo', camera: 'Zimmer' },
  },
  immTab: { vendita: 'Zu verkaufen', affitto: 'Zu vermieten', vacanza: 'Ferienhäuser' },
  inc: {
    titolo: 'Kontakte', intro: 'Lerne Italienerinnen und Italiener kennen, die in der Schweiz leben. Gleiche Sprache, gleiche Kultur.', accedi: 'Die Profile sind nur für registrierte Mitglieder sichtbar. Registriere dich kostenlos und erstelle dein Profil.',
    creaProfilo: 'Profil erstellen', mioProfilo: 'Mein Profil', nome: 'Angezeigter Name', anno: 'Geburtsjahr', genere: 'Ich bin', cercaL: 'Ich suche', citta: 'Stadt', cantone: 'Kanton', origine: 'Italienische Herkunftsregion',
    bio: 'Erzähl kurz etwas über dich', interessi: 'Interessen', interessiPh: 'Kochen, Fussball, Berge…', visibile: 'Profil für andere Mitglieder sichtbar', salva: 'Speichern und zur Prüfung senden', salvatoOk: 'Profil gespeichert: die Redaktion prüft es vor der Veröffentlichung.',
    elimina: 'Profil löschen', eliminaConf: 'Dein Kontaktprofil löschen?', anni: 'Jahre', etaMin: 'Alter von', etaMax: 'bis', scrivi: 'Schreiben',
    serveProfilo: 'Um Profile anzuschreiben, brauchst du ein freigegebenes Profil.', blocca: 'Blockieren', bloccaConf: 'Dieses Mitglied blockieren? Es kann dir nicht mehr schreiben und dein Profil nicht sehen.',
    statoInAttesa: 'Dein Profil wird geprüft und ist nach der Freigabe sichtbar.', statoRifiutato: 'Dein Profil wurde nicht freigegeben. Korrigiere es und speichere es erneut.', statoApprovato: 'Dein Profil ist online.',
    generi: { donna: 'Frau', uomo: 'Mann', altro: 'Divers' }, cerca: { donna: 'Frauen', uomo: 'Männer', tutti: 'Alle' }, nessuno: 'Keine Profile mit diesen Filtern gefunden.',
    regole: 'Nur ab 18 Jahren. Keine Kontaktdaten im Profil: nutze die Nachrichten. Jedes Profil wird von der Redaktion geprüft.', nascosto: 'Verborgen',
  },
  msg: { titolo: 'Nachrichten', nessuno: 'Keine Nachrichten. Wenn du ein Inserat oder Profil kontaktierst, erscheint die Unterhaltung hier.', risposta: 'Antwort schreiben…', bloccato: 'Du hast dieses Mitglied blockiert.', blocca: 'Blockieren', sblocca: 'Freigeben', segnala: 'Melden', annuncio: 'Inserat', tu: 'Du' },
  club: {
    titolo: 'Sport und CONI', intro: 'Finde die italienischsprachige Mannschaft, den Club oder die Sportgruppe in deiner Nähe, zusammen mit CONI Schweiz.', proponi: 'Club vorschlagen',
    nome: 'Name des Clubs', sportL: 'Sportart', sito: 'Website', emailL: 'Kontakt-E-Mail', descrizione: 'Beschreibung', iscritti: 'Mitglieder', unisciti: 'Beitreten', lascia: 'Verlassen',
    propostoOk: 'Danke! Die Redaktion prüft den Club und veröffentlicht ihn.', nessuno: 'Noch kein Club in dieser Region. Schlag deinen vor!',
    sport: { calcio: 'Fussball', bocce: 'Boccia', ciclismo: 'Radsport', corsa: 'Laufen', tennis: 'Tennis', pallavolo: 'Volleyball', basket: 'Basketball', nuoto: 'Schwimmen', sci: 'Ski', escursionismo: 'Wandern', arti_marziali: 'Kampfsport', altro: 'Andere' },
    coni: 'In Zusammenarbeit mit CONI Schweiz',
  },
  acc: {
    annunci: 'Meine Inserate', messaggi: 'Nachrichten', membership: 'Mitgliedschaft', nessunAnnuncio: 'Du hast noch keine Inserate aufgegeben.', nuovoAnnuncio: 'Inserat aufgeben', nota: 'Hinweis der Redaktion',
    statistiche: 'Kontakte: Statistik', stPeriodo: 'Letzte 30 Tage', stVisto: 'Personen haben dein Profil gesehen', stAperto: 'haben das Profil geöffnet', stScritto: 'haben dir geschrieben', stGiorni: 'Tag für Tag', stDove: 'Woher', stUltime: 'Letzte Besuche', stScheda: 'Profil geöffnet', stNessuna: 'Noch keine Besuche.', stIgnota: 'Herkunft nicht angegeben', stSenzaProfilo: 'Du hast noch kein Kontaktprofil.',
    pianoGratis: 'Kostenloser Plan', pianoMembro: 'Du bist Mitglied', diventa: 'Mitglied werden: erster Monat für CHF 1', gestisci: 'Abo verwalten', nonDisponibile: 'Die Mitgliedschaft ist bald verfügbar.', attivato: 'Willkommen als Mitglied!',
    vantaggi: 'Alle Vorteile ansehen', membroDesc: 'Keine Werbung, vollständiger Ernährungsplan und digitale Mitgliederkarte.', gratisDesc: 'Du hast Zugang zu allen kostenlosen Diensten der Community.',
  },
}

const fr: TestiCommunity = {
  pubblica: 'Publier une annonce', cerca: 'Rechercher', cercaPh: 'Que cherchez-vous ?', tutte: 'Toutes', categoria: 'Catégorie', regione: 'Canton ou région', paese: 'Pays',
  svizzera: 'Suisse', italia: 'Italie', paeseCasa: 'Où se trouve la maison', avvisoCasaCH: 'Vous avez choisi Suisse : indiquez le pays où se trouve la maison, pas celui où vous habitez. Si la maison est en Italie, choisissez Italie.', prezzo: 'Prix', prezzoMin: 'Prix min', prezzoMax: 'Prix max', ordina: 'Trier',
  recenti: 'Plus récentes', prezzoSu: 'Prix croissant', prezzoGiu: 'Prix décroissant', nessuno: 'Aucune annonce trouvée. Modifiez les filtres ou publiez la première !', caricamento: 'Chargement…', altri: 'Afficher plus',
  indietro: '← Toutes les annonces', contatta: 'Contacter', scriviMessaggio: 'Écrivez un message à l\'annonceur…', invia: 'Envoyer', inviato: 'Message envoyé. La réponse arrivera dans vos messages.', vaiMessaggi: 'Aller aux messages',
  segnala: 'Signaler', segnalaMotivo: 'Pourquoi signalez-vous ? (arnaque, contenu offensant, fausse annonce…)', segnalato: 'Merci, la rédaction va vérifier.', accediPer: 'Connectez-vous ou inscrivez-vous gratuitement pour continuer.', registratiGratis: 'Inscription gratuite', accedi: 'Se connecter',
  errGen: 'Une erreur s\'est produite, réessayez.', inArrivo: 'Le service sera bientôt actif. Inscrivez-vous : nous vous prévenons au lancement.', foto: 'Photos', aggiungiFoto: 'Ajouter une photo', caricoFoto: 'Envoi de la photo…', togli: 'Retirer',
  titolo: 'Titre', descrizione: 'Description', localita: 'Localité', telefono: 'Téléphone (facultatif)', mostraEmail: 'Afficher mon e-mail dans l\'annonce', chiudi: 'Fermer', annulla: 'Annuler',
  inviaModerazione: 'Envoyer l\'annonce', modOk: 'Merci ! L\'annonce est en cours de vérification : elle sera publiée dès que la rédaction l\'aura approuvée. Vous la retrouvez dans votre compte.', modifica: 'Modifier', ritira: 'Retirer', rinnova: 'Prolonger de 60 jours', rinnovato: 'Prolongée.',
  scade: 'Expire le', visite: 'vues', pubblicatoIl: 'Publiée le', da: 'de', email: 'E-mail', regalo: 'À donner', risultati: 'annonces',
  stati: { in_attesa: 'En vérification', pubblicato: 'En ligne', rifiutato: 'Non approuvée', scaduto: 'Expirée', ritirato: 'Retirée' },
  sicurezza: 'Conseil : ne payez jamais à l\'avance sans avoir vu l\'objet ou le logement. Personne de tuttoItalia ne vous demandera vos coordonnées bancaires.',
  ritiraConf: 'Retirer cette annonce ? Elle ne sera plus visible.', valuta: 'Devise',
  tipi: {
    lavoro: { titolo: 'Je cherche un emploi', intro: 'Des italophones en Suisse qui cherchent un emploi. Vous avez un établissement ? Écrivez directement à la personne : le contact reste privé.', nuovo: 'Publier votre annonce',
      categorie: { ristorazione: 'Restauration', edilizia: 'Construction', ufficio: 'Bureau et administration', sanita: 'Santé et soins', vendita: 'Vente', pulizie: 'Nettoyage', trasporti: 'Transport et logistique', informatica: 'Informatique', insegnamento: 'Enseignement', artigianato: 'Artisanat', altro: 'Autre' } },
    mercatino: { titolo: 'Petites annonces', intro: 'Achetez et vendez entre Italiens en Suisse : de la Vespa à la machine à café.', nuovo: 'Vendre un objet',
      categorie: { casa: 'Maison et mobilier', elettronica: 'Électronique', veicoli: 'Véhicules et motos', abbigliamento: 'Vêtements', sport: 'Sport et loisirs', bambini: 'Enfants', libri: 'Livres', musica: 'Musique', altro: 'Autre' } },
    immobiliare: { titolo: 'Immobilier', intro: 'Maisons en Italie et en Suisse à vendre ou à louer, proposées par des Italiens pour des Italiens.', nuovo: 'Publier un bien',
      categorie: { vendita: 'À vendre', affitto: 'À louer' } },
    casa_vacanza: { titolo: 'Locations de vacances', intro: 'Maisons de vacances en Italie proposées par des Italiens qui vivent en Suisse.', nuovo: 'Proposer une location',
      categorie: { mare: 'Mer', montagna: 'Montagne', lago: 'Lac', campagna: 'Campagne', citta: 'Ville' } },
  },
  unita: { mese: 'par mois', ora: 'de l\'heure', anno: 'par an', totale: 'total', notte: 'par nuit', settimana: 'par semaine' },
  perUnita: { mese: '/ mois', ora: '/ heure', anno: '/ an', notte: '/ nuit', settimana: '/ semaine' },
  dettagli: { azienda: 'Entreprise', contratto: 'Contrat', percentuale: 'Taux d\'activité (ex. 80-100%)', lingue: 'Langues parlées', offroCerco: 'Type', condizione: 'État',
    tipologia: 'Type de bien', locali: 'Pièces', mq: 'Surface (m²)', ospiti: 'Personnes', camere: 'Chambres', servizi: 'Équipements (piscine, wifi, parking…)', stipendio: 'Salaire' },
  opzioni: {
    contratto: { tempo_pieno: 'Temps plein', part_time: 'Temps partiel', temporaneo: 'Temporaire', stage: 'Stage', freelance: 'Indépendant' },
    offro_cerco: { offro: 'J\'offre un emploi', cerco: 'Je cherche un emploi' },
    condizione: { nuovo: 'Neuf', come_nuovo: 'Comme neuf', buono: 'Bon état', usato: 'Usagé' },
    tipologia: { appartamento: 'Appartement', casa: 'Maison', villa: 'Villa', rustico: 'Rustico', terreno: 'Terrain', locale: 'Local commercial', trullo: 'Trullo', camera: 'Chambre' },
  },
  immTab: { vendita: 'À vendre', affitto: 'À louer', vacanza: 'Vacances' },
  inc: {
    titolo: 'Rencontres', intro: 'Rencontrez des Italiennes et des Italiens qui vivent en Suisse. Même langue, même culture.', accedi: 'Les profils sont visibles uniquement par les membres inscrits. Inscrivez-vous gratuitement et créez votre profil.',
    creaProfilo: 'Créer mon profil', mioProfilo: 'Mon profil', nome: 'Nom affiché', anno: 'Année de naissance', genere: 'Je suis', cercaL: 'Je cherche', citta: 'Ville', cantone: 'Canton', origine: 'Région italienne d\'origine',
    bio: 'Présentez-vous en quelques lignes', interessi: 'Centres d\'intérêt', interessiPh: 'cuisine, football, montagne…', visibile: 'Profil visible par les autres membres', salva: 'Enregistrer et envoyer', salvatoOk: 'Profil enregistré : la rédaction le vérifie avant de l\'afficher.',
    elimina: 'Supprimer le profil', eliminaConf: 'Supprimer votre profil rencontres ?', anni: 'ans', etaMin: 'Âge de', etaMax: 'à', scrivi: 'Écrire',
    serveProfilo: 'Pour écrire aux profils, votre profil doit être approuvé.', blocca: 'Bloquer', bloccaConf: 'Bloquer ce membre ? Il ne pourra plus vous écrire ni voir votre profil.',
    statoInAttesa: 'Votre profil est en vérification : il sera visible dès son approbation.', statoRifiutato: 'Votre profil n\'a pas été approuvé. Corrigez-le et enregistrez-le à nouveau.', statoApprovato: 'Votre profil est en ligne.',
    generi: { donna: 'Femme', uomo: 'Homme', altro: 'Autre' }, cerca: { donna: 'Femmes', uomo: 'Hommes', tutti: 'Tous' }, nessuno: 'Aucun profil trouvé avec ces filtres.',
    regole: 'Réservé aux majeurs. Pas de coordonnées dans le profil : utilisez les messages. Chaque profil est vérifié par la rédaction.', nascosto: 'Masqué',
  },
  msg: { titolo: 'Messages', nessuno: 'Aucun message. Quand vous contactez une annonce ou un profil, la conversation apparaît ici.', risposta: 'Écrire une réponse…', bloccato: 'Vous avez bloqué ce membre.', blocca: 'Bloquer', sblocca: 'Débloquer', segnala: 'Signaler', annuncio: 'Annonce', tu: 'Vous' },
  club: {
    titolo: 'Sport et CONI', intro: 'Trouvez l\'équipe, le club ou le groupe sportif italophone près de chez vous, avec le CONI Suisse.', proponi: 'Proposer un club',
    nome: 'Nom du club', sportL: 'Sport', sito: 'Site web', emailL: 'E-mail de contact', descrizione: 'Description', iscritti: 'membres', unisciti: 'Rejoindre', lascia: 'Quitter',
    propostoOk: 'Merci ! La rédaction vérifie le club et le publie.', nessuno: 'Pas encore de club dans cette région. Proposez le vôtre !',
    sport: { calcio: 'Football', bocce: 'Pétanque', ciclismo: 'Cyclisme', corsa: 'Course à pied', tennis: 'Tennis', pallavolo: 'Volley-ball', basket: 'Basket', nuoto: 'Natation', sci: 'Ski', escursionismo: 'Randonnée', arti_marziali: 'Arts martiaux', altro: 'Autre' },
    coni: 'En collaboration avec le CONI Suisse',
  },
  acc: {
    annunci: 'Mes annonces', messaggi: 'Messages', membership: 'Adhésion', nessunAnnuncio: 'Vous n\'avez encore publié aucune annonce.', nuovoAnnuncio: 'Publier une annonce', nota: 'Note de la rédaction',
    statistiche: 'Statistiques rencontres', stPeriodo: '30 derniers jours', stVisto: 'personnes ont vu votre profil', stAperto: 'ont ouvert la fiche', stScritto: 'vous ont écrit', stGiorni: 'Jour après jour', stDove: 'Provenance', stUltime: 'Dernières visites', stScheda: 'fiche ouverte', stNessuna: 'Aucune visite pour le moment.', stIgnota: 'Provenance non indiquée', stSenzaProfilo: 'Vous n\'avez pas encore de profil rencontres.',
    pianoGratis: 'Offre gratuite', pianoMembro: 'Vous êtes Membre', diventa: 'Devenir Membre: premier mois à CHF 1', gestisci: 'Gérer l\'abonnement', nonDisponibile: 'L\'adhésion Membre sera bientôt disponible.', attivato: 'Bienvenue parmi les Membres !',
    vantaggi: 'Voir tous les avantages', membroDesc: 'Aucune publicité, plan alimentaire complet et carte de Membre numérique.', gratisDesc: 'Vous avez accès à tous les services gratuits de la communauté.',
  },
}

const en: TestiCommunity = {
  pubblica: 'Post a listing', cerca: 'Search', cercaPh: 'What are you looking for?', tutte: 'All', categoria: 'Category', regione: 'Canton or region', paese: 'Country',
  svizzera: 'Switzerland', italia: 'Italy', paeseCasa: 'Where is the house', avvisoCasaCH: 'You chose Switzerland: enter the country where the house is, not where you live. If the house is in Italy, choose Italy.', prezzo: 'Price', prezzoMin: 'Min price', prezzoMax: 'Max price', ordina: 'Sort',
  recenti: 'Newest', prezzoSu: 'Price low to high', prezzoGiu: 'Price high to low', nessuno: 'No listings found. Try other filters or post the first one!', caricamento: 'Loading…', altri: 'Show more',
  indietro: '← All listings', contatta: 'Contact', scriviMessaggio: 'Write a message to the advertiser…', invia: 'Send', inviato: 'Message sent. The reply will arrive in your messages.', vaiMessaggi: 'Go to messages',
  segnala: 'Report', segnalaMotivo: 'Why are you reporting it? (scam, offensive content, fake listing…)', segnalato: 'Thanks, the editorial team will check.', accediPer: 'Sign in or register for free to continue.', registratiGratis: 'Register for free', accedi: 'Sign in',
  errGen: 'Something went wrong, please try again.', inArrivo: 'This service will be live soon. Register and we will let you know.', foto: 'Photos', aggiungiFoto: 'Add photo', caricoFoto: 'Uploading photo…', togli: 'Remove',
  titolo: 'Title', descrizione: 'Description', localita: 'Location', telefono: 'Phone (optional)', mostraEmail: 'Show my email in the listing', chiudi: 'Close', annulla: 'Cancel',
  inviaModerazione: 'Send listing', modOk: 'Thanks! Your listing is being reviewed and will go live once the editorial team approves it. You will find it in your account.', modifica: 'Edit', ritira: 'Withdraw', rinnova: 'Renew for 60 days', rinnovato: 'Renewed.',
  scade: 'Expires on', visite: 'views', pubblicatoIl: 'Posted on', da: 'by', email: 'Email', regalo: 'Free', risultati: 'listings',
  stati: { in_attesa: 'Under review', pubblicato: 'Live', rifiutato: 'Not approved', scaduto: 'Expired', ritirato: 'Withdrawn' },
  sicurezza: 'Tip: never pay in advance without seeing the item or the home. Nobody from tuttoItalia will ever ask for your bank details.',
  ritiraConf: 'Withdraw this listing? It will no longer be visible.', valuta: 'Currency',
  tipi: {
    lavoro: { titolo: 'Looking for work', intro: 'Italian speakers in Switzerland looking for a job. Run a business? Write to the person directly: the contact stays private.', nuovo: 'Post your listing',
      categorie: { ristorazione: 'Food service', edilizia: 'Construction', ufficio: 'Office and admin', sanita: 'Health and care', vendita: 'Sales', pulizie: 'Cleaning', trasporti: 'Transport and logistics', informatica: 'IT', insegnamento: 'Teaching', artigianato: 'Crafts', altro: 'Other' } },
    mercatino: { titolo: 'Marketplace', intro: 'Buy and sell among Italians in Switzerland: from a Vespa to a coffee machine.', nuovo: 'Sell an item',
      categorie: { casa: 'Home and furniture', elettronica: 'Electronics', veicoli: 'Vehicles and motorbikes', abbigliamento: 'Clothing', sport: 'Sport and leisure', bambini: 'Kids', libri: 'Books', musica: 'Music', altro: 'Other' } },
    immobiliare: { titolo: 'Property', intro: 'Homes in Italy and Switzerland for sale or rent, offered by Italians for Italians.', nuovo: 'List a property',
      categorie: { vendita: 'For sale', affitto: 'For rent' } },
    casa_vacanza: { titolo: 'Holiday homes', intro: 'Holiday homes in Italy offered by Italians living in Switzerland.', nuovo: 'Offer a holiday home',
      categorie: { mare: 'Seaside', montagna: 'Mountains', lago: 'Lake', campagna: 'Countryside', citta: 'City' } },
  },
  unita: { mese: 'per month', ora: 'per hour', anno: 'per year', totale: 'total', notte: 'per night', settimana: 'per week' },
  perUnita: { mese: '/ month', ora: '/ hour', anno: '/ year', notte: '/ night', settimana: '/ week' },
  dettagli: { azienda: 'Company', contratto: 'Contract', percentuale: 'Workload (e.g. 80-100%)', lingue: 'Languages spoken', offroCerco: 'Type', condizione: 'Condition',
    tipologia: 'Property type', locali: 'Rooms', mq: 'Size (m²)', ospiti: 'Guests', camere: 'Bedrooms', servizi: 'Amenities (pool, wifi, parking…)', stipendio: 'Salary' },
  opzioni: {
    contratto: { tempo_pieno: 'Full time', part_time: 'Part time', temporaneo: 'Temporary', stage: 'Internship', freelance: 'Freelance' },
    offro_cerco: { offro: 'Offering a job', cerco: 'Looking for a job' },
    condizione: { nuovo: 'New', come_nuovo: 'Like new', buono: 'Good', usato: 'Used' },
    tipologia: { appartamento: 'Apartment', casa: 'House', villa: 'Villa', rustico: 'Rustic house', terreno: 'Land', locale: 'Commercial space', trullo: 'Trullo', camera: 'Room' },
  },
  immTab: { vendita: 'For sale', affitto: 'For rent', vacanza: 'Holiday homes' },
  inc: {
    titolo: 'Dating', intro: 'Meet Italian women and men living in Switzerland. Same language, same culture.', accedi: 'Profiles are visible to registered members only. Register for free to see them and create your profile.',
    creaProfilo: 'Create your profile', mioProfilo: 'My profile', nome: 'Display name', anno: 'Year of birth', genere: 'I am', cercaL: 'Looking for', citta: 'City', cantone: 'Canton', origine: 'Italian region of origin',
    bio: 'Tell us about yourself in a few lines', interessi: 'Interests', interessiPh: 'cooking, football, mountains…', visibile: 'Profile visible to other members', salva: 'Save and send for review', salvatoOk: 'Profile saved: the editorial team checks it before showing it.',
    elimina: 'Delete profile', eliminaConf: 'Delete your dating profile?', anni: 'years', etaMin: 'Age from', etaMax: 'to', scrivi: 'Write',
    serveProfilo: 'To write to profiles you need an approved profile.', blocca: 'Block', bloccaConf: 'Block this member? They will no longer be able to write to you or see your profile.',
    statoInAttesa: 'Your profile is under review and will be visible once approved.', statoRifiutato: 'Your profile was not approved. Fix it and save it again.', statoApprovato: 'Your profile is live.',
    generi: { donna: 'Woman', uomo: 'Man', altro: 'Other' }, cerca: { donna: 'Women', uomo: 'Men', tutti: 'Everyone' }, nessuno: 'No profiles found with these filters.',
    regole: 'Adults only. No contact details in your profile: use messages. Every profile is checked by the editorial team.', nascosto: 'Hidden',
  },
  msg: { titolo: 'Messages', nessuno: 'No messages yet. When you contact a listing or a profile, the conversation shows up here.', risposta: 'Write a reply…', bloccato: 'You have blocked this member.', blocca: 'Block', sblocca: 'Unblock', segnala: 'Report', annuncio: 'Listing', tu: 'You' },
  club: {
    titolo: 'Sport and CONI', intro: 'Find an Italian-speaking team, club or sports group near you, together with CONI Switzerland.', proponi: 'Suggest a club',
    nome: 'Club name', sportL: 'Sport', sito: 'Website', emailL: 'Contact email', descrizione: 'Description', iscritti: 'members', unisciti: 'Join', lascia: 'Leave',
    propostoOk: 'Thanks! The editorial team will check the club and publish it.', nessuno: 'No clubs in this area yet. Suggest yours!',
    sport: { calcio: 'Football', bocce: 'Bocce', ciclismo: 'Cycling', corsa: 'Running', tennis: 'Tennis', pallavolo: 'Volleyball', basket: 'Basketball', nuoto: 'Swimming', sci: 'Skiing', escursionismo: 'Hiking', arti_marziali: 'Martial arts', altro: 'Other' },
    coni: 'In collaboration with CONI Switzerland',
  },
  acc: {
    annunci: 'My listings', messaggi: 'Messages', membership: 'Membership', nessunAnnuncio: 'You have not posted any listings yet.', nuovoAnnuncio: 'Post a listing', nota: 'Note from the editors',
    statistiche: 'Dating statistics', stPeriodo: 'Last 30 days', stVisto: 'people have seen your profile', stAperto: 'opened your profile', stScritto: 'wrote to you', stGiorni: 'Day by day', stDove: 'Where from', stUltime: 'Latest visits', stScheda: 'profile opened', stNessuna: 'No visits yet.', stIgnota: 'Location not given', stSenzaProfilo: 'You do not have a dating profile yet.',
    pianoGratis: 'Free plan', pianoMembro: 'You are a Member', diventa: 'Become a Member: first month for CHF 1', gestisci: 'Manage subscription', nonDisponibile: 'Membership will be available soon.', attivato: 'Welcome to the Members!',
    vantaggi: 'See all benefits', membroDesc: 'No ads, full meal plan and digital membership card.', gratisDesc: 'You have access to all the free community services.',
  },
}

export const TC: Record<Lang, TestiCommunity> = { it, de, fr, en }
