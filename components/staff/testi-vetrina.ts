import type { Lang } from '@/lib/i18n'

// Lavora con noi: dal 24.11.2026 proposta B (posti nell'apertura scura, titolo «Cerchiamo staff per questi eventi»).
// Prima: versione «posti in vetrina» (proposta A, scelta da Cirano il 17.11.2026):
// i posti aperti subito sotto l'apertura, poi una fascia «In breve» (Dove, Chi cerchiamo,
// Come funziona) presa dalla proposta B. Testi brevi, quattro lingue.

export type TestiVetrina = {
  h1: string; sotto: (ore: number) => string
  postiAperti: string; riepilogo: (eventi: number, posti: number | null) => string
  liberi: (liberi: number, totale: number) => string; completo: string; ruoliN: (n: number) => string
  nessunPosto: string; nessunPostoSotto: string; registrati: string
  dove: string; chi: string; come: string
  chiRighe: [string, string, string]; comeRighe: [string, string, string]
  ilTuoProfilo: string
}

export const TESTI_VETRINA: Record<Lang, TestiVetrina> = {
  it: {
    h1: 'Cerchiamo staff per questi eventi', sotto: ore => `Turni di ${ore} ore · compenso o biglietto omaggio`,
    postiAperti: 'Posti aperti', riepilogo: (e, p) => `${e} ${e === 1 ? 'evento' : 'eventi'}${p != null ? ` · ${p} ${p === 1 ? 'posto' : 'posti'}` : ''}`,
    liberi: (l, tot) => `${l} ${l === 1 ? 'posto libero' : 'posti liberi'} su ${tot}`, completo: 'Al completo', ruoliN: n => `${n} ${n === 1 ? 'ruolo' : 'ruoli'}`,
    nessunPosto: 'Al momento nessun posto aperto', nessunPostoSotto: 'Registrati e compila il profilo: ti scriviamo quando cerchiamo staff.', registrati: 'Registrati',
    dove: 'Dove', chi: 'Chi cerchiamo', come: 'Come funziona',
    chiRighe: ['Hostess e promoter', 'Fotografi', 'Video e interviste'], comeRighe: ['Scegli l’evento', 'Candidati', 'Conferma per email'],
    ilTuoProfilo: 'I tuoi dati e le tue candidature',
  },
  de: {
    h1: 'Wir suchen Staff für diese Events', sotto: ore => `Schichten von ${ore} Stunden · Bezahlung oder Gratisticket`,
    postiAperti: 'Offene Stellen', riepilogo: (e, p) => `${e} ${e === 1 ? 'Event' : 'Events'}${p != null ? ` · ${p} ${p === 1 ? 'Platz' : 'Plätze'}` : ''}`,
    liberi: (l, tot) => `${l} von ${tot} ${tot === 1 ? 'Platz' : 'Plätzen'} frei`, completo: 'Ausgebucht', ruoliN: n => `${n} ${n === 1 ? 'Rolle' : 'Rollen'}`,
    nessunPosto: 'Im Moment keine offenen Stellen', nessunPostoSotto: 'Registriere dich und fülle dein Profil aus: Wir schreiben dir, sobald wir ein Team suchen.', registrati: 'Registrieren',
    dove: 'Wo', chi: 'Wen wir suchen', come: 'So funktioniert’s',
    chiRighe: ['Hostessen und Promoter', 'Fotografen', 'Video und Interviews'], comeRighe: ['Event wählen', 'Bewerben', 'Bestätigung per E-Mail'],
    ilTuoProfilo: 'Deine Angaben und deine Bewerbungen',
  },
  fr: {
    h1: 'Nous cherchons du staff pour ces événements', sotto: ore => `Services de ${ore} heures · rémunération ou billet offert`,
    postiAperti: 'Postes ouverts', riepilogo: (e, p) => `${e} ${e === 1 ? 'événement' : 'événements'}${p != null ? ` · ${p} ${p === 1 ? 'poste' : 'postes'}` : ''}`,
    liberi: (l, tot) => `${l} ${l === 1 ? 'poste libre' : 'postes libres'} sur ${tot}`, completo: 'Complet', ruoliN: n => `${n} ${n === 1 ? 'rôle' : 'rôles'}`,
    nessunPosto: 'Aucun poste ouvert pour le moment', nessunPostoSotto: 'Inscrivez-vous et remplissez votre profil : nous vous écrivons dès que nous cherchons du staff.', registrati: 'S’inscrire',
    dove: 'Où', chi: 'Qui nous cherchons', come: 'Comment ça marche',
    chiRighe: ['Hôtesses et promoteurs', 'Photographes', 'Vidéo et interviews'], comeRighe: ['Choisissez l’événement', 'Postulez', 'Confirmation par e-mail'],
    ilTuoProfilo: 'Vos données et vos candidatures',
  },
  en: {
    h1: 'We are looking for staff for these events', sotto: ore => `${ore}-hour shifts · paid or free ticket`,
    postiAperti: 'Open positions', riepilogo: (e, p) => `${e} ${e === 1 ? 'event' : 'events'}${p != null ? ` · ${p} ${p === 1 ? 'place' : 'places'}` : ''}`,
    liberi: (l, tot) => `${l} of ${tot} ${tot === 1 ? 'place' : 'places'} free`, completo: 'Full', ruoliN: n => `${n} ${n === 1 ? 'role' : 'roles'}`,
    nessunPosto: 'No open positions right now', nessunPostoSotto: 'Sign up and fill in your profile: we will email you when we need staff.', registrati: 'Sign up',
    dove: 'Where', chi: 'Who we look for', come: 'How it works',
    chiRighe: ['Hosts and promoters', 'Photographers', 'Video and interviews'], comeRighe: ['Pick the event', 'Apply', 'Confirmation by email'],
    ilTuoProfilo: 'Your details and applications',
  },
}
