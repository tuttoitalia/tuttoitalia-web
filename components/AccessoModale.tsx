'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { origineIscrizione, tracciaIscrizione } from '@/lib/origine-iscrizione'
import { createPortal } from 'react-dom'
import { salvaMembro } from '@/lib/membro'

// Popup «Area membri» (accesso e registrazione), sul modello di my.tuttoitalia.ch/portal/login:
// testata verde col logo, verifica Cloudflare Turnstile, 4 lingue. Si scrive prima l'email:
// il sito controlla subito se esiste (action check-email) e mostra «Accedi» o «Registrati».
// Accesso anche con Google, Microsoft (Hotmail/Outlook) e Facebook: i bottoni compaiono solo
// per i provider con le chiavi configurate sul gestionale (src/lib/oauth.ts, tuttoitalia-platform).
// Il ritorno dal provider arriva su questa stessa pagina con #accesso=... (gestito in AccountMenu).
const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAAEMjaYuHeHghXFjP'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type Lang = 'it' | 'de' | 'fr' | 'en'
type Modo = 'login' | 'registra' | 'reset' | 'reset-ok'

type Testi = {
  area: string; titolo: string; sotto: string; email: string; segnapostoEmail: string; continua: string
  bentornato: string; nuovo: string; nome: string; password: string; nuovaPassword: string; minimo: string
  accedi: string; registrati: string; dimenticata: string; cambiaEmail: string; oppure: string
  con: (p: string) => string; recupera: string; recuperaSotto: string; inviaLink: string; resetInviato: string
  tornaAccesso: string; errCred: string; errGen: string; mostra: string; nascondi: string; privacy: string
  flagCond: [string, string, string]; flagPriv: [string, string, string]
  tabAccedi: string; tabRegistrati: string; titoloLogin: string; titoloRegistra: string; giaAccount: string; nonTrovata: string; nlIscritto: string
  attivaTitolo: string; attivaTesto: string; attivaInviato: string
  social: Record<string, string>
}

export const TESTI_ACCESSO: Record<Lang, Testi> = {
  it: {
    tabAccedi: 'Accedi', tabRegistrati: 'Registrati', titoloLogin: 'Bentornato', titoloRegistra: 'Crea il tuo account gratuito', giaAccount: 'Hai già un account con questa email: inserisci la password per accedere.', nonTrovata: 'Non troviamo un account con questa email: completa i dati per registrarti.', nlIscritto: 'Sei già iscritto alla nostra newsletter: ti mancano solo nome e password per diventare membro.',
    attivaTitolo: 'Crea la tua password', attivaTesto: 'Il tuo account arriva dal vecchio sito dei concorsi, dove la password non si poteva trasferire. Ti mandiamo un link per crearne una nuova: i tuoi dati e le tue partecipazioni restano.', attivaInviato: 'Ti abbiamo mandato il link per creare la password. Controlla la posta, anche nello spam: il link vale 7 giorni.',
    area: 'Area membri', titolo: 'Accedi o registrati', sotto: 'Un solo account per commenti, concorsi, preferiti e candidature.',
    email: 'Email', segnapostoEmail: 'nome@esempio.ch', continua: 'Continua',
    bentornato: 'Bentornato! Inserisci la tua password.', nuovo: 'Benvenuto! Crea il tuo account gratuito.',
    nome: 'Nome e cognome', password: 'Password', nuovaPassword: 'Scegli una password', minimo: 'Almeno 8 caratteri',
    accedi: 'Accedi', registrati: 'Crea l\'account', dimenticata: 'Password dimenticata?', cambiaEmail: 'Cambia',
    oppure: 'oppure con la tua email', con: p => `Continua con ${p}`,
    recupera: 'Recupera la password', recuperaSotto: 'Ti mandiamo un link per sceglierne una nuova.', inviaLink: 'Invia il link',
    resetInviato: 'Se l\'email è registrata ti abbiamo inviato un link per reimpostare la password.', tornaAccesso: 'Torna all\'accesso',
    errCred: 'Password non corretta.', errGen: 'Qualcosa non ha funzionato, riprova.', mostra: 'Mostra password', nascondi: 'Nascondi password',
    privacy: 'Continuando accetti l\'informativa sulla privacy di tuttoItalia.ch.',
    flagCond: ['Accetto le ', "condizioni d'uso", ''], flagPriv: ["Prendo atto dell'", 'informativa sulla privacy', ''],
    social: {
      annullato: 'Accesso annullato.', email: 'Il tuo account non ci ha dato un indirizzo email: registrati con l\'email qui sotto.',
      bloccato: 'Questo account è sospeso.', scaduto: 'La richiesta è scaduta, riprova.', provider: 'Questo accesso non è disponibile.', generico: 'Accesso non riuscito, riprova.',
    },
  },
  de: {
    tabAccedi: 'Anmelden', tabRegistrati: 'Registrieren', titoloLogin: 'Willkommen zurück', titoloRegistra: 'Erstelle dein kostenloses Konto', giaAccount: 'Mit dieser E-Mail gibt es schon ein Konto: gib dein Passwort ein.', nonTrovata: 'Zu dieser E-Mail gibt es kein Konto: ergänze die Angaben, um dich zu registrieren.', nlIscritto: 'Du hast unseren Newsletter schon abonniert: es fehlen nur Name und Passwort, um Mitglied zu werden.',
    attivaTitolo: 'Erstelle dein Passwort', attivaTesto: 'Dein Konto stammt von der alten Wettbewerbsseite, deren Passwörter sich nicht übertragen liessen. Wir schicken dir einen Link für ein neues Passwort: deine Daten und Teilnahmen bleiben erhalten.', attivaInviato: 'Wir haben dir den Link für dein Passwort geschickt. Schau in dein Postfach, auch im Spam: der Link gilt 7 Tage.',
    area: 'Mitgliederbereich', titolo: 'Anmelden oder registrieren', sotto: 'Ein Konto für Kommentare, Wettbewerbe, Favoriten und Bewerbungen.',
    email: 'E-Mail', segnapostoEmail: 'name@beispiel.ch', continua: 'Weiter',
    bentornato: 'Willkommen zurück! Gib dein Passwort ein.', nuovo: 'Willkommen! Erstelle dein kostenloses Konto.',
    nome: 'Vor- und Nachname', password: 'Passwort', nuovaPassword: 'Wähle ein Passwort', minimo: 'Mindestens 8 Zeichen',
    accedi: 'Anmelden', registrati: 'Konto erstellen', dimenticata: 'Passwort vergessen?', cambiaEmail: 'Ändern',
    oppure: 'oder mit deiner E-Mail', con: p => `Weiter mit ${p}`,
    recupera: 'Passwort zurücksetzen', recuperaSotto: 'Wir schicken dir einen Link, um ein neues zu wählen.', inviaLink: 'Link senden',
    resetInviato: 'Falls die E-Mail registriert ist, haben wir dir einen Link zum Zurücksetzen geschickt.', tornaAccesso: 'Zurück zur Anmeldung',
    errCred: 'Falsches Passwort.', errGen: 'Etwas ist schiefgelaufen, versuch es erneut.', mostra: 'Passwort anzeigen', nascondi: 'Passwort verbergen',
    privacy: 'Mit dem Fortfahren akzeptierst du die Datenschutzerklärung von tuttoItalia.ch.',
    flagCond: ['Ich akzeptiere die ', 'Nutzungsbedingungen', ''], flagPriv: ['Ich nehme die ', 'Datenschutzerklärung', ' zur Kenntnis'],
    social: {
      annullato: 'Anmeldung abgebrochen.', email: 'Dein Konto hat uns keine E-Mail-Adresse übermittelt: registriere dich unten mit deiner E-Mail.',
      bloccato: 'Dieses Konto ist gesperrt.', scaduto: 'Die Anfrage ist abgelaufen, versuch es erneut.', provider: 'Diese Anmeldung ist nicht verfügbar.', generico: 'Anmeldung fehlgeschlagen, versuch es erneut.',
    },
  },
  fr: {
    tabAccedi: 'Se connecter', tabRegistrati: "S'inscrire", titoloLogin: 'Bon retour', titoloRegistra: 'Créez votre compte gratuit', giaAccount: 'Un compte existe déjà avec cet e-mail: saisissez votre mot de passe.', nonTrovata: 'Aucun compte avec cet e-mail: complétez les données pour vous inscrire.', nlIscritto: 'Vous êtes déjà abonné à notre newsletter: il ne manque que le nom et le mot de passe pour devenir membre.',
    attivaTitolo: 'Créez votre mot de passe', attivaTesto: 'Votre compte vient de l\'ancien site des concours, dont les mots de passe ne pouvaient pas être transférés. Nous vous envoyons un lien pour en créer un nouveau : vos données et vos participations sont conservées.', attivaInviato: 'Nous vous avons envoyé le lien pour créer le mot de passe. Vérifiez votre boîte, aussi les spams : le lien est valable 7 jours.',
    area: 'Espace membres', titolo: 'Se connecter ou s\'inscrire', sotto: 'Un seul compte pour commentaires, concours, favoris et candidatures.',
    email: 'E-mail', segnapostoEmail: 'nom@exemple.ch', continua: 'Continuer',
    bentornato: 'Bon retour! Saisissez votre mot de passe.', nuovo: 'Bienvenue! Créez votre compte gratuit.',
    nome: 'Nom et prénom', password: 'Mot de passe', nuovaPassword: 'Choisissez un mot de passe', minimo: 'Au moins 8 caractères',
    accedi: 'Se connecter', registrati: 'Créer le compte', dimenticata: 'Mot de passe oublié?', cambiaEmail: 'Modifier',
    oppure: 'ou avec votre e-mail', con: p => `Continuer avec ${p}`,
    recupera: 'Réinitialiser le mot de passe', recuperaSotto: 'Nous vous envoyons un lien pour en choisir un nouveau.', inviaLink: 'Envoyer le lien',
    resetInviato: 'Si l\'e-mail est enregistrée, nous vous avons envoyé un lien pour réinitialiser le mot de passe.', tornaAccesso: 'Retour à la connexion',
    errCred: 'Mot de passe incorrect.', errGen: 'Une erreur s\'est produite, réessayez.', mostra: 'Afficher le mot de passe', nascondi: 'Masquer le mot de passe',
    privacy: 'En continuant, vous acceptez la politique de confidentialité de tuttoItalia.ch.',
    flagCond: ["J'accepte les ", "conditions d'utilisation", ''], flagPriv: ['Je prends acte de la ', 'politique de confidentialité', ''],
    social: {
      annullato: 'Connexion annulée.', email: 'Votre compte ne nous a pas transmis d\'adresse e-mail: inscrivez-vous avec votre e-mail ci-dessous.',
      bloccato: 'Ce compte est suspendu.', scaduto: 'La demande a expiré, réessayez.', provider: 'Cette connexion n\'est pas disponible.', generico: 'Connexion échouée, réessayez.',
    },
  },
  en: {
    tabAccedi: 'Sign in', tabRegistrati: 'Register', titoloLogin: 'Welcome back', titoloRegistra: 'Create your free account', giaAccount: 'There is already an account with this email: enter your password to sign in.', nonTrovata: 'We could not find an account with this email: complete the details to register.', nlIscritto: 'You already get our newsletter: only your name and a password are missing to become a member.',
    attivaTitolo: 'Create your password', attivaTesto: 'Your account comes from our old contests site, whose passwords could not be transferred. We will send you a link to create a new one: your details and entries are kept.', attivaInviato: 'We have sent you the link to create your password. Check your inbox and spam folder: the link is valid for 7 days.',
    area: 'Members area', titolo: 'Sign in or register', sotto: 'One account for comments, contests, favourites and applications.',
    email: 'Email', segnapostoEmail: 'name@example.com', continua: 'Continue',
    bentornato: 'Welcome back! Enter your password.', nuovo: 'Welcome! Create your free account.',
    nome: 'Full name', password: 'Password', nuovaPassword: 'Choose a password', minimo: 'At least 8 characters',
    accedi: 'Sign in', registrati: 'Create account', dimenticata: 'Forgot your password?', cambiaEmail: 'Change',
    oppure: 'or with your email', con: p => `Continue with ${p}`,
    recupera: 'Reset your password', recuperaSotto: 'We\'ll send you a link to choose a new one.', inviaLink: 'Send the link',
    resetInviato: 'If the email is registered, we\'ve sent you a link to reset your password.', tornaAccesso: 'Back to sign in',
    errCred: 'Wrong password.', errGen: 'Something went wrong, please try again.', mostra: 'Show password', nascondi: 'Hide password',
    privacy: 'By continuing you accept the tuttoItalia.ch privacy policy.',
    flagCond: ['I accept the ', 'terms of use', ''], flagPriv: ['I acknowledge the ', 'privacy policy', ''],
    social: {
      annullato: 'Sign-in cancelled.', email: 'Your account did not share an email address with us: register with your email below.',
      bloccato: 'This account is suspended.', scaduto: 'The request expired, please try again.', provider: 'This sign-in is not available.', generico: 'Sign-in failed, please try again.',
    },
  },
}

const PROVIDER: { id: string; nome: string; icona: React.ReactNode }[] = [
  { id: 'google', nome: 'Google', icona: (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  ) },
  { id: 'microsoft', nome: 'Microsoft', icona: (
    <svg width="18" height="18" viewBox="0 0 23 23" aria-hidden>
      <path fill="#F25022" d="M1 1h10v10H1z" /><path fill="#7FBA00" d="M12 1h10v10H12z" />
      <path fill="#00A4EF" d="M1 12h10v10H1z" /><path fill="#FFB900" d="M12 12h10v10H12z" />
    </svg>
  ) },
  { id: 'facebook', nome: 'Facebook', icona: (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path fill="#1877F2" d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07" />
    </svg>
  ) },
]

// Perché si è aperto il popup: chi tocca «Salva articolo» senza account vede in testa
// l'articolo da salvare (components/SalvaArticolo.tsx lo salva da solo appena entra).
export type MotivoAccesso = { tipo: 'salva'; titolo?: string; lettera?: boolean }
  // «Avvisami per articoli simili» (components/AvvisaSimili.tsx): l'avviso si attiva da solo dopo l'accesso
  | { tipo: 'avvisa'; argomenti: string[] }
  // Ogni servizio riservato ai membri (Cirano, 09.11.2026): il riquadro dice cosa si voleva fare, che e' riservato
  // ai membri e come entrare (iscriversi o accedere). Le chiavi sono in SERVIZI qui sotto.
  | { tipo: 'servizio'; s: ServizioMembri }

export type ServizioMembri = 'lavoro' | 'mercatino' | 'immobiliare' | 'casa_vacanza' | 'messaggio' | 'biglietti' | 'club' | 'incontri'
  | 'piano' | 'tour' | 'artista' | 'membership' | 'riservati' | 'concorso' | 'commento' | 'voto' | 'segnala'

const SERVIZI: Record<Lang, Record<ServizioMembri, string>> = {
  it: {
    lavoro: 'Pubblicare un’offerta di lavoro o un servizio', mercatino: 'Pubblicare un annuncio nel mercatino', immobiliare: 'Pubblicare un annuncio immobiliare',
    casa_vacanza: 'Pubblicare una casa vacanza', messaggio: 'Scrivere a chi ha pubblicato l’annuncio', biglietti: 'Vendere o cercare biglietti',
    club: 'Proporre un club sportivo', incontri: 'Partecipare agli incontri', piano: 'Usare il piano alimentare', tour: 'Ricevere le nuove date del tour',
    artista: 'Ricevere gli avvisi su questo artista', membership: 'Attivare la membership', riservati: 'Leggere i contenuti riservati ai membri',
    concorso: 'Partecipare ai concorsi', commento: 'Commentare gli articoli', voto: 'Votare e recensire l’evento', segnala: 'Segnalare un evento',
  },
  de: {
    lavoro: 'Ein Stellenangebot oder eine Dienstleistung veröffentlichen', mercatino: 'Eine Anzeige auf dem Marktplatz veröffentlichen', immobiliare: 'Eine Immobilienanzeige veröffentlichen',
    casa_vacanza: 'Eine Ferienwohnung veröffentlichen', messaggio: 'Der Person schreiben, die die Anzeige veröffentlicht hat', biglietti: 'Tickets verkaufen oder suchen',
    club: 'Einen Sportclub vorschlagen', incontri: 'An den Treffen teilnehmen', piano: 'Den Ernährungsplan nutzen', tour: 'Neue Tourdaten erhalten',
    artista: 'Hinweise zu diesem Künstler erhalten', membership: 'Die Mitgliedschaft aktivieren', riservati: 'Inhalte für Mitglieder lesen',
    concorso: 'An Wettbewerben teilnehmen', commento: 'Artikel kommentieren', voto: 'Das Event bewerten', segnala: 'Ein Event melden',
  },
  fr: {
    lavoro: 'Publier une offre d’emploi ou un service', mercatino: 'Publier une annonce sur le marché', immobiliare: 'Publier une annonce immobilière',
    casa_vacanza: 'Publier une maison de vacances', messaggio: 'Écrire à l’auteur de l’annonce', biglietti: 'Vendre ou chercher des billets',
    club: 'Proposer un club sportif', incontri: 'Participer aux rencontres', piano: 'Utiliser le plan alimentaire', tour: 'Recevoir les nouvelles dates de la tournée',
    artista: 'Recevoir les alertes sur cet artiste', membership: 'Activer l’abonnement membre', riservati: 'Lire les contenus réservés aux membres',
    concorso: 'Participer aux concours', commento: 'Commenter les articles', voto: 'Noter l’événement', segnala: 'Signaler un événement',
  },
  en: {
    lavoro: 'Post a job offer or a service', mercatino: 'Post a listing in the marketplace', immobiliare: 'Post a property listing',
    casa_vacanza: 'Post a holiday home', messaggio: 'Write to the person who posted the listing', biglietti: 'Sell or look for tickets',
    club: 'Suggest a sports club', incontri: 'Join the meet-ups', piano: 'Use the meal plan', tour: 'Get the new tour dates',
    artista: 'Get alerts about this artist', membership: 'Activate the membership', riservati: 'Read members-only content',
    concorso: 'Enter the competitions', commento: 'Comment on articles', voto: 'Rate the event', segnala: 'Report an event',
  },
}
const RISERVATO: Record<Lang, string> = {
  it: 'È riservato ai membri di tuttoItalia. L’iscrizione è gratuita.',
  de: 'Das ist Mitgliedern von tuttoItalia vorbehalten. Die Anmeldung ist kostenlos.',
  fr: 'C’est réservé aux membres de tuttoItalia. L’inscription est gratuite.',
  en: 'This is for tuttoItalia members only. Joining is free.',
}
const RISERVATO_MEMBERSHIP: Record<Lang, string> = {
  it: 'Prima serve un account gratuito di tuttoItalia, poi scegli il piano.',
  de: 'Zuerst brauchst du ein kostenloses tuttoItalia-Konto, dann wählst du den Plan.',
  fr: 'Il faut d’abord un compte gratuit tuttoItalia, puis vous choisissez la formule.',
  en: 'First you need a free tuttoItalia account, then you choose the plan.',
}

const TESTI_AVVISA: Record<Lang, { titolo: string; reg: string; login: string }> = {
  it: { titolo: 'Avvisami per articoli simili', reg: "Crea il tuo account gratuito: resti su questo articolo e l'avviso si attiva da solo. Ti scriviamo solo quando pubblichiamo su questi argomenti.", login: "Accedi: resti su questo articolo e l'avviso si attiva da solo." },
  de: { titolo: 'Bei ähnlichen Artikeln benachrichtigen', reg: 'Erstelle dein kostenloses Konto: Du bleibst bei diesem Artikel und der Hinweis wird automatisch aktiviert. Wir schreiben dir nur, wenn wir zu diesen Themen veröffentlichen.', login: 'Melde dich an: Du bleibst bei diesem Artikel und der Hinweis wird automatisch aktiviert.' },
  fr: { titolo: 'Me prévenir pour des articles similaires', reg: "Créez votre compte gratuit : vous restez sur cet article et l'alerte s'active toute seule. Nous vous écrivons uniquement quand nous publions sur ces sujets.", login: "Connectez-vous : vous restez sur cet article et l'alerte s'active toute seule." },
  en: { titolo: 'Notify me about similar articles', reg: 'Create your free account: you stay on this article and the alert switches on by itself. We only write when we publish on these topics.', login: 'Sign in: you stay on this article and the alert switches on by itself.' },
}

// Spiegazione nel riquadro verde (Cirano, 09.11.2026): per salvare bisogna essere membri; chi non lo e' si
// registra (gratis), chi lo e' gia' accede. I due link portano alla scheda giusta.
const SPIEGA_SALVA: Record<Lang, { art: string; let: string; nuovo: string; registrati: string; gia: string; accedi: string }> = {
  it: { art: 'Per salvare l’articolo devi essere membro di tuttoItalia. L’iscrizione è gratuita.', let: 'Per salvare la lettera devi essere membro di tuttoItalia. L’iscrizione è gratuita.', nuovo: 'Non sei ancora membro?', registrati: 'Iscriviti qui', gia: 'Sei già membro?', accedi: 'Accedi' },
  de: { art: 'Um den Artikel zu speichern, musst du Mitglied von tuttoItalia sein. Die Anmeldung ist kostenlos.', let: 'Um den Brief zu speichern, musst du Mitglied von tuttoItalia sein. Die Anmeldung ist kostenlos.', nuovo: 'Noch kein Mitglied?', registrati: 'Hier registrieren', gia: 'Schon Mitglied?', accedi: 'Anmelden' },
  fr: { art: 'Pour enregistrer l’article, vous devez être membre de tuttoItalia. L’inscription est gratuite.', let: 'Pour enregistrer la lettre, vous devez être membre de tuttoItalia. L’inscription est gratuite.', nuovo: 'Pas encore membre ?', registrati: 'Inscrivez-vous ici', gia: 'Déjà membre ?', accedi: 'Connectez-vous' },
  en: { art: 'To save the article you need to be a tuttoItalia member. Joining is free.', let: 'To save the letter you need to be a tuttoItalia member. Joining is free.', nuovo: 'Not a member yet?', registrati: 'Sign up here', gia: 'Already a member?', accedi: 'Sign in' },
}

const TESTI_SALVA: Record<Lang, { art: string; let: string; regArt: string; regLet: string; loginArt: string; loginLet: string }> = {
  it: {
    art: 'Salva questo articolo', let: 'Salva questa lettera',
    regArt: "Ritrovi l'articolo nella tua area membri, dal computer o dal telefono. Lo stesso account vale per commenti, concorsi e preferiti.",
    regLet: 'Ritrovi la lettera nella tua area membri, dal computer o dal telefono. Lo stesso account vale per commenti, concorsi e preferiti.',
    loginArt: "Accedi e l'articolo è subito tra i tuoi salvati.", loginLet: 'Accedi e la lettera è subito tra i tuoi salvati.',
  },
  de: {
    art: 'Diesen Artikel speichern', let: 'Diesen Brief speichern',
    regArt: 'Du findest den Artikel in deinem Mitgliederbereich wieder, am Computer oder auf dem Handy. Dasselbe Konto gilt für Kommentare, Wettbewerbe und Favoriten.',
    regLet: 'Du findest den Brief in deinem Mitgliederbereich wieder, am Computer oder auf dem Handy. Dasselbe Konto gilt für Kommentare, Wettbewerbe und Favoriten.',
    loginArt: 'Melde dich an und der Artikel ist sofort gespeichert.', loginLet: 'Melde dich an und der Brief ist sofort gespeichert.',
  },
  fr: {
    art: 'Enregistrer cet article', let: 'Enregistrer cette lettre',
    regArt: "Vous retrouvez l'article dans votre espace membres, sur ordinateur ou sur mobile. Le même compte sert aux commentaires, concours et favoris.",
    regLet: 'Vous retrouvez la lettre dans votre espace membres, sur ordinateur ou sur mobile. Le même compte sert aux commentaires, concours et favoris.',
    loginArt: "Connectez-vous: l'article est enregistré tout de suite.", loginLet: 'Connectez-vous: la lettre est enregistrée tout de suite.',
  },
  en: {
    art: 'Save this article', let: 'Save this letter',
    regArt: "Find the article again in your members' area, on computer or phone. The same account works for comments, competitions and favourites.",
    regLet: "Find the letter again in your members' area, on computer or phone. The same account works for comments, competitions and favourites.",
    loginArt: 'Sign in and the article is saved right away.', loginLet: 'Sign in and the letter is saved right away.',
  },
}

declare global { interface Window { turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id: string) => void; remove: (id: string) => void } } }

export default function AccessoModale({ lang: langPagina, iniziale = 'login', errore: erroreIniziale, onChiudi, motivo }: {
  lang: Lang; iniziale?: 'login' | 'registra'; errore?: string; onChiudi: () => void; motivo?: MotivoAccesso | null
}) {
  const [lang, setLang] = useState<Lang>(langPagina)
  const t = TESTI_ACCESSO[lang]
  const ts = TESTI_SALVA[lang]
  // Schede Accedi / Registrati sempre visibili. Appena l'email è scritta il sito controlla se
  // esiste: se serve passa da solo all'altra scheda, con una riga che spiega il perché.
  const [modo, setModo] = useState<Modo>(iniziale)
  const [email, setEmail] = useState('')
  const [nome, setNome] = useState('')
  const [password, setPassword] = useState('')
  const [vedi, setVedi] = useState(false)
  const [invio, setInvio] = useState(false)
  const [controllo, setControllo] = useState(false)
  const [nota, setNota] = useState('')
  // account arrivato da Base44 senza password: invece della password si offre il link per crearla
  const [attivazione, setAttivazione] = useState(false)
  const [err, setErr] = useState(erroreIniziale || '')
  const [social, setSocial] = useState<string[]>([])
  const [captcha, setCaptcha] = useState('')
  // due spunte obbligatorie per registrarsi, come Zurich One (Cirano, 27.11.2026)
  const [okCond, setOkCond] = useState(false)
  const [okPriv, setOkPriv] = useState(false)
  const tsRef = useRef<HTMLDivElement | null>(null)
  const tsId = useRef<string | null>(null)
  const ultimoControllo = useRef('')
  const modoRef = useRef(modo)
  modoRef.current = modo

  // bottoni social: solo quelli attivi sul gestionale
  useEffect(() => {
    fetch(`${ADMIN}/api/pubblico/auth/oauth`).then(r => r.ok ? r.json() : null).then(d => setSocial(d?.provider ?? [])).catch(() => {})
  }, [])

  // Niente scroll della pagina sotto il popup; si chiude con la X o con il tasto ESC
  useEffect(() => {
    const prima = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prima }
  }, [])

  const chiudiRef = useRef(onChiudi)
  chiudiRef.current = onChiudi
  useEffect(() => {
    function tasto(e: KeyboardEvent) { if (e.key === 'Escape') chiudiRef.current() }
    document.addEventListener('keydown', tasto)
    return () => document.removeEventListener('keydown', tasto)
  }, [])

  // Cloudflare Turnstile sotto il modulo di accesso/registrazione, nella lingua scelta.
  const mostraCaptcha = modo === 'login' || modo === 'registra'
  useEffect(() => {
    if (!mostraCaptcha) return
    let vivo = true
    function render() {
      if (!vivo || !tsRef.current || tsId.current || !window.turnstile) return
      tsId.current = window.turnstile.render(tsRef.current, {
        sitekey: TURNSTILE_SITE_KEY, language: lang, theme: 'light', size: 'flexible',
        callback: (tk: string) => setCaptcha(tk),
        'expired-callback': () => setCaptcha(''),
        'error-callback': () => setCaptcha(''),
      })
    }
    if (window.turnstile) render()
    else {
      const ID = 'cf-turnstile-script'
      let s = document.getElementById(ID) as HTMLScriptElement | null
      if (!s) {
        s = document.createElement('script')
        s.id = ID; s.async = true; s.defer = true
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        document.head.appendChild(s)
      }
      s.addEventListener('load', render)
    }
    return () => {
      vivo = false
      try { if (tsId.current && window.turnstile) window.turnstile.remove(tsId.current) } catch { /* ignora */ }
      tsId.current = null; setCaptcha('')
    }
  }, [mostraCaptcha, lang])

  const verificaEmail = useCallback(async (valore: string) => {
    const e = valore.trim().toLowerCase()
    if (!EMAIL_RE.test(e) || e === ultimoControllo.current) return
    ultimoControllo.current = e
    setControllo(true)
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/auth`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'check-email', email: e }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { ultimoControllo.current = ''; return }
      const m = modoRef.current
      if (d.esiste && d.daAttivare) { setAttivazione(true); setModo('reset'); setNota(''); setErr('') }
      else if (d.esiste && m === 'registra') { setModo('login'); setNota(t.giaAccount); setErr('') }
      // iscritto alla newsletter senza account: «ti manca solo la password»
      else if (!d.esiste && d.newsletter) { setModo('registra'); setNota(t.nlIscritto); setErr('') }
      else if (!d.esiste && m === 'login') { setModo('registra'); setNota(t.nonTrovata); setErr('') }
      else setNota('')
    } catch { ultimoControllo.current = '' } finally { setControllo(false) }
  }, [t.giaAccount, t.nonTrovata, t.nlIscritto])

  // controllo subito, appena l'email è scritta per intero (breve pausa nella digitazione)
  useEffect(() => {
    if (modo === 'reset' || modo === 'reset-ok' || !EMAIL_RE.test(email.trim())) return
    const id = setTimeout(() => verificaEmail(email), 700)
    return () => clearTimeout(id)
  }, [email, modo, verificaEmail])

  function vaiA(m: Modo) { setModo(m); setErr(''); setNota(''); setAttivazione(false) }

  async function invia() {
    if (invio) return
    if (modo === 'reset') {
      setInvio(true); setErr('')
      try {
        await fetch(`${ADMIN}/api/pubblico/auth`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'reset-request', email: email.trim(), lang, ...(attivazione ? { contesto: 'invito' } : {}) }) })
        setModo('reset-ok')
      } catch { setErr(t.errGen) } finally { setInvio(false) }
      return
    }
    if (!pronto) return
    setInvio(true); setErr('')
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/auth`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: modo === 'login' ? 'login' : 'register', email: email.trim(), password, nome: nome.trim(), captcha: captcha || undefined, ...(modo === 'registra' ? { origine: origineIscrizione(motivoOrigine), lang, condizioni: okCond, privacy: okPriv } : {}) }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d?.token) {
        if (r.status === 409) { setModo('login'); setNota(t.giaAccount); setErr('') }
        else setErr(r.status === 401 ? t.errCred : (d?.error || t.errGen))
        try { if (tsId.current && window.turnstile) { window.turnstile.reset(tsId.current); setCaptcha('') } } catch { /* ignora */ }
        return
      }
      if (modo === 'registra') tracciaIscrizione('account', motivoOrigine)
      salvaMembro({ token: d.token, nome: d.nome || nome.trim() || email.trim() })
      onChiudi()
    } catch { setErr(t.errGen) } finally { setInvio(false) }
  }

  const ritorno = typeof window !== 'undefined' ? window.location.href.split('#')[0] : ''
  // perché si è aperto il popup, per le statistiche delle iscrizioni (lib/origine-iscrizione.ts)
  const motivoOrigine = motivo?.tipo === 'servizio' ? motivo.s : motivo?.tipo === 'salva' ? (motivo.lettera ? 'salva_lettera' : 'salva') : motivo?.tipo === 'avvisa' ? 'avvisa' : 'menu'
  const campo = 'w-full rounded-xl border border-[#d9dde3] bg-white px-4 py-3 font-sans text-[16px] text-[#131313] placeholder:text-[#8a9099] focus:outline-none focus:border-[#007a3d] focus:ring-2 focus:ring-[#007a3d]/15'
  const etichetta = 'block font-sans text-[14px] font-medium text-[#131313] mb-1.5'
  // bottone verde stretto e centrato, come «Continua con Google» (Cirano, 19.11.2026); sul telefono resta largo
  const bottone = 'block w-full sm:w-auto sm:min-w-[240px] sm:mx-auto sm:px-12 rounded-xl bg-[#007a3d] text-white font-sans font-semibold text-[16px] py-3.5 hover:bg-[#006532] disabled:opacity-50 transition-colors'
  const emailOk = EMAIL_RE.test(email.trim())
  const pronto = modo === 'reset' ? emailOk
    : emailOk && password.length >= 8 && (modo === 'login' || (nome.trim().length >= 2 && okCond && okPriv))

  // Portale su <body> (30.10.2026): dentro la testata sticky (z-50) il popup restava sotto la barra
  // rossa di lettura (ProgressBar, z-70), che lo tagliava in alto.
  if (typeof document === 'undefined') return null
  return createPortal(
    <div className="fixed inset-0 z-[90] bg-black/60 overflow-y-auto">
      {/* sempre centrato; se lo schermo è più basso del popup resta lo scorrimento (19.11.2026) */}
      <div className="min-h-full flex items-center justify-center px-4 py-4">
        <div role="dialog" aria-modal="true" aria-label={t.area}
          className="notte-auto w-full max-w-[740px] rounded-3xl overflow-hidden shadow-2xl bg-white" onClick={e => e.stopPropagation()}>
          <div className="relative px-6 pt-5 pb-4 text-center" style={{ background: 'linear-gradient(135deg, #0b5e30 0%, #007a3d 100%)' }}>
            <button type="button" onClick={onChiudi} aria-label="×"
              className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
            <span className="inline-block bg-white rounded-2xl shadow-md px-5 py-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="tuttoItalia.ch" width={170} height={38} className="h-[30px] w-auto" />
            </span>
            <div className="mt-2 font-sans font-semibold uppercase tracking-[.12em] text-[13px] text-white/90">{t.area}</div>
          </div>

          <div className="px-6 sm:px-8 pt-5 pb-5">
            {modo === 'reset' || modo === 'reset-ok' ? (
              <>
                <h2 className="font-sans font-bold text-[22px] text-[#131313]">{attivazione ? t.attivaTitolo : t.recupera}</h2>
                {modo === 'reset-ok' ? (
                  <p className="font-sans text-[15px] leading-6 text-[#2b2b2b] mt-3">{attivazione ? t.attivaInviato : t.resetInviato}</p>
                ) : (
                  <form onSubmit={e => { e.preventDefault(); invia() }} className="mt-1">
                    <p className={`font-sans text-[15px] leading-6 ${attivazione ? "text-[#2b2b2b]" : "text-[#62666d]"}`}>{attivazione ? t.attivaTesto : t.recuperaSotto}</p>
                    <label className="block mt-5"><span className={etichetta}>{t.email}</span>
                      <input value={email} onChange={e => setEmail(e.target.value)} type="email" className={campo} autoComplete="email" placeholder={t.segnapostoEmail} />
                    </label>
                    {err && <p className="font-sans text-[14px] text-[#c30d0d] mt-3">{err}</p>}
                    <button type="submit" disabled={invio || !pronto} className={`${bottone} mt-5`}>{t.inviaLink}</button>
                  </form>
                )}
                <button type="button" onClick={() => vaiA('login')} className="mt-4 font-sans text-[14px] text-[#007a3d] hover:underline">{t.tornaAccesso}</button>
              </>
            ) : (
              <>
                {motivo?.tipo === 'avvisa' && (
                  <div className="mb-4 flex items-start gap-3 rounded-xl bg-[#e8f4ec] px-4 py-3">
                    <span className="shrink-0 w-9 h-9 rounded-full bg-white text-[#007a3d] shadow-sm flex items-center justify-center" aria-hidden>
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <div className="font-sans font-semibold text-[15px] text-[#0b5e30]">{TESTI_AVVISA[lang].titolo}</div>
                      {motivo.argomenti.length > 0 && <div className="font-sans text-[14px] leading-5 text-[#2b2b2b] mt-0.5">{motivo.argomenti.join(' · ')}</div>}
                    </div>
                  </div>
                )}
                {motivo?.tipo === 'servizio' && SERVIZI[lang][motivo.s] && (
                  <div className="mb-4 flex items-start gap-3 rounded-xl bg-[#e8f4ec] px-4 py-3">
                    <span className="shrink-0 w-9 h-9 rounded-full bg-white text-[#007a3d] shadow-sm flex items-center justify-center" aria-hidden>
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <div className="font-sans font-semibold text-[15px] text-[#0b5e30]">{SERVIZI[lang][motivo.s]}</div>
                      <p className="font-sans text-[14px] leading-5 text-[#1f3b2a] mt-1">
                        {/* niente più «Non sei ancora membro? / Sei già membro?»: le schede Accedi e Registrati sono subito sotto (Cirano, 19.11.2026) */}
                        <b className="font-semibold">{motivo.s === 'membership' ? RISERVATO_MEMBERSHIP[lang] : RISERVATO[lang]}</b>
                      </p>
                    </div>
                  </div>
                )}
                {motivo?.tipo === 'salva' && (
                  <div className="mb-4 flex items-start gap-3 rounded-xl bg-[#e8f4ec] px-4 py-3">
                    <span className="shrink-0 w-9 h-9 rounded-full bg-white text-[#007a3d] shadow-sm flex items-center justify-center" aria-hidden>
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <div className="font-sans font-semibold text-[15px] text-[#0b5e30]">{motivo.lettera ? ts.let : ts.art}</div>
                      {motivo.titolo && <div className="font-sans text-[14px] leading-5 text-[#2b2b2b] mt-0.5 line-clamp-2">{motivo.titolo}</div>}
                      <p className="font-sans text-[14px] leading-5 text-[#1f3b2a] mt-2.5 pt-2.5 border-t border-[#cfe5d7]">
                        <b className="font-semibold">{motivo.lettera ? SPIEGA_SALVA[lang].let : SPIEGA_SALVA[lang].art}</b>
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#eef1ef] p-1" role="tablist">
                  {(['login', 'registra'] as const).map(m => (
                    <button key={m} type="button" role="tab" aria-selected={modo === m} onClick={() => vaiA(m)}
                      className={`rounded-lg py-2.5 font-sans font-semibold text-[15px] transition-colors ${modo === m ? 'bg-white text-[#131313] shadow-sm' : 'text-[#62666d] hover:text-[#131313]'}`}>
                      {m === 'login' ? t.tabAccedi : t.tabRegistrati}
                    </button>
                  ))}
                </div>

                <h2 className="font-sans font-bold text-[22px] text-[#131313] mt-4">{modo === 'registra' ? t.titoloRegistra : t.titoloLogin}</h2>
                <p className="font-sans text-[15px] text-[#62666d] mt-1">
                  {motivo?.tipo === 'avvisa'
                    ? (modo === 'registra' ? TESTI_AVVISA[lang].reg : TESTI_AVVISA[lang].login)
                    : motivo?.tipo === 'salva'
                    ? (modo === 'registra' ? (motivo.lettera ? ts.regLet : ts.regArt) : (motivo.lettera ? ts.loginLet : ts.loginArt))
                    : t.sotto}
                </p>

                {/* Spunte prima dei bottoni Google/Microsoft/Facebook e della registrazione: valgono per entrambi
                    (Cirano, 27.11.2026). Nella scheda Accedi compaiono solo se ci sono i bottoni social. */}
                {(modo === 'registra' || social.length > 0) && (
                  <div className="mt-4 space-y-3">
                    {([[t.flagCond, '/condizioni', okCond, setOkCond], [t.flagPriv, '/privacy', okPriv, setOkPriv]] as const).map(([[a, link, b], pag, val, set]) => (
                      <label key={pag} className="flex items-start gap-3 cursor-pointer font-sans text-[15px] leading-[22px] text-[#131313]">
                        <input type="checkbox" checked={val} onChange={e => set(e.target.checked)}
                          className="mt-0.5 w-5 h-5 shrink-0 rounded accent-[#007a3d] cursor-pointer" />
                        <span>{a}<a href={`${lang === 'it' ? '' : '/' + lang}${pag}`} target="_blank" rel="noopener" className="font-semibold text-[#007a3d] hover:underline">{link}</a>{b} *</span>
                      </label>
                    ))}
                  </div>
                )}

                {social.length > 0 && (
                  <>
                    {/* bottone largo quanto logo e scritta, centrato (Cirano, 19.11.2026) */}
                    <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                      {PROVIDER.filter(p => social.includes(p.id)).map(p => (
                        <a key={p.id} aria-disabled={!(okCond && okPriv)} onClick={e => { if (!(okCond && okPriv)) e.preventDefault() }} href={`${ADMIN}/api/pubblico/auth/oauth/${p.id}?ritorno=${encodeURIComponent(ritorno)}&origine=${encodeURIComponent(origineIscrizione(motivoOrigine))}&consensi=1`}
                          className={`inline-flex items-center justify-center gap-3 rounded-xl border border-[#d9dde3] bg-white px-6 py-3 font-sans font-medium text-[15px] text-[#131313] transition-colors ${okCond && okPriv ? 'hover:bg-[#f5f6f7]' : 'opacity-50 cursor-not-allowed'}`}>
                          {p.icona}{t.con(p.nome)}
                        </a>
                      ))}
                    </div>
                    <div className="flex items-center gap-3 mt-4 font-sans text-[13px] text-[#62666d]">
                      <span className="h-px flex-1 bg-[#e3e5e8]" />{t.oppure}<span className="h-px flex-1 bg-[#e3e5e8]" />
                    </div>
                  </>
                )}

                <form onSubmit={e => { e.preventDefault(); invia() }} className="mt-4">
                  {nota && <p className="font-sans text-[14px] leading-5 text-[#0b5e30] bg-[#e8f4ec] rounded-lg px-3 py-2.5 mb-4">{nota}</p>}

                  {/* Due campi per riga da tablet in su (Cirano, 19.11.2026), così il popup sta tutto nello schermo:
                      Accedi = email | password; Registrati = nome e cognome | email, sotto la password */}
                  <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
                  {modo === 'registra' && (
                    <label className="block min-w-0"><span className={etichetta}>{t.nome}</span>
                      <input value={nome} onChange={e => setNome(e.target.value)} className={campo} autoComplete="name" />
                    </label>
                  )}
                  <label className="block min-w-0"><span className={etichetta}>{t.email}</span>
                    <div className="relative">
                      <input value={email} onChange={e => { setEmail(e.target.value); setErr('') }} onBlur={() => verificaEmail(email)}
                        type="email" className={campo} autoComplete="email" placeholder={t.segnapostoEmail} />
                      {controllo && <span className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-[#007a3d] border-t-transparent animate-spin" aria-hidden />}
                    </div>
                  </label>

                  <label className="block min-w-0">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className={etichetta}>{modo === 'login' ? t.password : t.nuovaPassword}</span>
                      {modo === 'login' && <button type="button" onClick={() => vaiA('reset')} className="font-sans text-[13px] font-medium text-[#007a3d] hover:underline">{t.dimenticata}</button>}
                    </span>
                    <div className="relative">
                      <input value={password} onChange={e => setPassword(e.target.value)} type={vedi ? 'text' : 'password'} className={`${campo} pr-12`}
                        autoComplete={modo === 'login' ? 'current-password' : 'new-password'} />
                      <button type="button" onClick={() => setVedi(v => !v)} aria-label={vedi ? t.nascondi : t.mostra}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#8a9099] hover:text-[#131313]">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
                          {vedi && <path d="M3 3l18 18" />}
                        </svg>
                      </button>
                    </div>
                    {modo === 'registra' && <span className="block font-sans text-[13px] text-[#62666d] mt-1.5">{t.minimo}</span>}
                  </label>
                  </div>

                  {mostraCaptcha && <div ref={tsRef} className="mt-5 flex justify-center min-h-[65px]" />}

                  {err && <p className="font-sans text-[14px] text-[#c30d0d] mt-3">{err}</p>}

                  <button type="submit" disabled={invio || !pronto} className={`${bottone} mt-5`}>
                    {modo === 'login' ? t.accedi : t.registrati}
                  </button>
                </form>
              </>
            )}

            <div className="mt-5 pt-4 border-t border-[#eceef0] flex justify-center gap-1.5">
              {(['it', 'de', 'fr', 'en'] as Lang[]).map(l => (
                <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
                  className={`min-w-[40px] rounded-lg px-2.5 py-1 font-sans font-semibold text-[13px] uppercase transition-colors ${lang === l ? 'bg-[#007a3d] text-white' : 'text-[#62666d] hover:text-[#131313]'}`}>{l}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  , document.body)
}
