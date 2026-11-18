// Linee editoriali della testata nelle 4 lingue (approvate da Cirano il 13.10.2026).
// Google le cerca sulle testate giornalistiche: la pagina e' collegata nei dati strutturati
// (publishingPrinciples in lib/schema.ts) e nel footer.

export type Lang = 'it' | 'de' | 'fr' | 'en'

export const LINEE_TITOLO: Record<Lang, string> = {
  it: 'Linee editoriali',
  de: 'Redaktionelle Richtlinien',
  fr: 'Principes éditoriaux',
  en: 'Editorial guidelines',
}

const MAIL = <a href="mailto:redazione@tuttoitalia.ch">redazione@tuttoitalia.ch</a>

const CORPO: Record<Lang, React.ReactNode> = {
  it: (<>
    <h2>Chi siamo</h2>
    <p>tuttoItalia.ch è il primo giornale online in lingua italiana in Svizzera. Esce dal 2003 ed è pubblicato da TuttoItalia GmbH, Zurigo (UID CHE-112.327.968). Racconta la vita della comunità italiana in Svizzera: eventi, cultura, gastronomia, attualità, sport, servizi. Pubblichiamo in italiano, tedesco, francese e inglese.</p>
    <p>Responsabile della redazione: <strong>Cirano Tondi</strong>.</p>
    <h2>Chi scrive</h2>
    <p>Ogni articolo è firmato. Il nome dell’autore porta alla sua pagina, con ruolo, foto e tutti i suoi articoli. Gli articoli firmati «La Redazione» sono scritti dalla redazione nel suo insieme.</p>
    <h2>Come lavoriamo</h2>
    <p>Scriviamo di fatti che possiamo verificare: date, luoghi, prezzi e programmi vengono dalle fonti ufficiali (organizzatori, biglietterie, comunicati, enti pubblici). Quando un evento viene annullato o rinviato aggiorniamo la scheda.</p>
    <p>Le versioni in tedesco, francese e inglese riportano lo stesso contenuto dell’articolo italiano. Le prepariamo con strumenti di traduzione automatica; ogni traduzione viene poi ricontrollata da più persone della redazione.</p>
    <h2>Pubblicità e contenuti a pagamento</h2>
    <p>Gli articoli realizzati su richiesta di un’azienda o di un organizzatore, a pagamento, portano sopra il titolo la dicitura «In collaborazione con» seguita dal nome del committente. I banner sono sempre segnalati con l’etichetta «Pubblicità». Quando siamo Media Partner di un evento lo dichiariamo.</p>
    <h2>Lettere dei lettori</h2>
    <p>Le lettere dei lettori sono pubblicate come le riceviamo, senza modifiche. Sono indicate come «Lettera di un lettore». Le opinioni sono di chi scrive.</p>
    <h2>Segnalazioni ed errori</h2>
    <p>Se trovate un errore in un articolo o volete segnalarci qualcosa scriveteci a {MAIL}. Verifichiamo ogni segnalazione e correggiamo il testo quando serve.</p>
  </>),
  de: (<>
    <h2>Wer wir sind</h2>
    <p>tuttoItalia.ch ist die erste italienischsprachige Online-Zeitung der Schweiz. Sie erscheint seit 2003 und wird von der TuttoItalia GmbH, Zürich (UID CHE-112.327.968), herausgegeben. Sie berichtet über das Leben der italienischen Gemeinschaft in der Schweiz: Veranstaltungen, Kultur, Gastronomie, Aktuelles, Sport, Dienstleistungen. Wir publizieren auf Italienisch, Deutsch, Französisch und Englisch.</p>
    <p>Verantwortlich für die Redaktion: <strong>Cirano Tondi</strong>.</p>
    <h2>Wer schreibt</h2>
    <p>Jeder Artikel ist gezeichnet. Der Name der Autorin oder des Autors führt zur persönlichen Seite mit Funktion, Foto und allen Artikeln. Artikel mit der Signatur «La Redazione» stammen von der gesamten Redaktion.</p>
    <h2>Wie wir arbeiten</h2>
    <p>Wir schreiben über überprüfbare Fakten: Daten, Orte, Preise und Programme stammen aus offiziellen Quellen (Veranstalter, Ticketanbieter, Medienmitteilungen, Behörden). Wird eine Veranstaltung abgesagt oder verschoben, aktualisieren wir die Seite.</p>
    <p>Die deutschen, französischen und englischen Fassungen geben denselben Inhalt wie der italienische Artikel wieder. Wir erstellen sie mit maschinellen Übersetzungswerkzeugen; jede Übersetzung wird anschliessend von mehreren Personen der Redaktion geprüft.</p>
    <h2>Werbung und bezahlte Inhalte</h2>
    <p>Artikel, die im Auftrag und gegen Bezahlung eines Unternehmens oder Veranstalters entstehen, tragen über dem Titel den Hinweis «In Zusammenarbeit mit» und den Namen des Auftraggebers. Banner sind immer mit «Werbung» gekennzeichnet. Sind wir Medienpartner einer Veranstaltung, weisen wir darauf hin.</p>
    <h2>Leserbriefe</h2>
    <p>Leserbriefe veröffentlichen wir so, wie wir sie erhalten, ohne Änderungen. Wir kennzeichnen sie als «Leserbrief». Die Meinungen sind jene der Verfasserinnen und Verfasser.</p>
    <h2>Hinweise und Fehler</h2>
    <p>Wenn du einen Fehler in einem Artikel findest oder uns etwas melden möchtest, schreib uns an {MAIL}. Wir prüfen jeden Hinweis und korrigieren den Text, wo nötig.</p>
  </>),
  fr: (<>
    <h2>Qui sommes-nous</h2>
    <p>tuttoItalia.ch est le premier journal en ligne de langue italienne en Suisse. Il paraît depuis 2003 et est édité par TuttoItalia GmbH, Zurich (IDE CHE-112.327.968). Il raconte la vie de la communauté italienne en Suisse : événements, culture, gastronomie, actualité, sport, services. Nous publions en italien, allemand, français et anglais.</p>
    <p>Responsable de la rédaction : <strong>Cirano Tondi</strong>.</p>
    <h2>Qui écrit</h2>
    <p>Chaque article est signé. Le nom de l’auteur mène à sa page, avec sa fonction, sa photo et tous ses articles. Les articles signés « La Redazione » sont écrits par l’ensemble de la rédaction.</p>
    <h2>Comment nous travaillons</h2>
    <p>Nous écrivons sur des faits vérifiables : dates, lieux, prix et programmes proviennent de sources officielles (organisateurs, billetteries, communiqués, administrations). Lorsqu’un événement est annulé ou reporté, nous mettons la page à jour.</p>
    <p>Les versions allemande, française et anglaise reprennent le contenu de l’article italien. Nous les préparons avec des outils de traduction automatique ; chaque traduction est ensuite relue par plusieurs personnes de la rédaction.</p>
    <h2>Publicité et contenus payants</h2>
    <p>Les articles réalisés à la demande d’une entreprise ou d’un organisateur, contre rémunération, portent au-dessus du titre la mention « En collaboration avec » suivie du nom du commanditaire. Les bannières sont toujours signalées par l’étiquette « Publicité ». Lorsque nous sommes Media Partner d’un événement, nous l’indiquons.</p>
    <h2>Lettres des lecteurs</h2>
    <p>Les lettres des lecteurs sont publiées telles que nous les recevons, sans modification. Elles sont signalées comme « Lettre d’un lecteur ». Les opinions sont celles de leurs auteurs.</p>
    <h2>Signalements et erreurs</h2>
    <p>Si vous trouvez une erreur dans un article ou souhaitez nous signaler quelque chose, écrivez-nous à {MAIL}. Nous vérifions chaque signalement et corrigeons le texte si nécessaire.</p>
  </>),
  en: (<>
    <h2>Who we are</h2>
    <p>tuttoItalia.ch is the first Italian-language online newspaper in Switzerland. It has been published since 2003 by TuttoItalia GmbH, Zurich (UID CHE-112.327.968). It covers the life of the Italian community in Switzerland: events, culture, food, current affairs, sport, services. We publish in Italian, German, French and English.</p>
    <p>Editor in charge: <strong>Cirano Tondi</strong>.</p>
    <h2>Who writes</h2>
    <p>Every article is signed. The author’s name links to their page, with role, photo and all their articles. Articles signed “La Redazione” are written by the editorial team as a whole.</p>
    <h2>How we work</h2>
    <p>We write about facts we can verify: dates, venues, prices and programmes come from official sources (organisers, ticket sellers, press releases, public bodies). When an event is cancelled or postponed, we update the page.</p>
    <p>The German, French and English versions carry the same content as the Italian article. We prepare them with machine translation tools; every translation is then checked by several members of the editorial team.</p>
    <h2>Advertising and paid content</h2>
    <p>Articles produced at the request of a company or organiser, for payment, carry the line “In collaboration with” followed by the client’s name above the headline. Banners are always marked “Advertising”. When we are Media Partner of an event, we say so.</p>
    <h2>Readers’ letters</h2>
    <p>Readers’ letters are published as we receive them, without changes. They are marked “Reader’s letter”. The opinions are those of the writers.</p>
    <h2>Reports and errors</h2>
    <p>If you find an error in an article or want to report something to us, write to {MAIL}. We check every report and correct the text where needed.</p>
  </>),
}

export default function LineeEditoriali({ lang }: { lang: Lang }) {
  return (
    <div className="container-tt py-10 max-w-3xl">
      <div className="bordered-title"><h1 className="bt-heading text-[26px]">{LINEE_TITOLO[lang]}</h1></div>
      <div className="article-body">{CORPO[lang]}</div>
    </div>
  )
}
