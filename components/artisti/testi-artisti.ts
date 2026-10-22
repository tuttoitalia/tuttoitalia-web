import type { Lang } from '@/lib/i18n'

// Testi delle pagine /artisti (elenco) e /artisti/<slug> nelle quattro lingue.

export const TA: Record<Lang, {
  artisti: string
  titoloElenco: string
  introElenco: string
  metaElenco: string
  nessunArtista: string
  date: (n: number) => string
  nessunaData: string
  prossima: (quando: string, dove: string) => string
  inSvizzera: (quando: string, dove: string) => string
  metaTitolo: (nome: string, anno: string) => string
  metaDescr: (nome: string, n: number) => string
  metaDescrVuota: (nome: string) => string
  sottotitolo: (n: number) => string
  senzaDate: (nome: string) => string
  sitoUfficiale: string
  eventiTuttoitalia: (nome: string) => string
  giaPassati: (nome: string) => string
  tuttiGliArtisti: string
  paginaArtista: (nome: string) => string
  tourInCorso: string
}> = {
  it: {
    artisti: 'Artisti',
    titoloElenco: 'Artisti italiani: tour e concerti',
    introElenco: 'Le prossime date degli artisti italiani in Svizzera, in Italia e nel resto del mondo, aggiornate ogni giorno dalle fonti ufficiali. Per ogni artista trovi anche gli articoli e le foto della redazione.',
    metaElenco: 'Tour e concerti degli artisti italiani: tutte le prossime date in Svizzera, in Italia e nel mondo, con articoli e foto di Tuttoitalia.',
    nessunArtista: 'Presto qui gli artisti italiani con le loro date.',
    date: n => (n === 1 ? '1 data in programma' : `${n} date in programma`),
    nessunaData: 'Nessuna data annunciata',
    prossima: (q, d) => `Prossima: ${q}, ${d}`,
    inSvizzera: (q, d) => `In Svizzera: ${q}, ${d}`,
    metaTitolo: (nome, anno) => `${nome}: tour ${anno}, date e concerti`,
    metaDescr: (nome, n) => `${nome}: ${n === 1 ? 'la prossima data' : `tutte le ${n} prossime date`} in Svizzera, in Italia e nel mondo, con biglietti, articoli e foto di Tuttoitalia.`,
    metaDescrVuota: nome => `${nome}: concerti, articoli e foto su Tuttoitalia. Le nuove date compaiono qui appena vengono annunciate.`,
    sottotitolo: n => (n === 1 ? '1 data in programma nel mondo' : `${n} date in programma nel mondo`),
    senzaDate: nome => `Al momento ${nome} non ha date annunciate. La pagina si aggiorna ogni giorno: le nuove date compaiono qui appena vengono pubblicate.`,
    sitoUfficiale: 'Sito ufficiale',
    eventiTuttoitalia: nome => `${nome} nel calendario di Tuttoitalia`,
    giaPassati: nome => `${nome}: eventi già passati`,
    tuttiGliArtisti: 'Tutti gli artisti',
    paginaArtista: nome => `Tutte le date, gli articoli e le foto di ${nome}`,
    tourInCorso: 'Tour in corso',
  },
  de: {
    artisti: 'Künstler',
    titoloElenco: 'Italienische Künstler: Tourneen und Konzerte',
    introElenco: 'Die nächsten Termine italienischer Künstler in der Schweiz, in Italien und im Rest der Welt, täglich aus den offiziellen Quellen aktualisiert. Zu jedem Künstler findest du auch die Artikel und Fotos der Redaktion.',
    metaElenco: 'Tourneen und Konzerte italienischer Künstler: alle nächsten Termine in der Schweiz, in Italien und weltweit, mit Artikeln und Fotos von Tuttoitalia.',
    nessunArtista: 'Bald findest du hier italienische Künstler mit ihren Terminen.',
    date: n => (n === 1 ? '1 geplanter Termin' : `${n} geplante Termine`),
    nessunaData: 'Keine Termine angekündigt',
    prossima: (q, d) => `Nächster Termin: ${q}, ${d}`,
    inSvizzera: (q, d) => `In der Schweiz: ${q}, ${d}`,
    metaTitolo: (nome, anno) => `${nome}: Tour ${anno}, Termine und Konzerte`,
    metaDescr: (nome, n) => `${nome}: ${n === 1 ? 'der nächste Termin' : `alle ${n} nächsten Termine`} in der Schweiz, in Italien und weltweit, mit Tickets, Artikeln und Fotos von Tuttoitalia.`,
    metaDescrVuota: nome => `${nome}: Konzerte, Artikel und Fotos auf Tuttoitalia. Neue Termine erscheinen hier, sobald sie angekündigt werden.`,
    sottotitolo: n => (n === 1 ? '1 geplanter Termin weltweit' : `${n} geplante Termine weltweit`),
    senzaDate: nome => `Zurzeit hat ${nome} keine angekündigten Termine. Die Seite wird täglich aktualisiert: Neue Termine erscheinen hier, sobald sie veröffentlicht werden.`,
    sitoUfficiale: 'Offizielle Website',
    eventiTuttoitalia: nome => `${nome} im Kalender von Tuttoitalia`,
    giaPassati: nome => `${nome}: vergangene Events`,
    tuttiGliArtisti: 'Alle Künstler',
    paginaArtista: nome => `Alle Termine, Artikel und Fotos von ${nome}`,
    tourInCorso: 'Aktuelle Tour',
  },
  fr: {
    artisti: 'Artistes',
    titoloElenco: 'Artistes italiens : tournées et concerts',
    introElenco: 'Les prochaines dates des artistes italiens en Suisse, en Italie et dans le reste du monde, mises à jour chaque jour depuis les sources officielles. Pour chaque artiste, tu trouves aussi les articles et les photos de la rédaction.',
    metaElenco: 'Tournées et concerts des artistes italiens : toutes les prochaines dates en Suisse, en Italie et dans le monde, avec les articles et les photos de Tuttoitalia.',
    nessunArtista: 'Bientôt ici les artistes italiens avec leurs dates.',
    date: n => (n === 1 ? '1 date prévue' : `${n} dates prévues`),
    nessunaData: 'Aucune date annoncée',
    prossima: (q, d) => `Prochaine date : ${q}, ${d}`,
    inSvizzera: (q, d) => `En Suisse : ${q}, ${d}`,
    metaTitolo: (nome, anno) => `${nome} : tournée ${anno}, dates et concerts`,
    metaDescr: (nome, n) => `${nome} : ${n === 1 ? 'la prochaine date' : `les ${n} prochaines dates`} en Suisse, en Italie et dans le monde, avec billets, articles et photos de Tuttoitalia.`,
    metaDescrVuota: nome => `${nome} : concerts, articles et photos sur Tuttoitalia. Les nouvelles dates apparaissent ici dès qu’elles sont annoncées.`,
    sottotitolo: n => (n === 1 ? '1 date prévue dans le monde' : `${n} dates prévues dans le monde`),
    senzaDate: nome => `Pour le moment, ${nome} n’a pas de dates annoncées. La page est mise à jour chaque jour : les nouvelles dates apparaissent ici dès leur publication.`,
    sitoUfficiale: 'Site officiel',
    eventiTuttoitalia: nome => `${nome} dans le calendrier de Tuttoitalia`,
    giaPassati: nome => `${nome} : événements passés`,
    tuttiGliArtisti: 'Tous les artistes',
    paginaArtista: nome => `Toutes les dates, les articles et les photos de ${nome}`,
    tourInCorso: 'Tournée en cours',
  },
  en: {
    artisti: 'Artists',
    titoloElenco: 'Italian artists: tours and concerts',
    introElenco: 'Upcoming dates of Italian artists in Switzerland, in Italy and around the world, updated every day from the official sources. For each artist you also find the articles and photos of our newsroom.',
    metaElenco: 'Tours and concerts of Italian artists: all upcoming dates in Switzerland, in Italy and worldwide, with articles and photos from Tuttoitalia.',
    nessunArtista: 'Italian artists and their dates will appear here soon.',
    date: n => (n === 1 ? '1 upcoming date' : `${n} upcoming dates`),
    nessunaData: 'No dates announced',
    prossima: (q, d) => `Next: ${q}, ${d}`,
    inSvizzera: (q, d) => `In Switzerland: ${q}, ${d}`,
    metaTitolo: (nome, anno) => `${nome}: ${anno} tour, dates and concerts`,
    metaDescr: (nome, n) => `${nome}: ${n === 1 ? 'the next date' : `all ${n} upcoming dates`} in Switzerland, in Italy and worldwide, with tickets, articles and photos from Tuttoitalia.`,
    metaDescrVuota: nome => `${nome}: concerts, articles and photos on Tuttoitalia. New dates appear here as soon as they are announced.`,
    sottotitolo: n => (n === 1 ? '1 upcoming date worldwide' : `${n} upcoming dates worldwide`),
    senzaDate: nome => `${nome} has no announced dates at the moment. This page is updated every day: new dates appear here as soon as they are published.`,
    sitoUfficiale: 'Official website',
    eventiTuttoitalia: nome => `${nome} in the Tuttoitalia calendar`,
    giaPassati: nome => `${nome}: past events`,
    tuttiGliArtisti: 'All artists',
    paginaArtista: nome => `All dates, articles and photos of ${nome}`,
    tourInCorso: 'Current tour',
  },
}
