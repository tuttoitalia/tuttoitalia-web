'use client'

// Area membri (/account). Disegno «A + C» approvato il 20.10.2026 (tavola Artifact «Area membri
// tuttoItalia: nuovo design»): menu laterale raggruppato, Panoramica come pagina iniziale,
// sezione Account a righe come le impostazioni di Google/Apple. Le funzioni delle schede sono
// quelle di prima; ?tab=<id> apre ancora una scheda (link dalle email e dalla community).

import CampoScelta from '@/components/CampoScelta'
import '@/lib/primo-del-mese'
import MieiEventi, { ETICHETTA_MIEI_EVENTI } from '@/components/account/MieiEventi'
import FotoArtista from '@/components/account/FotoArtista'
import FotoProfilo from '@/components/account/FotoProfilo'
import Avatar from '@/components/Avatar'
import { profiloSalvato, type ProfiloMembro } from '@/lib/presenza'
import { useEffect, useState, useCallback, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath, HOME_HREF } from '@/lib/i18n'
import { salvaResidenza } from '@/lib/residenza'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { TC } from '@/lib/community-testi'
import { MieiAnnunci, Messaggi, StatisticheProfilo } from '@/components/community/AccountCommunity'
import Membership from '@/components/membership/AccountMembership'
import { MieSegnalazioni } from '@/components/SegnalaEvento'
import { TESTI_ACCESSO } from '@/components/AccessoModale'
import { apriAccesso, api } from '@/lib/community'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
type Lang = 'it' | 'de' | 'fr' | 'en'
type Tab = 'panoramica' | 'profilo' | 'salvati' | 'eventi' | 'concorsi' | 'segnalazioni' | 'newsletter' | 'annunci' | 'messaggi' | 'statistiche' | 'membership'
const TABS: Tab[] = ['panoramica', 'profilo', 'salvati', 'eventi', 'concorsi', 'segnalazioni', 'newsletter', 'annunci', 'messaggi', 'statistiche', 'membership']

type Salvato = { slug: string; titolo: string | null; url: string | null; foto: string | null; lang: string | null; salvato_at: string }
type Partecipazione = { concorso: string; evento: string | null; esito: string; premio: string | null; data: string; foto?: string | null }
type Prefs = { newsletter: boolean; avvisi_politici: boolean; avvisi_tipi?: TipoAvviso[]; regione?: string; comune: string; lingua: string; cap?: string; cantone?: string }

// Avvisi elezioni per tipo (Cirano, 06.11.2026): il membro sceglie per quali elezioni essere avvisato
// e la regione d'origine. Stessa lista nel gestionale (tuttoitalia-platform, src/lib/avvisi-elezioni.ts).
const TIPI_AVVISO = ['politiche', 'referendum', 'europee', 'regionali', 'comunali', 'comites'] as const
type TipoAvviso = typeof TIPI_AVVISO[number]
// all'accensione: le elezioni che si votano dalla Svizzera per corrispondenza
const TIPI_PREDEFINITI: TipoAvviso[] = ['politiche', 'referendum', 'europee']
const REGIONI_IT = ['Abruzzo', 'Basilicata', 'Calabria', 'Campania', 'Emilia-Romagna', 'Friuli-Venezia Giulia', 'Lazio',
  'Liguria', 'Lombardia', 'Marche', 'Molise', 'Piemonte', 'Puglia', 'Sardegna', 'Sicilia', 'Toscana',
  'Trentino-Alto Adige', 'Umbria', "Valle d'Aosta", 'Veneto']
const AVV: Record<Lang, { scegli: string; tipi: Record<TipoAvviso, string>; regione: string; regioneNo: string; nota: string; nessuno: string }> = {
  it: {
    scegli: 'Per quali elezioni vuoi essere avvisato?',
    tipi: { politiche: 'Elezioni politiche (Camera e Senato)', referendum: 'Referendum nazionali', europee: 'Elezioni europee', regionali: 'Elezioni regionali', comunali: 'Elezioni comunali', comites: 'Elezioni Comites' },
    regione: 'Regione di origine', regioneNo: 'Scegli la regione',
    nota: 'Politiche, europee e referendum si votano dalla Svizzera per corrispondenza. Per regionali e comunali bisogna rientrare a votare nel comune di iscrizione elettorale.',
    nessuno: 'Scegli almeno un tipo di elezione.',
  },
  de: {
    scegli: 'Für welche Wahlen möchtest du benachrichtigt werden?',
    tipi: { politiche: 'Parlamentswahlen (Abgeordnetenkammer und Senat)', referendum: 'Nationale Referenden', europee: 'Europawahlen', regionali: 'Regionalwahlen', comunali: 'Gemeindewahlen', comites: 'Comites-Wahlen' },
    regione: 'Herkunftsregion', regioneNo: 'Region wählen',
    nota: 'Parlaments- und Europawahlen sowie Referenden werden aus der Schweiz brieflich gewählt. Für Regional- und Gemeindewahlen muss man in der Wahlgemeinde in Italien wählen.',
    nessuno: 'Wähle mindestens eine Art von Wahl.',
  },
  fr: {
    scegli: 'Pour quelles élections voulez-vous être averti ?',
    tipi: { politiche: 'Élections législatives (Chambre et Sénat)', referendum: 'Référendums nationaux', europee: 'Élections européennes', regionali: 'Élections régionales', comunali: 'Élections municipales', comites: 'Élections Comites' },
    regione: "Région d'origine", regioneNo: 'Choisir la région',
    nota: 'Législatives, européennes et référendums se votent depuis la Suisse par correspondance. Pour les régionales et municipales, il faut voter dans sa commune en Italie.',
    nessuno: "Choisissez au moins un type d'élection.",
  },
  en: {
    scegli: 'Which elections do you want to be alerted about?',
    tipi: { politiche: 'General elections (Chamber and Senate)', referendum: 'National referendums', europee: 'European elections', regionali: 'Regional elections', comunali: 'Municipal elections', comites: 'Comites elections' },
    regione: 'Region of origin', regioneNo: 'Choose the region',
    nota: 'General and European elections and referendums are voted by post from Switzerland. Regional and municipal elections require voting in person in your Italian municipality.',
    nessuno: 'Choose at least one type of election.',
  },
}
type Profilo = { email: string; nome: string; dal: string; origine: string | null; contatori: { salvati: number; partecipazioni: number } }
type EvMio = { evento_id: string; titolo: string; data: string | null; citta: string | null; venue: string | null; link: string }

// Accento verde del sito, chiaro e scuro (token --ev-verde* in globals.css)
const VERDE = 'text-[rgb(var(--ev-verde-testo))]'
const VERDE_BG = 'bg-[rgb(var(--ev-verde)/0.12)]'
const LOCALE: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }

const T: Record<Lang, Record<string, string>> = {
  it: {
    segnalazioni: 'Eventi segnalati', segnalaNuovo: 'Segnala un nuovo evento e vinci 2 biglietti',
    titolo: 'Il tuo account', accedi: 'Accedi per vedere la tua area riservata.', esci: 'Esci',
    profilo: 'Profilo', salvati: 'Articoli salvati', concorsi: 'Concorsi', newsletter: 'Newsletter e avvisi',
    nome: 'Nome e cognome', email: 'Email', membroDal: 'Membro dal', salva: 'Salva', salvato: 'Salvato',
    cambiaPw: 'Cambia password', pwAttuale: 'Password attuale', pwNuova: 'Nuova password (min 8 caratteri)',
    aggiornaPw: 'Aggiorna la password', pwOk: 'Password aggiornata.', profOk: 'Profilo aggiornato.', confEmailPw: 'Per cambiare email, conferma con la password attuale',
    elimina: 'Elimina account', eliminaConf: 'Per eliminare l\'account inserisci la tua password. L\'operazione è definitiva.',
    eliminaBtn: 'Elimina definitivamente', annulla: 'Annulla',
    nessunSalvato: 'Non hai ancora salvato nessun articolo. Usa il pulsante «Salva» in fondo agli articoli.',
    rimuovi: 'Rimuovi', apri: 'Leggi',
    nessunConcorso: 'Non risultano tue partecipazioni a concorsi. Quando parteciperai a un concorso del sito, lo troverai qui con l\'esito.',
    esitoIncorso: 'In corso', esitoVinto: 'Hai vinto!', esitoNonVinto: 'Non premiato', premio: 'Premio',
    nlDesc: 'Scegli cosa vuoi ricevere. Puoi cambiare idea quando vuoi.',
    nlGenerale: 'Newsletter di Tuttoitalia', nlGeneraleSub: 'Le notizie e gli eventi della settimana per gli italiani in Svizzera.',
    nlPolitica: 'Avvisi elezioni e votazioni', nlPoliticaSub: 'Ti avvisiamo per email quando si vota in Italia: scegli tu per quali elezioni.',
    comune: 'Comune di origine (facoltativo)', prefOk: 'Preferenze salvate.', errGen: 'Qualcosa non ha funzionato, riprova.',
  },
  de: {
    segnalazioni: 'Gemeldete Events', segnalaNuovo: 'Neues Event melden und 2 Tickets gewinnen',
    titolo: 'Dein Konto', accedi: 'Melde dich an, um deinen Bereich zu sehen.', esci: 'Abmelden',
    profilo: 'Profil', salvati: 'Gespeicherte Artikel', concorsi: 'Gewinnspiele', newsletter: 'Newsletter & Hinweise',
    nome: 'Vor- und Nachname', email: 'E-Mail', membroDal: 'Mitglied seit', salva: 'Speichern', salvato: 'Gespeichert',
    cambiaPw: 'Passwort ändern', pwAttuale: 'Aktuelles Passwort', pwNuova: 'Neues Passwort (min. 8 Zeichen)',
    aggiornaPw: 'Passwort aktualisieren', pwOk: 'Passwort aktualisiert.', profOk: 'Profil aktualisiert.', confEmailPw: 'Zum Ändern der E-Mail mit aktuellem Passwort bestätigen',
    elimina: 'Konto löschen', eliminaConf: 'Gib zum Löschen dein Passwort ein. Der Vorgang ist endgültig.',
    eliminaBtn: 'Endgültig löschen', annulla: 'Abbrechen',
    nessunSalvato: 'Du hast noch keine Artikel gespeichert. Nutze den «Speichern»-Button unter den Artikeln.',
    rimuovi: 'Entfernen', apri: 'Lesen',
    nessunConcorso: 'Keine Teilnahmen an Gewinnspielen gefunden. Sobald du an einem Gewinnspiel teilnimmst, erscheint es hier mit dem Ergebnis.',
    esitoIncorso: 'Läuft', esitoVinto: 'Gewonnen!', esitoNonVinto: 'Nicht gewonnen', premio: 'Preis',
    nlDesc: 'Wähle, was du erhalten möchtest. Jederzeit änderbar.',
    nlGenerale: 'Tuttoitalia-Newsletter', nlGeneraleSub: 'Nachrichten und Events der Woche für Italiener in der Schweiz.',
    nlPolitica: 'Wahl- und Abstimmungshinweise', nlPoliticaSub: 'Wir benachrichtigen dich per E-Mail, wenn in Italien gewählt wird: du entscheidest, für welche Wahlen.',
    comune: 'Herkunftsgemeinde (optional)', prefOk: 'Einstellungen gespeichert.', errGen: 'Etwas ist schiefgelaufen, versuch es erneut.',
  },
  fr: {
    segnalazioni: 'Événements signalés', segnalaNuovo: 'Signaler un nouvel événement et gagner 2 billets',
    titolo: 'Votre compte', accedi: 'Connectez-vous pour voir votre espace.', esci: 'Se déconnecter',
    profilo: 'Profil', salvati: 'Articles enregistrés', concorsi: 'Concours', newsletter: 'Newsletter & alertes',
    nome: 'Nom et prénom', email: 'E-mail', membroDal: 'Membre depuis', salva: 'Enregistrer', salvato: 'Enregistré',
    cambiaPw: 'Changer le mot de passe', pwAttuale: 'Mot de passe actuel', pwNuova: 'Nouveau mot de passe (min. 8 caractères)',
    aggiornaPw: 'Mettre à jour', pwOk: 'Mot de passe mis à jour.', profOk: 'Profil mis à jour.', confEmailPw: 'Pour changer l\'e-mail, confirmez avec le mot de passe actuel',
    elimina: 'Supprimer le compte', eliminaConf: 'Pour supprimer le compte, entrez votre mot de passe. Action définitive.',
    eliminaBtn: 'Supprimer définitivement', annulla: 'Annuler',
    nessunSalvato: 'Vous n\'avez enregistré aucun article. Utilisez le bouton «Enregistrer» au bas des articles.',
    rimuovi: 'Retirer', apri: 'Lire',
    nessunConcorso: 'Aucune participation à des concours. Dès que vous participerez à un concours du site, il apparaîtra ici avec le résultat.',
    esitoIncorso: 'En cours', esitoVinto: 'Gagné !', esitoNonVinto: 'Non gagné', premio: 'Prix',
    nlDesc: 'Choisissez ce que vous voulez recevoir. Modifiable à tout moment.',
    nlGenerale: 'Newsletter Tuttoitalia', nlGeneraleSub: 'Les actualités et événements de la semaine pour les Italiens en Suisse.',
    nlPolitica: 'Alertes élections et votations', nlPoliticaSub: 'Nous vous avertissons par email quand on vote en Italie : vous choisissez pour quelles élections.',
    comune: 'Commune d\'origine (facultatif)', prefOk: 'Préférences enregistrées.', errGen: 'Une erreur s\'est produite, réessayez.',
  },
  en: {
    segnalazioni: 'Reported events', segnalaNuovo: 'Report a new event and win 2 tickets',
    titolo: 'Your account', accedi: 'Sign in to see your area.', esci: 'Sign out',
    profilo: 'Profile', salvati: 'Saved articles', concorsi: 'Contests', newsletter: 'Newsletter & alerts',
    nome: 'Full name', email: 'Email', membroDal: 'Member since', salva: 'Save', salvato: 'Saved',
    cambiaPw: 'Change password', pwAttuale: 'Current password', pwNuova: 'New password (min 8 characters)',
    aggiornaPw: 'Update password', pwOk: 'Password updated.', profOk: 'Profile updated.', confEmailPw: 'To change your email, confirm with your current password',
    elimina: 'Delete account', eliminaConf: 'To delete your account enter your password. This is permanent.',
    eliminaBtn: 'Delete permanently', annulla: 'Cancel',
    nessunSalvato: 'You haven\'t saved any articles yet. Use the «Save» button at the bottom of articles.',
    rimuovi: 'Remove', apri: 'Read',
    nessunConcorso: 'No contest entries found. Once you enter a contest on the site, it will show here with the result.',
    esitoIncorso: 'Ongoing', esitoVinto: 'You won!', esitoNonVinto: 'Not selected', premio: 'Prize',
    nlDesc: 'Choose what you want to receive. Change your mind anytime.',
    nlGenerale: 'Tuttoitalia newsletter', nlGeneraleSub: 'The week\'s news and events for Italians in Switzerland.',
    nlPolitica: 'Election and vote alerts', nlPoliticaSub: 'We email you when Italy goes to the polls: you choose which elections.',
    comune: 'Town of origin (optional)', prefOk: 'Preferences saved.', errGen: 'Something went wrong, please try again.',
  },
}

// Testi del nuovo disegno (menu, Panoramica, righe dell'account)
const N: Record<Lang, Record<string, string>> = {
  it: {
    panoramica: 'Panoramica', gAttivita: 'La tua attività', gCommunity: 'Community', gAccount: 'Account',
    ciao: 'Ciao', sotto: 'La tua area personale su tuttoItalia.ch.', segnala: 'Segnala un evento',
    completa: 'Completa il tuo profilo', completaSub: 'Con regione e interessi ti mostriamo prima le notizie e gli eventi vicino a te.',
    cNome: 'Nome', cRegione: 'Regione', cNewsletter: 'Newsletter', cEventi: 'Un evento preferito',
    kSalvati: 'Articoli salvati', kEventi: 'Eventi in agenda', kConcorsi: 'Partecipazioni ai concorsi', kMessaggi: 'Messaggi da leggere',
    prossimi: 'I tuoi prossimi eventi', vediTutti: 'Vedi tutti', nessunProssimo: 'Nessun evento in agenda. Aggiungi ai preferiti gli eventi che ti interessano: li ritrovi qui.', sfoglia: 'Sfoglia gli eventi',
    tuoiConcorsi: 'I tuoi concorsi', nessunConc: 'Non partecipi ancora a nessun concorso.', vediConcorsi: 'Vedi i concorsi aperti',
    datiPersonali: 'Dati personali', datiSub: 'Servono per i concorsi e per riconoscerti nei commenti.', modifica: 'Modifica',
    sicurezza: 'Accesso e sicurezza', password: 'Password', cambia: 'Cambia', privacyDati: 'Privacy e dati', notifiche: 'Notifiche', dove: 'Dove abiti',
  },
  de: {
    panoramica: 'Übersicht', gAttivita: 'Deine Aktivität', gCommunity: 'Community', gAccount: 'Konto',
    ciao: 'Hallo', sotto: 'Dein persönlicher Bereich auf tuttoItalia.ch.', segnala: 'Event melden',
    completa: 'Vervollständige dein Profil', completaSub: 'Mit Region und Interessen zeigen wir dir zuerst News und Events in deiner Nähe.',
    cNome: 'Name', cRegione: 'Region', cNewsletter: 'Newsletter', cEventi: 'Ein Lieblingsevent',
    kSalvati: 'Gespeicherte Artikel', kEventi: 'Events in der Agenda', kConcorsi: 'Wettbewerbsteilnahmen', kMessaggi: 'Ungelesene Nachrichten',
    prossimi: 'Deine nächsten Events', vediTutti: 'Alle anzeigen', nessunProssimo: 'Keine Events in der Agenda. Speichere Events als Favoriten: Du findest sie hier.', sfoglia: 'Events entdecken',
    tuoiConcorsi: 'Deine Wettbewerbe', nessunConc: 'Du nimmst noch an keinem Wettbewerb teil.', vediConcorsi: 'Offene Wettbewerbe ansehen',
    datiPersonali: 'Persönliche Daten', datiSub: 'Für Wettbewerbe und damit man dich in den Kommentaren erkennt.', modifica: 'Bearbeiten',
    sicurezza: 'Anmeldung und Sicherheit', password: 'Passwort', cambia: 'Ändern', privacyDati: 'Datenschutz und Daten', notifiche: 'Benachrichtigungen', dove: 'Wohnort',
  },
  fr: {
    panoramica: 'Aperçu', gAttivita: 'Ton activité', gCommunity: 'Communauté', gAccount: 'Compte',
    ciao: 'Bonjour', sotto: 'Ton espace personnel sur tuttoItalia.ch.', segnala: 'Signaler un événement',
    completa: 'Complète ton profil', completaSub: 'Avec ta région et tes intérêts, nous te montrons d’abord les actus et événements près de chez toi.',
    cNome: 'Nom', cRegione: 'Région', cNewsletter: 'Newsletter', cEventi: 'Un événement favori',
    kSalvati: 'Articles enregistrés', kEventi: 'Événements à l’agenda', kConcorsi: 'Participations aux concours', kMessaggi: 'Messages non lus',
    prossimi: 'Tes prochains événements', vediTutti: 'Tout voir', nessunProssimo: 'Aucun événement à l’agenda. Ajoute en favoris les événements qui t’intéressent : tu les retrouves ici.', sfoglia: 'Parcourir les événements',
    tuoiConcorsi: 'Tes concours', nessunConc: 'Tu ne participes encore à aucun concours.', vediConcorsi: 'Voir les concours ouverts',
    datiPersonali: 'Données personnelles', datiSub: 'Utilisées pour les concours et pour te reconnaître dans les commentaires.', modifica: 'Modifier',
    sicurezza: 'Connexion et sécurité', password: 'Mot de passe', cambia: 'Changer', privacyDati: 'Confidentialité et données', notifiche: 'Notifications', dove: 'Où tu habites',
  },
  en: {
    panoramica: 'Overview', gAttivita: 'Your activity', gCommunity: 'Community', gAccount: 'Account',
    ciao: 'Hi', sotto: 'Your personal area on tuttoItalia.ch.', segnala: 'Report an event',
    completa: 'Complete your profile', completaSub: 'With your region and interests we show you news and events near you first.',
    cNome: 'Name', cRegione: 'Region', cNewsletter: 'Newsletter', cEventi: 'A favourite event',
    kSalvati: 'Saved articles', kEventi: 'Events in your agenda', kConcorsi: 'Contest entries', kMessaggi: 'Unread messages',
    prossimi: 'Your upcoming events', vediTutti: 'See all', nessunProssimo: 'No events in your agenda. Add the events you like to your favourites: you will find them here.', sfoglia: 'Browse events',
    tuoiConcorsi: 'Your contests', nessunConc: 'You are not taking part in any contest yet.', vediConcorsi: 'See open contests',
    datiPersonali: 'Personal details', datiSub: 'Used for contests and to recognise you in comments.', modifica: 'Edit',
    sicurezza: 'Sign-in and security', password: 'Password', cambia: 'Change', privacyDati: 'Privacy and data', notifiche: 'Notifications', dove: 'Where you live',
  },
}

const ICONE: Record<string, ReactNode> = {
  panoramica: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  salvati: <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />,
  eventi: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  concorsi: <><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" /></>,
  segnalazioni: <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7" />,
  annunci: <><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" /><circle cx="7.5" cy="7.5" r="1.5" /></>,
  messaggi: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  profilo: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-3.9 3.6-7 8-7s8 3.1 8 7" /></>,
  newsletter: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></>,
  membership: <path d="m12 2 3 6.5 7 .9-5 4.8 1.2 7-6.2-3.4-6.2 3.4L7 14.2 2 9.4l7-.9z" />,
  freccia: <path d="m9 18 6-6-6-6" />,
  spunta: <path d="M20 6 9 17l-5-5" />,
  piu: <path d="M12 5v14M5 12h14" />,
}
function Icona({ nome, size = 20, className = '' }: { nome: string; size?: number; className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>{ICONE[nome]}</svg>
}
const iniziali = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase() || '·'

const CONFERMA: Record<Lang, { ok: string; scaduta: string }> = {
  it: { ok: 'Email confermata. Ora puoi pubblicare annunci e il tuo profilo negli Incontri.', scaduta: 'Il link di conferma non è più valido. Fatti mandare un\'email nuova dal modulo dell\'annuncio o del profilo.' },
  de: { ok: 'E-Mail bestätigt. Jetzt kannst du Inserate und dein Profil bei den Begegnungen veröffentlichen.', scaduta: 'Der Bestätigungslink ist nicht mehr gültig. Lass dir im Formular des Inserats oder Profils eine neue E-Mail senden.' },
  fr: { ok: 'E-mail confirmé. Vous pouvez maintenant publier des annonces et votre profil dans les Rencontres.', scaduta: 'Le lien de confirmation n\'est plus valable. Demandez un nouvel e-mail depuis le formulaire de l\'annonce ou du profil.' },
  en: { ok: 'Email confirmed. You can now post ads and your profile in Meet-ups.', scaduta: 'The confirmation link is no longer valid. Request a new email from the ad or profile form.' },
}

export default function AccountPanel() {
  const pathname = usePathname() || '/'
  const lang = langFromPath(pathname) as Lang
  const t = T[lang] || T.it
  const n = N[lang] || N.it

  const [membro, setMembro] = useState<Membro>(null)
  const [pronto, setPronto] = useState(false)
  const [tab, setTabState] = useState<Tab>('panoramica')
  const [nonLetti, setNonLetti] = useState(0)
  // foto profilo salvata (lib/presenza.ts) e i suoi aggiornamenti, come in AccountMenu
  const [profilo, setProfilo] = useState<ProfiloMembro | null>(null)
  useEffect(() => {
    setProfilo(profiloSalvato())
    const su = (e: Event) => setProfilo((e as CustomEvent).detail as ProfiloMembro | null)
    window.addEventListener('profilo-membro', su)
    return () => window.removeEventListener('profilo-membro', su)
  }, [])

  // ritorno dal link «Conferma la tua email» (17.11.2026): ?conferma=ok oppure ?conferma=scaduta
  const [conferma, setConferma] = useState<'ok' | 'scaduta' | null>(null)
  useEffect(() => {
    try {
      const u = new URL(window.location.href); const c = u.searchParams.get('conferma')
      if (c === 'ok' || c === 'scaduta') { setConferma(c); u.searchParams.delete('conferma'); history.replaceState(null, '', u.toString()) }
    } catch { /* */ }
  }, [])

  // ?tab=messaggi (link dalle email di avviso e dalle pagine community)
  useEffect(() => {
    try { const q = new URLSearchParams(window.location.search).get('tab') as Tab | null; if (q && TABS.includes(q)) setTabState(q) } catch { /* */ }
  }, [])
  const setTab = useCallback((x: Tab) => {
    setTabState(x)
    try { const u = new URL(window.location.href); if (x === 'panoramica') u.searchParams.delete('tab'); else u.searchParams.set('tab', x); history.replaceState(null, '', u.toString()) } catch { /* */ }
    try { window.scrollTo({ top: 0, behavior: 'smooth' }) } catch { /* */ }
  }, [])

  useEffect(() => {
    const agg = () => { setMembro(leggiMembro()); setPronto(true) }
    agg()
    window.addEventListener('membro', agg)
    window.addEventListener('storage', agg)
    return () => { window.removeEventListener('membro', agg); window.removeEventListener('storage', agg) }
  }, [])

  // messaggi non letti per il pallino rosso nel menu
  useEffect(() => {
    if (!membro) return
    api('messaggi').then(r => setNonLetti((r.dati.conversazioni || []).reduce((s: number, c: { nonLetti?: number }) => s + (c.nonLetti || 0), 0))).catch(() => {})
  }, [membro, tab])

  const auth = useCallback(async (path: string, init?: RequestInit) => {
    const m = leggiMembro()
    if (!m) throw new Error('no-auth')
    const r = await fetch(`${ADMIN}/api/pubblico/${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${m.token}`, ...(init?.headers || {}) },
    })
    if (r.status === 401) { salvaMembro(null); throw new Error('scaduto') }
    return r
  }, [])

  if (!pronto) return <div className="max-w-[900px] mx-auto px-4 py-16 text-meta">…</div>

  if (!membro) {
    return (
      // variante B della simulazione (Cirano, 17.12.2026): scheda centrata in rilievo su fondo grigio chiaro
      <div className="bg-[rgb(var(--adfill)/0.6)] px-4 py-16 sm:py-24 flex justify-center">
        <div className="w-full max-w-[440px] bg-card rounded-[22px] px-7 sm:px-8 pt-10 pb-8 text-center shadow-[0_1px_2px_rgba(0,0,0,.06),0_18px_40px_-12px_rgba(0,0,0,.18)]">
          <div className="w-16 h-16 rounded-full bg-primary/10 mx-auto mb-5 flex items-center justify-center" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-primary"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
          </div>
          <h1 className="font-cooper font-bold text-ink text-[28px] sm:text-[30px] leading-tight mb-2.5">{t.titolo}</h1>
          <p className="text-corpo text-[17px]">{t.accedi}</p>
          {/* login e registrazione: popup unico del sito (components/AccessoModale.tsx) */}
          <div className="flex flex-col gap-3 mt-6">
            <button type="button" onClick={() => apriAccesso('login')} className="w-full min-h-[48px] rounded-full bg-primary text-white font-sans font-semibold text-[16px] px-6 hover:bg-primary/90 transition-colors">{TESTI_ACCESSO[lang].tabAccedi}</button>
            <button type="button" onClick={() => apriAccesso('registra')} className="w-full min-h-[48px] rounded-full border-[1.5px] border-ink text-ink font-sans font-semibold text-[16px] px-6 hover:border-primary hover:text-primary transition-colors">{TESTI_ACCESSO[lang].tabRegistrati}</button>
          </div>
        </div>
      </div>
    )
  }

  const gruppi: { titolo?: string; voci: { id: Tab; label: string; badge?: number }[] }[] = [
    { voci: [{ id: 'panoramica', label: n.panoramica }] },
    { titolo: n.gAttivita, voci: [
      { id: 'salvati', label: t.salvati }, { id: 'eventi', label: ETICHETTA_MIEI_EVENTI[lang] || ETICHETTA_MIEI_EVENTI.it },
      { id: 'concorsi', label: t.concorsi }, { id: 'segnalazioni', label: t.segnalazioni },
    ] },
    { titolo: n.gCommunity, voci: [
      { id: 'annunci', label: TC[lang].acc.annunci }, { id: 'messaggi', label: TC[lang].acc.messaggi, badge: nonLetti },
      { id: 'statistiche', label: TC[lang].acc.statistiche },
    ] },
    { titolo: n.gAccount, voci: [
      { id: 'profilo', label: t.profilo }, { id: 'newsletter', label: t.newsletter }, { id: 'membership', label: TC[lang].acc.membership },
    ] },
  ]
  const titoloScheda = gruppi.flatMap(g => g.voci).find(v => v.id === tab)?.label || t.titolo

  return (
    <div className="bg-[rgb(var(--line)/0.35)] border-t border-line">
      {conferma && (
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-6">
          <div className={`rounded-xl border px-4 py-3 font-sans text-[15px] font-semibold ${conferma === 'ok' ? 'border-green-700/40 bg-green-50 text-green-800 dark:bg-green-950/30 dark:text-[rgb(var(--ev-verde-testo))]' : 'border-primary/40 bg-primary/5 text-primary'}`}>
            {CONFERMA[lang][conferma]}
          </div>
        </div>
      )}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-6 lg:py-10 flex flex-col lg:flex-row gap-6 lg:gap-10 items-start">

        <aside className="w-full lg:w-[250px] lg:flex-none lg:sticky lg:top-6">
          <div className="hidden lg:flex items-center gap-3 px-3 mb-5">
            {/* foto profilo come nel menu in alto (Cirano, 28.10.2026); senza foto restano le iniziali */}
            {profilo?.foto
              ? <span className="flex-none"><Avatar nome={membro.nome} foto={profilo.foto} stato={profilo.mostraOnline === false ? null : 'online'} size={44} /></span>
              : <span className="w-11 h-11 rounded-full bg-[rgb(var(--ev-verde-btn))] text-white flex items-center justify-center font-sans font-bold text-[15px] flex-none">{iniziali(membro.nome)}</span>}
            <div className="min-w-0">
              <div className="font-sans font-bold text-ink text-[15px] truncate">{membro.nome}</div>
              <button type="button" onClick={() => salvaMembro(null)} className="font-sans text-[13px] text-meta hover:text-primary">{t.esci}</button>
            </div>
          </div>
          <nav aria-label={t.titolo} className="flex lg:flex-col gap-1 overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0 pb-1 lg:pb-0">
            {gruppi.map((g, gi) => (
              <div key={gi} className="contents lg:block">
                {g.titolo && <div className="hidden lg:block px-3 pt-5 pb-1.5 font-sans font-bold uppercase tracking-[.08em] text-[12px] text-meta">{g.titolo}</div>}
                {g.voci.map(v => {
                  const on = tab === v.id
                  return (
                    <button key={v.id} type="button" onClick={() => setTab(v.id)} aria-current={on ? 'page' : undefined}
                      className={`flex-none lg:w-full flex items-center gap-3 rounded-xl px-3 py-2.5 font-sans text-[15px] text-left whitespace-nowrap transition-colors ${on ? 'bg-card text-ink font-bold shadow-sm border border-line lg:border-transparent' : 'text-corpo hover:bg-card/70 border border-line lg:border-transparent bg-card lg:bg-transparent'}`}>
                      <Icona nome={v.id} className={on ? VERDE : 'text-meta'} />
                      <span className="lg:flex-1">{v.label}</span>
                      {v.badge ? <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-primary text-white text-[12px] font-bold flex items-center justify-center">{v.badge}</span> : null}
                    </button>
                  )
                })}
              </div>
            ))}
          </nav>
        </aside>

        <main className="flex-1 min-w-0 w-full">
          {tab !== 'panoramica' && (
            <div className="flex items-center justify-between gap-4 mb-6">
              <h1 className="font-sans font-extrabold tracking-[-.02em] text-ink text-[26px] sm:text-[32px]">{titoloScheda}</h1>
              <button type="button" onClick={() => salvaMembro(null)} className="lg:hidden rounded-full border border-line bg-card px-4 py-1.5 font-sans font-semibold text-[13px] text-ink hover:text-primary">{t.esci}</button>
            </div>
          )}

          {tab === 'panoramica' && <Panoramica t={t} n={n} lang={lang} auth={auth} membro={membro} nonLetti={nonLetti} vai={setTab} />}
          {tab === 'profilo' && <Profilo t={t} n={n} auth={auth} />}
          {tab === 'salvati' && <Salvati t={t} lang={lang} auth={auth} />}
          {tab === 'eventi' && <MieiEventi lang={lang} auth={auth} />}
          {tab === 'concorsi' && <Concorsi t={t} auth={auth} />}
          {tab === 'segnalazioni' && (
            <div>
              <a href={lang === 'it' ? '/segnala-evento' : `/${lang}/segnala-evento`} className="inline-block mb-5 rounded-full bg-primary text-white font-cooper font-semibold text-[14px] px-4 py-2">{t.segnalaNuovo}</a>
              <MieSegnalazioni lang={lang} />
            </div>
          )}
          {tab === 'newsletter' && <Newsletter t={t} n={n} lang={lang} auth={auth} />}
          {tab === 'annunci' && <MieiAnnunci lang={lang} />}
          {tab === 'messaggi' && <Messaggi lang={lang} />}
          {tab === 'statistiche' && <StatisticheProfilo lang={lang} />}
          {tab === 'membership' && <Membership lang={lang} />}
        </main>
      </div>
    </div>
  )
}

type Tt = Record<string, string>
type Auth = (path: string, init?: RequestInit) => Promise<Response>
const box = 'rounded-2xl border border-line bg-card p-5 sm:p-6'
const scheda = 'rounded-[20px] border border-line bg-card'
const campo = 'w-full rounded-xl border border-line bg-card px-3.5 py-2.5 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-[rgb(var(--ev-verde-btn))]'
// Residenza in Svizzera per l'edizione regionale (vedere prima le notizie della propria zona).
const CANTONI_CH = ['AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL', 'GR', 'JU', 'LU', 'NE', 'NW', 'OW', 'SG', 'SH', 'SO', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH']
const RESID: Record<string, { titolo: string; sub: string; cap: string; cantone: string }> = {
  it: { titolo: 'Dove abiti in Svizzera', sub: 'Per vedere prima le notizie della tua regione.', cap: 'CAP', cantone: 'Cantone' },
  de: { titolo: 'Wo du in der Schweiz wohnst', sub: 'Um zuerst die News aus deiner Region zu sehen.', cap: 'PLZ', cantone: 'Kanton' },
  fr: { titolo: 'Où tu habites en Suisse', sub: 'Pour voir d’abord les actus de ta région.', cap: 'NPA', cantone: 'Canton' },
  en: { titolo: 'Where you live in Switzerland', sub: 'To see your region’s news first.', cap: 'Postcode', cantone: 'Canton' },
}
const btn = 'rounded-full bg-primary text-white font-sans font-semibold text-[14px] px-5 py-2.5 disabled:opacity-50 hover:bg-primary/90 transition-colors'
const btnSec = 'rounded-full border border-line bg-card text-ink font-sans font-semibold text-[14px] px-5 py-2.5 hover:border-ink transition-colors'

function Msg({ ok, err }: { ok?: string; err?: string }) {
  if (!ok && !err) return null
  return <p className={`text-[14px] mt-3 ${err ? 'text-primary' : VERDE}`}>{err || ok}</p>
}

// ── Panoramica: riepilogo e scorciatoie ──────────────────────────────────────
function Panoramica({ t, n, lang, auth, membro, nonLetti, vai }: {
  t: Tt; n: Tt; lang: Lang; auth: Auth; membro: { nome: string }; nonLetti: number; vai: (x: Tab) => void
}) {
  const [p, setP] = useState<Profilo | null>(null)
  const [prefs, setPrefs] = useState<Prefs | null>(null)
  const [ev, setEv] = useState<EvMio[] | null>(null)
  const [conc, setConc] = useState<Partecipazione[] | null>(null)
  useEffect(() => {
    auth('account').then(r => r.json()).then(setP).catch(() => {})
    auth('preferenze').then(r => r.json()).then(setPrefs).catch(() => {})
    auth('eventi/miei').then(r => r.json()).then(d => setEv(d.preferiti || [])).catch(() => setEv([]))
    auth('partecipazioni').then(r => r.json()).then(d => setConc(d.partecipazioni || [])).catch(() => setConc([]))
  }, [auth])

  const oggi = new Date().toISOString().slice(0, 10)
  const prossimi = (ev || []).filter(e => (e.data || '') >= oggi).sort((a, b) => (a.data || '').localeCompare(b.data || ''))
  const passi = [
    { label: n.cNome, ok: (p?.nome || membro.nome || '').trim().length >= 2, vai: () => vai('profilo') },
    { label: n.cRegione, ok: !!prefs?.cantone, vai: () => vai('newsletter') },
    { label: n.cNewsletter, ok: !!prefs?.newsletter, vai: () => vai('newsletter') },
    { label: n.cEventi, ok: (ev || []).length > 0, vai: () => { window.location.href = `${HOME_HREF[lang]}eventi` } },
  ]
  const fatti = passi.filter(x => x.ok).length
  const perc = Math.round((fatti / passi.length) * 100)
  const data = new Date().toLocaleDateString(LOCALE[lang], { weekday: 'long', day: 'numeric', month: 'long' })
  const nome = (membro.nome || '').split(' ')[0]
  const esito = (e: string) => e === 'vinto' ? t.esitoVinto : e === 'non-vinto' ? t.esitoNonVinto : t.esitoIncorso
  const giorno = (d: string | null) => d ? new Date(`${d.slice(0, 10)}T12:00:00`) : null

  const tiles: { id: Tab; icona: string; num: number | null; label: string; rosso?: boolean }[] = [
    { id: 'salvati', icona: 'salvati', num: p ? p.contatori.salvati : null, label: n.kSalvati },
    { id: 'eventi', icona: 'eventi', num: ev ? prossimi.length : null, label: n.kEventi },
    { id: 'concorsi', icona: 'concorsi', num: p ? p.contatori.partecipazioni : null, label: n.kConcorsi },
    { id: 'messaggi', icona: 'messaggi', num: nonLetti, label: n.kMessaggi, rosso: nonLetti > 0 },
  ]

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[260px]">
          <div className={`font-sans font-semibold text-[14px] first-letter:uppercase ${VERDE}`}>{data}</div>
          <h1 className="font-sans font-extrabold tracking-[-.02em] text-ink text-[30px] sm:text-[36px] leading-tight mt-1">{n.ciao}, {nome}</h1>
          <p className="font-sans text-[16px] text-corpo mt-1.5">{n.sotto}</p>
        </div>
        <a href={lang === 'it' ? '/segnala-evento' : `/${lang}/segnala-evento`}
          className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-ink text-page font-sans font-semibold text-[14px] hover:opacity-90">
          <Icona nome="piu" size={18} />{n.segnala}
        </a>
      </section>

      {perc < 100 && (
        <section className={`${scheda} p-5 sm:p-6 flex flex-wrap items-center gap-5`}>
          <div className="w-[76px] h-[76px] rounded-full flex items-center justify-center flex-none"
            style={{ background: `conic-gradient(rgb(var(--ev-verde-btn)) 0 ${perc}%, rgb(var(--ev-verde) / 0.15) ${perc}% 100%)` }}>
            <div className="w-[60px] h-[60px] rounded-full bg-card flex items-center justify-center font-sans font-extrabold text-[17px] text-ink">{perc}%</div>
          </div>
          <div className="flex-1 min-w-[220px]">
            <h2 className="font-sans font-bold text-ink text-[18px]">{n.completa}</h2>
            <p className="font-sans text-[15px] text-corpo mt-1">{n.completaSub}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {passi.map(x => x.ok ? (
              <span key={x.label} className="inline-flex items-center gap-2 h-10 px-3.5 rounded-full border border-line font-sans font-semibold text-[14px] text-ink">
                <span className="w-[18px] h-[18px] rounded-full bg-[rgb(var(--ev-verde-btn))] text-white flex items-center justify-center"><Icona nome="spunta" size={11} /></span>{x.label}
              </span>
            ) : (
              <button key={x.label} type="button" onClick={x.vai} className="inline-flex items-center h-10 px-3.5 rounded-full border border-dashed border-meta font-sans font-semibold text-[14px] text-ink hover:border-ink">+ {x.label}</button>
            ))}
          </div>
        </section>
      )}

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {tiles.map(k => (
          <button key={k.id} type="button" onClick={() => vai(k.id)} className={`${scheda} p-4 sm:p-5 text-left flex flex-col gap-2.5 hover:border-meta transition-colors`}>
            <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${k.rosso ? 'bg-primary/10 text-primary' : `${VERDE_BG} ${VERDE}`}`}><Icona nome={k.icona} /></span>
            <span className="font-sans font-extrabold tracking-[-.02em] text-ink text-[28px] leading-none">{k.num ?? '–'}</span>
            <span className="font-sans font-semibold text-[14px] text-corpo leading-snug">{k.label}</span>
          </button>
        ))}
      </section>

      <div className="flex flex-col xl:flex-row gap-6 items-start">
        <section className={`${scheda} p-5 sm:p-6 w-full xl:flex-1 min-w-0`}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-sans font-bold text-ink text-[18px]">{n.prossimi}</h2>
            <button type="button" onClick={() => vai('eventi')} className={`font-sans font-semibold text-[14px] ${VERDE} hover:underline`}>{n.vediTutti}</button>
          </div>
          {!ev ? <p className="text-meta mt-4">…</p> : !prossimi.length ? (
            <div className="mt-3">
              <p className="font-sans text-[15px] text-corpo">{n.nessunProssimo}</p>
              <a href={`${HOME_HREF[lang]}eventi`} className={`inline-block mt-3 ${btnSec}`}>{n.sfoglia}</a>
            </div>
          ) : (
            <ul className="mt-2">
              {prossimi.slice(0, 4).map((e, i) => {
                const g = giorno(e.data)
                return (
                  <li key={e.evento_id} className={i ? 'border-t border-line' : ''}>
                    <a href={e.link} className="flex items-center gap-4 py-3.5 group">
                      <span className="w-14 h-[60px] rounded-2xl bg-night text-white flex flex-col items-center justify-center flex-none">
                        <span className="font-sans font-bold text-[11px] tracking-[.08em] uppercase">{g ? g.toLocaleDateString(LOCALE[lang], { month: 'short' }).replace('.', '') : ''}</span>
                        <span className="font-sans font-extrabold text-[22px] leading-none">{g ? g.getDate() : ''}</span>
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-sans font-bold text-[16px] text-ink truncate group-hover:text-primary">{e.titolo}</span>
                        <span className="block font-sans text-[14px] text-corpo mt-0.5 truncate">{[e.venue, e.citta].filter(Boolean).join(' · ')}</span>
                      </span>
                      <Icona nome="freccia" size={18} className="text-meta flex-none" />
                    </a>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className={`${scheda} p-5 sm:p-6 w-full xl:w-[360px] xl:flex-none`}>
          <h2 className="font-sans font-bold text-ink text-[18px]">{n.tuoiConcorsi}</h2>
          {!conc ? <p className="text-meta mt-4">…</p> : !conc.length ? (
            <div className="mt-3">
              <p className="font-sans text-[15px] text-corpo">{n.nessunConc}</p>
              <a href="/concorsi" className={`inline-block mt-3 ${btnSec}`}>{n.vediConcorsi}</a>
            </div>
          ) : (
            <ul className="mt-3 space-y-3.5">
              {conc.slice(0, 4).map((c, i) => (
                <li key={i} className="flex gap-3 items-start">
                  <span className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-none ${c.esito === 'vinto' ? 'bg-[rgb(var(--ev-verde-btn))]' : c.esito === 'non-vinto' ? 'bg-meta' : 'bg-primary'}`} />
                  <div className="min-w-0">
                    <div className="font-sans font-semibold text-[15px] text-ink leading-snug">{c.concorso}</div>
                    <div className="font-sans text-[13px] text-corpo mt-0.5">{esito(c.esito)}{c.premio ? ` · ${c.premio}` : ''}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {conc && conc.length > 0 && <button type="button" onClick={() => vai('concorsi')} className={`mt-4 font-sans font-semibold text-[14px] ${VERDE} hover:underline`}>{n.vediTutti}</button>}
        </section>
      </div>
    </div>
  )
}

// ── Account a righe (stile impostazioni) ─────────────────────────────────────
function Riga({ etichetta, valore, azione, onAzione, rosso }: { etichetta: string; valore?: ReactNode; azione?: string; onAzione?: () => void; rosso?: boolean }) {
  const dentro = (
    <>
      <span className={`sm:w-[170px] flex-none font-sans text-[14px] ${rosso ? 'text-primary font-semibold text-[15px]' : 'text-meta'}`}>{etichetta}</span>
      {valore !== undefined && <span className="flex-1 min-w-0 font-sans font-semibold text-[15px] text-ink truncate">{valore}</span>}
      {!valore && <span className="flex-1" />}
      {azione && <span className={`font-sans font-semibold text-[14px] ${rosso ? 'text-primary' : VERDE}`}>{azione}</span>}
      {onAzione && !azione && <Icona nome="freccia" size={18} className={rosso ? 'text-primary' : 'text-meta'} />}
    </>
  )
  const cls = 'w-full flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-1 px-5 sm:px-6 py-4 border-t border-line text-left'
  return onAzione
    ? <button type="button" onClick={onAzione} className={`${cls} hover:bg-[rgb(var(--line)/0.35)] transition-colors`}>{dentro}</button>
    : <div className={cls}>{dentro}</div>
}
function TitoloScheda({ titolo, sotto }: { titolo: string; sotto?: string }) {
  return (
    <div className="px-5 sm:px-6 pt-5 pb-3">
      <h2 className="font-sans font-bold text-ink text-[18px]">{titolo}</h2>
      {sotto && <p className="font-sans text-[14px] text-corpo mt-1">{sotto}</p>}
    </div>
  )
}

function Profilo({ t, n, auth }: { t: Tt; n: Tt; auth: Auth }) {
  const [p, setP] = useState<Profilo | null>(null)
  const [nome, setNome] = useState(''); const [email, setEmail] = useState('')
  const [pwEmail, setPwEmail] = useState('')
  const [vecchia, setVecchia] = useState(''); const [nuova, setNuova] = useState('')
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({})
  const [pwMsg, setPwMsg] = useState<{ ok?: string; err?: string }>({})
  const [aperto, setAperto] = useState<'' | 'dati' | 'pw' | 'elimina'>('')
  const [delPw, setDelPw] = useState(''); const [delErr, setDelErr] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    auth('account').then(r => r.json()).then((d: Profilo) => { setP(d); setNome(d.nome || ''); setEmail(d.email || '') }).catch(() => {})
  }, [auth])

  async function salvaProfilo() {
    setBusy(true); setMsg({})
    try {
      const r = await auth('account', { method: 'PATCH', body: JSON.stringify({ action: 'profilo', nome, email, vecchia: pwEmail }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { setMsg({ err: d?.error || t.errGen }); return }
      if (d.token) salvaMembro({ token: d.token, nome: d.nome })
      setP(x => x && { ...x, nome, email })
      setPwEmail(''); setMsg({ ok: t.profOk }); setAperto('')
    } catch { setMsg({ err: t.errGen }) } finally { setBusy(false) }
  }
  async function cambiaPassword() {
    setBusy(true); setPwMsg({})
    try {
      const r = await auth('account', { method: 'PATCH', body: JSON.stringify({ action: 'password', vecchia, nuova }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { setPwMsg({ err: d?.error || t.errGen }); return }
      setPwMsg({ ok: t.pwOk }); setVecchia(''); setNuova(''); setAperto('')
    } catch { setPwMsg({ err: t.errGen }) } finally { setBusy(false) }
  }
  async function elimina() {
    setBusy(true); setDelErr('')
    try {
      const r = await auth('account', { method: 'DELETE', body: JSON.stringify({ password: delPw }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { setDelErr(d?.error || t.errGen); return }
      salvaMembro(null)
    } catch { setDelErr(t.errGen) } finally { setBusy(false) }
  }

  const dal = p?.dal ? new Date(p.dal).toLocaleDateString() : ''
  const pannello = 'px-5 sm:px-6 py-5 border-t border-line bg-[rgb(var(--line)/0.25)] space-y-3'

  return (
    <div className="space-y-6 max-w-[760px]">
      <FotoProfilo nome={p?.nome || leggiMembro()?.nome || ""} />
      <section className={`${scheda} overflow-hidden`}>
        <TitoloScheda titolo={n.datiPersonali} sotto={n.datiSub} />
        {aperto !== 'dati' ? (
          <>
            <Riga etichetta={t.nome} valore={p?.nome || '…'} onAzione={() => { setAperto('dati'); setMsg({}) }} azione={n.modifica} />
            <Riga etichetta={t.email} valore={p?.email || '…'} onAzione={() => { setAperto('dati'); setMsg({}) }} azione={n.modifica} />
            {dal && <Riga etichetta={t.membroDal} valore={dal} />}
          </>
        ) : (
          <div className={pannello}>
            <label className="block"><span className="block font-sans text-[14px] text-meta mb-1.5">{t.nome}</span>
              <input value={nome} onChange={e => setNome(e.target.value)} className={campo} autoComplete="name" /></label>
            <label className="block"><span className="block font-sans text-[14px] text-meta mb-1.5">{t.email}</span>
              <input value={email} onChange={e => setEmail(e.target.value)} type="email" className={campo} autoComplete="email" /></label>
            {p && email.trim().toLowerCase() !== (p.email || '').toLowerCase() && (
              <label className="block"><span className="block font-sans text-[14px] text-meta mb-1.5">{t.confEmailPw}</span>
                <input value={pwEmail} onChange={e => setPwEmail(e.target.value)} type="password" className={campo} autoComplete="current-password" /></label>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" onClick={salvaProfilo} disabled={busy} className={btn}>{t.salva}</button>
              <button type="button" onClick={() => { setAperto(''); setNome(p?.nome || ''); setEmail(p?.email || ''); setPwEmail('') }} className={btnSec}>{t.annulla}</button>
            </div>
          </div>
        )}
        {msg.ok || msg.err ? <div className="px-5 sm:px-6 pb-4"><Msg {...msg} /></div> : null}
      </section>

      <section className={`${scheda} overflow-hidden`}>
        <TitoloScheda titolo={n.sicurezza} />
        {aperto !== 'pw' ? (
          <Riga etichetta={n.password} valore="••••••••" azione={n.cambia} onAzione={() => { setAperto('pw'); setPwMsg({}) }} />
        ) : (
          <div className={pannello}>
            <input value={vecchia} onChange={e => setVecchia(e.target.value)} type="password" placeholder={t.pwAttuale} className={campo} autoComplete="current-password" />
            <input value={nuova} onChange={e => setNuova(e.target.value)} type="password" placeholder={t.pwNuova} className={campo} autoComplete="new-password" />
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" onClick={cambiaPassword} disabled={busy || !vecchia || nuova.length < 8} className={btn}>{t.aggiornaPw}</button>
              <button type="button" onClick={() => { setAperto(''); setVecchia(''); setNuova('') }} className={btnSec}>{t.annulla}</button>
            </div>
          </div>
        )}
        {pwMsg.ok || pwMsg.err ? <div className="px-5 sm:px-6 pb-4"><Msg {...pwMsg} /></div> : null}
      </section>

      <section className={`${scheda} overflow-hidden`}>
        <TitoloScheda titolo={n.privacyDati} />
        {aperto !== 'elimina' ? (
          <Riga etichetta={t.elimina} rosso onAzione={() => { setAperto('elimina'); setDelErr('') }} />
        ) : (
          <div className={pannello}>
            <p className="font-sans text-[15px] text-corpo">{t.eliminaConf}</p>
            <input value={delPw} onChange={e => setDelPw(e.target.value)} type="password" placeholder={t.pwAttuale} className={campo} autoComplete="current-password" />
            {delErr && <p className="text-[14px] text-primary">{delErr}</p>}
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" onClick={elimina} disabled={busy || !delPw} className={btn}>{t.eliminaBtn}</button>
              <button type="button" onClick={() => { setAperto(''); setDelPw(''); setDelErr('') }} className={btnSec}>{t.annulla}</button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

function Salvati({ t, lang, auth }: { t: Tt; lang: Lang; auth: Auth }) {
  const [lista, setLista] = useState<Salvato[] | null>(null)
  useEffect(() => { auth('salvati').then(r => r.json()).then(d => setLista(d.salvati || [])).catch(() => setLista([])) }, [auth])
  async function rimuovi(slug: string) {
    setLista(l => (l || []).filter(x => x.slug !== slug))
    try { await auth(`salvati?slug=${encodeURIComponent(slug)}`, { method: 'DELETE' }) } catch { /* ignore */ }
  }
  if (!lista) return <div className="text-meta">…</div>
  if (!lista.length) return <div className={box}><p className="text-corpo">{t.nessunSalvato}</p></div>
  return (
    <div className="space-y-3">
      {lista.map(s => {
        const href = s.url || `${HOME_HREF[lang] === '/' ? '' : HOME_HREF[lang].replace(/\/$/, '')}/news/${s.slug}`
        return (
          <div key={s.slug} className={`${box} flex items-center gap-4`}>
            {s.foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={s.foto} alt="" onError={e => { e.currentTarget.style.display = 'none' }} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />}
            <div className="min-w-0 flex-1">
              <a href={href} className="font-cooper font-semibold text-ink text-[16px] leading-snug hover:text-primary line-clamp-2">{s.titolo || s.slug}</a>
              <div className="mt-1 flex gap-3 text-[13px]">
                <a href={href} className="text-primary hover:underline">{t.apri}</a>
                <button type="button" onClick={() => rimuovi(s.slug)} className="text-meta hover:text-primary">{t.rimuovi}</button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Concorsi({ t, auth }: { t: Tt; auth: Auth }) {
  const [lista, setLista] = useState<Partecipazione[] | null>(null)
  useEffect(() => { auth('partecipazioni').then(r => r.json()).then(d => setLista(d.partecipazioni || [])).catch(() => setLista([])) }, [auth])
  if (!lista) return <div className="text-meta">…</div>
  if (!lista.length) return <div className={box}><p className="text-corpo">{t.nessunConcorso}</p></div>
  const esito = (e: string) => e === 'vinto' ? t.esitoVinto : e === 'non-vinto' ? t.esitoNonVinto : t.esitoIncorso
  return (
    <div className="space-y-3">
      {lista.map((p, i) => (
        <div key={i} className={`${box} flex items-center gap-4`}>
          <FotoArtista src={p.foto} nome={p.evento || p.concorso} />
          <div className="min-w-0 flex-1">
          <div className="font-cooper font-semibold text-ink text-[16px]">{p.concorso}</div>
          {p.evento && <div className="text-[13px] text-meta mt-0.5">{p.evento}</div>}
          <div className="mt-2 flex items-center gap-2">
            <span className={`text-[12px] font-cooper font-semibold px-2.5 py-1 rounded-full ${p.esito === 'vinto' ? 'bg-green-100 text-green-700' : p.esito === 'non-vinto' ? 'bg-gray-100 text-meta' : 'bg-primary/10 text-primary'}`}>{esito(p.esito)}</span>
            {p.premio && <span className="text-[13px] text-corpo">{t.premio}: {p.premio}</span>}
          </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function Newsletter({ t, n, lang, auth }: { t: Tt; n: Tt; lang: Lang; auth: Auth }) {
  const [p, setP] = useState<Prefs | null>(null)
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({})
  const [busy, setBusy] = useState(false)
  useEffect(() => { auth('preferenze').then(r => r.json()).then((d: Prefs) => setP({ ...d })).catch(() => setP({ newsletter: false, avvisi_politici: false, comune: '', lingua: lang })) }, [auth, lang])
  async function salva() {
    if (!p) return
    if (p.avvisi_politici && !(p.avvisi_tipi || []).length) { setMsg({ err: (AVV[lang] || AVV.it).nessuno }); return }
    setBusy(true); setMsg({})
    try {
      const r = await auth('preferenze', { method: 'PATCH', body: JSON.stringify({ ...p, lingua: lang }) })
      if (!r.ok) { const d = await r.json().catch(() => ({})); setMsg({ err: d?.error || t.errGen }); return }
      salvaResidenza(p.cap)  // banner e notizie locali usano subito il nuovo CAP (lib/residenza.ts)
      setMsg({ ok: t.prefOk })
    } catch { setMsg({ err: t.errGen }) } finally { setBusy(false) }
  }
  if (!p) return <div className="text-meta">…</div>
  const Toggle = ({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) => (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onClick}
      className={`relative w-12 h-7 rounded-full transition-colors flex-shrink-0 ${on ? 'bg-[rgb(var(--ev-verde-btn))]' : 'bg-gray-300'}`}>
      <span className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : ''}`} />
    </button>
  )
  const R = RESID[lang] || RESID.it
  const riga = 'flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-t border-line'
  return (
    <div className="space-y-6 max-w-[760px]">
      <section className={`${scheda} overflow-hidden`}>
        <TitoloScheda titolo={n.notifiche} sotto={t.nlDesc} />
        <div className={riga}>
          <div><div className="font-sans font-semibold text-ink text-[15px]">{t.nlGenerale}</div><div className="font-sans text-[13px] text-corpo mt-0.5">{t.nlGeneraleSub}</div></div>
          <Toggle on={p.newsletter} label={t.nlGenerale} onClick={() => setP({ ...p, newsletter: !p.newsletter })} />
        </div>
        <div className={riga}>
          <div><div className="font-sans font-semibold text-ink text-[15px]">{t.nlPolitica}</div><div className="font-sans text-[13px] text-corpo mt-0.5">{t.nlPoliticaSub}</div></div>
          <Toggle on={p.avvisi_politici} label={t.nlPolitica} onClick={() => setP({
            ...p, avvisi_politici: !p.avvisi_politici,
            avvisi_tipi: !p.avvisi_politici && !(p.avvisi_tipi || []).length ? TIPI_PREDEFINITI : p.avvisi_tipi,
          })} />
        </div>
        {p.avvisi_politici && (() => {
          const A = AVV[lang] || AVV.it
          const tipi = p.avvisi_tipi || []
          const cambia = (k: TipoAvviso) => setP({ ...p, avvisi_tipi: tipi.includes(k) ? tipi.filter(x => x !== k) : TIPI_AVVISO.filter(x => x === k || tipi.includes(x)) })
          return (
            <div className="px-5 sm:px-6 py-4 border-t border-line space-y-4">
              <fieldset>
                <legend className="font-sans font-semibold text-ink text-[14.5px] mb-2">{A.scegli}</legend>
                <div className="grid sm:grid-cols-2 gap-2">
                  {TIPI_AVVISO.map(k => (
                    <label key={k} className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 cursor-pointer transition-colors ${tipi.includes(k) ? 'border-[rgb(var(--ev-verde-btn))] bg-[rgb(var(--ev-verde-btn))]/5' : 'border-line hover:border-ink'}`}>
                      <input type="checkbox" checked={tipi.includes(k)} onChange={() => cambia(k)} className="w-5 h-5 flex-none accent-[rgb(var(--ev-verde-btn))]" />
                      <span className="font-sans text-[14.5px] text-ink">{A.tipi[k]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block"><span className="block font-sans text-[14px] text-meta mb-1.5">{A.regione}</span>
                  <CampoScelta voci={REGIONI_IT.map(r => ({ id: r, nome: r }))} valore={p.regione || ''} onScegli={v => setP({ ...p, regione: v })} placeholder={A.regioneNo} className={campo} /></label>
                <label className="block"><span className="block font-sans text-[14px] text-meta mb-1.5">{t.comune}</span>
                  <input value={p.comune} onChange={e => setP({ ...p, comune: e.target.value })} className={campo} /></label>
              </div>
              <p className="font-sans text-[13px] text-corpo">{A.nota}</p>
            </div>
          )
        })()}
      </section>

      <section className={`${scheda} overflow-hidden`}>
        <TitoloScheda titolo={R.titolo} sotto={R.sub} />
        <div className="flex gap-3 px-5 sm:px-6 py-4 border-t border-line">
          <label className="block w-28"><span className="block font-sans text-[14px] text-meta mb-1.5">{R.cap}</span>
            <input value={p.cap || ''} inputMode="numeric" maxLength={4}
              onChange={e => setP({ ...p, cap: e.target.value.replace(/\D/g, '').slice(0, 4) })} className={campo} /></label>
          <label className="block flex-1"><span className="block font-sans text-[14px] text-meta mb-1.5">{R.cantone}</span>
            <CampoScelta voci={CANTONI_CH.map(c => ({ id: c, nome: c }))} valore={p.cantone || ''} onScegli={v => setP({ ...p, cantone: v })} className={campo} /></label>
        </div>
      </section>

      <div>
        <button type="button" onClick={salva} disabled={busy} className={btn}>{t.salva}</button>
        <Msg {...msg} />
      </div>
    </div>
  )
}
