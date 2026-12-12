// Pagine legali (Impressum e Informativa privacy) nelle 4 lingue del sito.
// Contenuto centralizzato qui; le pagine in app/(de|fr|en)?/impressum|privacy
// sono solo involucri che passano la lingua. Testi allineati alla sezione
// Compliance del gestionale.

import agbDati from '@/lib/agb-dati.json'

export type Lang = 'it' | 'de' | 'fr' | 'en'

export const IMPRESSUM_TITOLO: Record<Lang, string> = {
  it: 'Note legali',
  de: 'Impressum',
  fr: 'Mentions légales',
  en: 'Legal notice',
}
export const PRIVACY_TITOLO: Record<Lang, string> = {
  it: 'Informativa sulla privacy',
  de: 'Datenschutzerklärung',
  fr: 'Politique de confidentialité',
  en: 'Privacy policy',
}

function Guscio({ titolo, children }: { titolo: string; children: React.ReactNode }) {
  return (
    <div className="container-tt py-10 max-w-3xl">
      <div className="bordered-title"><h1 className="bt-heading text-[26px]">{titolo}</h1></div>
      <div className="article-body">{children}</div>
    </div>
  )
}

export function Impressum({ lang }: { lang: Lang }) {
  return <Guscio titolo={IMPRESSUM_TITOLO[lang]}>{IMPRESSUM_BODY[lang]}</Guscio>
}
export function Privacy({ lang }: { lang: Lang }) {
  return <Guscio titolo={PRIVACY_TITOLO[lang]}>{PRIVACY_BODY[lang]}</Guscio>
}

const IMPRESSUM_BODY: Record<Lang, React.ReactNode> = {
  it: (<>
    <h3>Editore e responsabile</h3>
    <p><strong>TuttoItalia GmbH</strong><br />Hermetschloostrasse 77<br />8048 Zürich<br />Svizzera</p>
    <h3>Contatto</h3>
    <p>E-mail: <strong>administration@tuttoitalia.ch</strong><br />Telefono: <strong>044 506 30 52</strong></p>
    <h3>Iscrizione e identificazione</h3>
    <p>Registro di commercio del Cantone di Zurigo (GmbH, costituita l&apos;8.4.2005)<br />Numero d&apos;identificazione delle imprese (IDI): <strong>CHE-112.327.968</strong></p>
    <h3>Rappresentanza</h3>
    <p>Gerente con firma singola: <strong>Cirano Tondi</strong></p>
    <h3>Basi legali dell&apos;informativa</h3>
    <p>Le presenti indicazioni adempiono all&apos;obbligo di trasparenza per le offerte online previsto dall&apos;art. 3 cpv. 1 lett. s della Legge federale contro la concorrenza sleale (LCSl, RS 241).</p>
    <h3>Diritto d&apos;autore</h3>
    <p>I testi, le immagini, la grafica e gli altri contenuti di questo sito sono protetti dal diritto d&apos;autore ai sensi della Legge federale sul diritto d&apos;autore (LDA, RS 231.1). Ogni riproduzione, diffusione o utilizzo, anche parziale, richiede il consenso scritto di TuttoItalia GmbH o del titolare dei diritti.</p>
    <h3>Protezione dei dati</h3>
    <p>Il trattamento dei dati personali avviene nel rispetto della Legge federale sulla protezione dei dati (LPD, RS 235.1); i dettagli sono riportati nella nostra Informativa sulla privacy.</p>
    <h3>Esclusione di responsabilità</h3>
    <p>Nonostante la massima cura, l&apos;editore non garantisce l&apos;attualità, la correttezza e la completezza delle informazioni pubblicate ed esclude ogni responsabilità per i danni derivanti dal loro utilizzo. Per i contenuti dei siti terzi collegati rispondono esclusivamente i rispettivi gestori.</p>
    <h3>Diritto applicabile e foro</h3>
    <p>Si applica esclusivamente il diritto svizzero. Foro competente: Zurigo.</p>
  </>),
  de: (<>
    <h3>Herausgeber und verantwortlich</h3>
    <p><strong>TuttoItalia GmbH</strong><br />Hermetschloostrasse 77<br />8048 Zürich<br />Schweiz</p>
    <h3>Kontakt</h3>
    <p>E-Mail: <strong>administration@tuttoitalia.ch</strong><br />Telefon: <strong>044 506 30 52</strong></p>
    <h3>Eintrag und Identifikation</h3>
    <p>Handelsregister des Kantons Zürich (GmbH, gegründet am 8.4.2005)<br />Unternehmens-Identifikationsnummer (UID): <strong>CHE-112.327.968</strong></p>
    <h3>Vertretung</h3>
    <p>Geschäftsführer mit Einzelunterschrift: <strong>Cirano Tondi</strong></p>
    <h3>Rechtliche Grundlage der Angaben</h3>
    <p>Diese Angaben erfüllen die Informationspflicht für Online-Angebote gemäss Art. 3 Abs. 1 lit. s des Bundesgesetzes gegen den unlauteren Wettbewerb (UWG, SR 241).</p>
    <h3>Urheberrecht</h3>
    <p>Texte, Bilder, Grafiken und weitere Inhalte dieser Website sind urheberrechtlich geschützt im Sinne des Bundesgesetzes über das Urheberrecht (URG, SR 231.1). Jede Vervielfältigung, Verbreitung oder Verwendung, auch auszugsweise, bedarf der schriftlichen Zustimmung der TuttoItalia GmbH oder des Rechteinhabers.</p>
    <h3>Datenschutz</h3>
    <p>Die Bearbeitung von Personendaten erfolgt gemäss dem Bundesgesetz über den Datenschutz (DSG, SR 235.1); Einzelheiten finden Sie in unserer Datenschutzerklärung.</p>
    <h3>Haftungsausschluss</h3>
    <p>Trotz sorgfältiger Prüfung übernimmt der Herausgeber keine Gewähr für Aktualität, Richtigkeit und Vollständigkeit der veröffentlichten Informationen und schliesst jede Haftung für Schäden aus deren Nutzung aus. Für Inhalte verlinkter Websites Dritter sind ausschliesslich deren Betreiber verantwortlich.</p>
    <h3>Anwendbares Recht und Gerichtsstand</h3>
    <p>Es gilt ausschliesslich schweizerisches Recht. Gerichtsstand: Zürich.</p>
  </>),
  fr: (<>
    <h3>Éditeur et responsable</h3>
    <p><strong>TuttoItalia GmbH</strong><br />Hermetschloostrasse 77<br />8048 Zürich<br />Suisse</p>
    <h3>Contact</h3>
    <p>E-mail : <strong>administration@tuttoitalia.ch</strong><br />Téléphone : <strong>044 506 30 52</strong></p>
    <h3>Inscription et identification</h3>
    <p>Registre du commerce du canton de Zurich (Sàrl, constituée le 8.4.2005)<br />Numéro d&apos;identification des entreprises (IDE) : <strong>CHE-112.327.968</strong></p>
    <h3>Représentation</h3>
    <p>Gérant avec signature individuelle : <strong>Cirano Tondi</strong></p>
    <h3>Base légale des informations</h3>
    <p>Les présentes indications remplissent l&apos;obligation d&apos;information pour les offres en ligne prévue à l&apos;art. 3 al. 1 let. s de la Loi fédérale contre la concurrence déloyale (LCD, RS 241).</p>
    <h3>Droit d&apos;auteur</h3>
    <p>Les textes, images, graphiques et autres contenus de ce site sont protégés par le droit d&apos;auteur au sens de la Loi fédérale sur le droit d&apos;auteur (LDA, RS 231.1). Toute reproduction, diffusion ou utilisation, même partielle, requiert l&apos;accord écrit de TuttoItalia GmbH ou du titulaire des droits.</p>
    <h3>Protection des données</h3>
    <p>Le traitement des données personnelles est effectué conformément à la Loi fédérale sur la protection des données (LPD, RS 235.1) ; les détails figurent dans notre Politique de confidentialité.</p>
    <h3>Clause de non-responsabilité</h3>
    <p>Malgré tout le soin apporté, l&apos;éditeur ne garantit pas l&apos;actualité, l&apos;exactitude ni l&apos;exhaustivité des informations publiées et décline toute responsabilité pour les dommages résultant de leur utilisation. Les exploitants des sites tiers liés sont seuls responsables de leur contenu.</p>
    <h3>Droit applicable et for</h3>
    <p>Le droit suisse est seul applicable. For : Zurich.</p>
  </>),
  en: (<>
    <h3>Publisher and responsible entity</h3>
    <p><strong>TuttoItalia GmbH</strong><br />Hermetschloostrasse 77<br />8048 Zürich<br />Switzerland</p>
    <h3>Contact</h3>
    <p>Email: <strong>administration@tuttoitalia.ch</strong><br />Phone: <strong>044 506 30 52</strong></p>
    <h3>Registration and identification</h3>
    <p>Commercial Register of the Canton of Zurich (GmbH, incorporated on 8 April 2005)<br />Business Identification Number (UID): <strong>CHE-112.327.968</strong></p>
    <h3>Representation</h3>
    <p>Managing director with sole signature: <strong>Cirano Tondi</strong></p>
    <h3>Legal basis of these details</h3>
    <p>These particulars fulfil the information duty for online offerings under Art. 3 para. 1 let. s of the Federal Act against Unfair Competition (UCA, SR 241).</p>
    <h3>Copyright</h3>
    <p>The texts, images, graphics and other content on this website are protected by copyright under the Federal Act on Copyright (CopA, SR 231.1). Any reproduction, distribution or use, in whole or in part, requires the written consent of TuttoItalia GmbH or the rights holder.</p>
    <h3>Data protection</h3>
    <p>Personal data is processed in accordance with the Federal Act on Data Protection (FADP, SR 235.1); details are set out in our Privacy Policy.</p>
    <h3>Disclaimer</h3>
    <p>Despite careful review, the publisher does not warrant the timeliness, accuracy or completeness of the information published and excludes any liability for damages arising from its use. The operators of linked third-party sites are solely responsible for their content.</p>
    <h3>Applicable law and jurisdiction</h3>
    <p>Swiss law applies exclusively. Place of jurisdiction: Zurich.</p>
  </>),
}

const PRIVACY_BODY: Record<Lang, React.ReactNode> = {
  it: (<>
    <p>Versione del 12 dicembre 2026.</p>
    <h3>1. Titolare del trattamento</h3>
    <p>TuttoItalia GmbH, Hermetschloostrasse 77, 8048 Zürich (IDI CHE-112.327.968). Contatto per la protezione dei dati: <strong>administration@tuttoitalia.ch</strong>.</p>
    <h3>2. Quali dati trattiamo</h3>
    <ul>
      <li><strong>Dati di contatto</strong> che ci fornisci (nome, e-mail, telefono, azienda) tramite form, richieste, iscrizioni.</li>
      <li><strong>Dati dell&apos;account membro</strong>: nome, e-mail, password (salvata solo in forma cifrata, mai leggibile), lingua, data della registrazione e dell&apos;accettazione delle condizioni, partecipazioni ai concorsi, commenti e membership. Se ti registri con Google, Microsoft o Facebook riceviamo dal fornitore solo nome ed e-mail. Se confermi il cellulare trattiamo anche il numero.</li>
      <li><strong>Dati di iscrizione alla newsletter</strong> (e-mail, lingua, preferenze, data del consenso) e se apri le e-mail o clicchi i link, misurato con un&apos;immagine invisibile e collegato al tuo indirizzo e-mail. Puoi evitarlo bloccando le immagini nel tuo programma di posta.</li>
      <li><strong>Dati di clienti e fatturazione</strong> (dati aziendali, indirizzo, importi, pagamenti).</li>
      <li><strong>Dati di navigazione</strong> (indirizzo IP, dispositivo, pagine viste) a fini tecnici e statistici.</li>
    </ul>
    <h3>3. Finalità e basi</h3>
    <ul>
      <li>Erogare i nostri servizi e rispondere alle richieste (esecuzione del contratto o passi precontrattuali).</li>
      <li>Inviare la newsletter e comunicazioni (sulla base del tuo consenso, revocabile in ogni momento).</li>
      <li>Adempiere agli obblighi legali e contabili (conservazione 10 anni).</li>
      <li>Migliorare il sito e misurare l&apos;audience (interesse legittimo).</li>
    </ul>
    <h3>4. Comunicazione a fornitori e terzi</h3>
    <p>Per erogare i servizi ci avvaliamo di fornitori che trattano dati per nostro conto:</p>
    <ul>
      <li><strong>Hosting e infrastruttura</strong>: Hostpoint (CH), Vercel (USA), Supabase, Oracle Cloud (Zurigo).</li>
      <li><strong>Invio e-mail e newsletter</strong>: Amazon SES (Francoforte, UE), Listmonk.</li>
      <li><strong>Produttività e comunicazione</strong>: Google Workspace.</li>
      <li><strong>Statistiche</strong>: Google Analytics; con il consenso anche Microsoft Clarity (mappe dei clic).</li>
      <li><strong>Pagamenti</strong> (dove previsti): Stripe, PayPal.</li>
      <li><strong>Conferma del cellulare via SMS</strong>: Twilio (USA).</li>
      <li><strong>Protezione dai bot</strong>: Cloudflare Turnstile.</li>
      <li><strong>Accesso con account esterni</strong>: Google, Microsoft, Facebook, solo se scegli questa via.</li>
    </ul>
    <p>Non vendiamo i dati personali a terzi.</p>
    <h3>5. Trasferimento all&apos;estero</h3>
    <p>Alcuni fornitori hanno sede o server all&apos;estero (UE, USA). In questi casi assicuriamo garanzie adeguate (clausole contrattuali tipo o Paesi con protezione adeguata). Anche così resta un rischio che autorità straniere accedano ai dati secondo le leggi del loro Paese.</p>
    <h3>6. Durata di conservazione</h3>
    <p>Conserviamo i dati per il tempo necessario alle finalità: i dati contabili 10 anni per legge; i dati della newsletter fino alla revoca del consenso; i dati dell&apos;account finché non lo cancelli, i commenti pubblicati possono restare visibili con il solo nome; gli altri finché serve la relazione.</p>
    <p>Non prendiamo decisioni automatizzate che abbiano effetti giuridici nei tuoi confronti.</p>
    <h3>7. Sicurezza</h3>
    <p>Adottiamo misure tecniche e organizzative adeguate per proteggere i dati da accessi non autorizzati, perdita o abuso.</p>
    <h3>8. I tuoi diritti</h3>
    <p>Puoi chiedere in ogni momento accesso, rettifica, cancellazione o limitazione dei tuoi dati, opporti a un trattamento e revocare il consenso, scrivendo a <strong>administration@tuttoitalia.ch</strong>. Puoi inoltre rivolgerti all&apos;Incaricato federale della protezione dei dati e della trasparenza (IFPDT).</p>
    <h3>9. Cookie e Google Analytics</h3>
    <p>Il sito usa cookie tecnici necessari al funzionamento e Google Analytics per misurare in forma statistica l&apos;uso del sito. Google Analytics installa cookie e può trasferire dati a Google (anche negli USA); l&apos;indirizzo IP è trattato in forma abbreviata dove possibile. Puoi rifiutare questi cookie dal banner e disattivarli in ogni momento; per il funzionamento di base del sito non sono necessari.</p>
    <p>Solo se clicchi «Accetta» usiamo anche Microsoft Clarity: registra in forma anonima clic, scorrimento e movimenti sulle pagine per capire come migliorare il sito. I testi che scrivi nei campi non vengono registrati. Clarity installa cookie e può trasferire dati a Microsoft (anche negli USA).</p>
    <h3>10. Modifiche</h3>
    <p>Possiamo aggiornare questa informativa; fa fede la versione pubblicata sul sito con la sua data. Delle modifiche importanti avvisiamo i membri per e-mail o all&apos;accesso.</p>
  </>),
  de: (<>
    <p>Fassung vom 12. Dezember 2026.</p>
    <h3>1. Verantwortlicher</h3>
    <p>TuttoItalia GmbH, Hermetschloostrasse 77, 8048 Zürich (UID CHE-112.327.968). Kontakt für den Datenschutz: <strong>administration@tuttoitalia.ch</strong>.</p>
    <h3>2. Welche Daten wir bearbeiten</h3>
    <ul>
      <li><strong>Kontaktdaten</strong>, die Sie uns übermitteln (Name, E-Mail, Telefon, Firma) über Formulare, Anfragen, Anmeldungen.</li>
      <li><strong>Daten des Mitgliederkontos</strong>: Name, E-Mail, Passwort (nur verschlüsselt gespeichert, nie lesbar), Sprache, Datum der Registrierung und der Annahme der Bedingungen, Wettbewerbsteilnahmen, Kommentare und Mitgliedschaften. Bei Registrierung mit Google, Microsoft oder Facebook erhalten wir vom Anbieter nur Name und E-Mail. Bestätigen Sie Ihre Handynummer, bearbeiten wir auch diese.</li>
      <li><strong>Newsletter-Anmeldedaten</strong> (E-Mail, Sprache, Präferenzen, Zeitpunkt der Einwilligung) sowie, ob Sie E-Mails öffnen oder Links anklicken, gemessen mit einem unsichtbaren Bild und Ihrer E-Mail-Adresse zugeordnet. Sie können dies verhindern, indem Sie Bilder in Ihrem E-Mail-Programm blockieren.</li>
      <li><strong>Kunden- und Rechnungsdaten</strong> (Firmendaten, Adresse, Beträge, Zahlungen).</li>
      <li><strong>Nutzungsdaten</strong> (IP-Adresse, Gerät, aufgerufene Seiten) zu technischen und statistischen Zwecken.</li>
    </ul>
    <h3>3. Zwecke und Grundlagen</h3>
    <ul>
      <li>Erbringung unserer Leistungen und Beantwortung von Anfragen (Vertrag oder vorvertragliche Massnahmen).</li>
      <li>Versand des Newsletters und von Mitteilungen (auf Grundlage Ihrer jederzeit widerrufbaren Einwilligung).</li>
      <li>Erfüllung gesetzlicher und buchhalterischer Pflichten (Aufbewahrung 10 Jahre).</li>
      <li>Verbesserung der Website und Reichweitenmessung (berechtigtes Interesse).</li>
    </ul>
    <h3>4. Weitergabe an Dienstleister und Dritte</h3>
    <p>Für die Leistungserbringung setzen wir Dienstleister ein, die Daten in unserem Auftrag bearbeiten:</p>
    <ul>
      <li><strong>Hosting und Infrastruktur</strong>: Hostpoint (CH), Vercel (USA), Supabase, Oracle Cloud (Zürich).</li>
      <li><strong>E-Mail- und Newsletter-Versand</strong>: Amazon SES (Frankfurt, EU), Listmonk.</li>
      <li><strong>Produktivität und Kommunikation</strong>: Google Workspace.</li>
      <li><strong>Statistik</strong>: Google Analytics; mit Einwilligung auch Microsoft Clarity (Klick-Heatmaps).</li>
      <li><strong>Zahlungen</strong> (sofern vorgesehen): Stripe, PayPal.</li>
      <li><strong>Bestätigung der Handynummer per SMS</strong>: Twilio (USA).</li>
      <li><strong>Schutz vor Bots</strong>: Cloudflare Turnstile.</li>
      <li><strong>Anmeldung mit externen Konten</strong>: Google, Microsoft, Facebook, nur wenn Sie diesen Weg wählen.</li>
    </ul>
    <p>Wir verkaufen keine Personendaten an Dritte.</p>
    <h3>5. Übermittlung ins Ausland</h3>
    <p>Einige Dienstleister haben Sitz oder Server im Ausland (EU, USA). In diesen Fällen sorgen wir für angemessene Garantien (Standardvertragsklauseln oder Länder mit angemessenem Schutz). Auch so bleibt ein Risiko, dass ausländische Behörden nach dem Recht ihres Landes auf die Daten zugreifen.</p>
    <h3>6. Aufbewahrungsdauer</h3>
    <p>Wir bewahren Daten so lange auf, wie es für die Zwecke erforderlich ist: Buchhaltungsdaten 10 Jahre; Newsletter-Daten bis zum Widerruf der Einwilligung; Kontodaten bis Sie das Konto löschen, veröffentlichte Kommentare können nur mit dem Namen sichtbar bleiben; übrige Daten für die Dauer der Beziehung.</p>
    <p>Wir treffen keine automatisierten Entscheidungen mit rechtlichen Wirkungen für Sie.</p>
    <h3>7. Sicherheit</h3>
    <p>Wir treffen angemessene technische und organisatorische Massnahmen, um die Daten vor unbefugtem Zugriff, Verlust oder Missbrauch zu schützen.</p>
    <h3>8. Ihre Rechte</h3>
    <p>Sie können jederzeit Auskunft, Berichtigung, Löschung oder Einschränkung verlangen, einer Bearbeitung widersprechen und Ihre Einwilligung widerrufen: <strong>administration@tuttoitalia.ch</strong>. Zudem können Sie sich an den Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) wenden.</p>
    <h3>9. Cookies und Google Analytics</h3>
    <p>Die Website verwendet technisch notwendige Cookies sowie Google Analytics zur statistischen Messung der Nutzung. Google Analytics setzt Cookies und kann Daten an Google (auch in die USA) übermitteln; die IP-Adresse wird wo möglich gekürzt verarbeitet. Sie können diese Cookies über den Banner ablehnen und jederzeit deaktivieren; für den Grundbetrieb der Website sind sie nicht erforderlich.</p>
    <p>Nur wenn Sie auf «Akzeptieren» klicken, verwenden wir zusätzlich Microsoft Clarity: Es zeichnet Klicks, Scrollen und Bewegungen auf den Seiten anonym auf, damit wir die Website verbessern können. Texte, die Sie in Felder eingeben, werden nicht aufgezeichnet. Clarity setzt Cookies und kann Daten an Microsoft (auch in die USA) übermitteln.</p>
    <h3>10. Änderungen</h3>
    <p>Wir können diese Erklärung anpassen; massgebend ist die auf der Website veröffentlichte Fassung mit ihrem Datum. Über wesentliche Änderungen informieren wir die Mitglieder per E-Mail oder beim Login.</p>
  </>),
  fr: (<>
    <p>Version du 12 décembre 2026.</p>
    <h3>1. Responsable du traitement</h3>
    <p>TuttoItalia GmbH, Hermetschloostrasse 77, 8048 Zürich (IDE CHE-112.327.968). Contact protection des données : <strong>administration@tuttoitalia.ch</strong>.</p>
    <h3>2. Quelles données nous traitons</h3>
    <ul>
      <li><strong>Données de contact</strong> que vous nous transmettez (nom, e-mail, téléphone, entreprise) via formulaires, demandes, inscriptions.</li>
      <li><strong>Données du compte membre</strong> : nom, e-mail, mot de passe (enregistré uniquement sous forme chiffrée, jamais lisible), langue, date de l&apos;inscription et de l&apos;acceptation des conditions, participations aux concours, commentaires et abonnements. Si vous vous inscrivez avec Google, Microsoft ou Facebook, nous recevons du fournisseur uniquement le nom et l&apos;e-mail. Si vous confirmez votre portable, nous traitons aussi le numéro.</li>
      <li><strong>Données d&apos;inscription à la newsletter</strong> (e-mail, langue, préférences, date du consentement) ainsi que l&apos;ouverture des e-mails et les clics sur les liens, mesurés par une image invisible et rattachés à votre adresse e-mail. Vous pouvez l&apos;éviter en bloquant les images dans votre logiciel de messagerie.</li>
      <li><strong>Données clients et de facturation</strong> (données de l&apos;entreprise, adresse, montants, paiements).</li>
      <li><strong>Données de navigation</strong> (adresse IP, appareil, pages consultées) à des fins techniques et statistiques.</li>
    </ul>
    <h3>3. Finalités et bases</h3>
    <ul>
      <li>Fournir nos services et répondre aux demandes (contrat ou mesures précontractuelles).</li>
      <li>Envoyer la newsletter et des communications (sur la base de votre consentement, révocable à tout moment).</li>
      <li>Respecter les obligations légales et comptables (conservation 10 ans).</li>
      <li>Améliorer le site et mesurer l&apos;audience (intérêt légitime).</li>
    </ul>
    <h3>4. Communication à des prestataires et tiers</h3>
    <p>Pour fournir nos services, nous recourons à des prestataires qui traitent des données pour notre compte :</p>
    <ul>
      <li><strong>Hébergement et infrastructure</strong> : Hostpoint (CH), Vercel (USA), Supabase, Oracle Cloud (Zurich).</li>
      <li><strong>Envoi d&apos;e-mails et de newsletters</strong> : Amazon SES (Francfort, UE), Listmonk.</li>
      <li><strong>Productivité et communication</strong> : Google Workspace.</li>
      <li><strong>Statistiques</strong> : Google Analytics ; avec votre consentement aussi Microsoft Clarity (cartes des clics).</li>
      <li><strong>Paiements</strong> (le cas échéant) : Stripe, PayPal.</li>
      <li><strong>Confirmation du portable par SMS</strong> : Twilio (USA).</li>
      <li><strong>Protection contre les robots</strong> : Cloudflare Turnstile.</li>
      <li><strong>Connexion avec des comptes externes</strong> : Google, Microsoft, Facebook, seulement si vous choisissez cette voie.</li>
    </ul>
    <p>Nous ne vendons pas de données personnelles à des tiers.</p>
    <h3>5. Transfert à l&apos;étranger</h3>
    <p>Certains prestataires ont leur siège ou leurs serveurs à l&apos;étranger (UE, USA). Dans ces cas, nous assurons des garanties adéquates (clauses contractuelles types ou pays offrant une protection adéquate). Même ainsi, un risque subsiste que des autorités étrangères accèdent aux données selon le droit de leur pays.</p>
    <h3>6. Durée de conservation</h3>
    <p>Nous conservons les données aussi longtemps que nécessaire : données comptables 10 ans ; données de newsletter jusqu&apos;à la révocation du consentement ; données du compte jusqu&apos;à sa suppression, les commentaires publiés pouvant rester visibles avec le seul nom ; autres données pour la durée de la relation.</p>
    <p>Nous ne prenons aucune décision automatisée produisant des effets juridiques à votre égard.</p>
    <h3>7. Sécurité</h3>
    <p>Nous prenons des mesures techniques et organisationnelles adéquates pour protéger les données contre tout accès non autorisé, perte ou abus.</p>
    <h3>8. Vos droits</h3>
    <p>Vous pouvez à tout moment demander l&apos;accès, la rectification, l&apos;effacement ou la limitation, vous opposer à un traitement et révoquer votre consentement : <strong>administration@tuttoitalia.ch</strong>. Vous pouvez également vous adresser au Préposé fédéral à la protection des données et à la transparence (PFPDT).</p>
    <h3>9. Cookies et Google Analytics</h3>
    <p>Le site utilise des cookies techniques nécessaires ainsi que Google Analytics pour mesurer l&apos;utilisation du site de manière statistique. Google Analytics dépose des cookies et peut transférer des données à Google (y compris aux USA) ; l&apos;adresse IP est traitée sous forme abrégée lorsque c&apos;est possible. Vous pouvez refuser ces cookies via la bannière et les désactiver à tout moment ; ils ne sont pas nécessaires au fonctionnement de base du site.</p>
    <p>Seulement si vous cliquez sur «Accepter», nous utilisons aussi Microsoft Clarity : il enregistre de façon anonyme les clics, le défilement et les mouvements sur les pages pour nous aider à améliorer le site. Les textes saisis dans les champs ne sont pas enregistrés. Clarity dépose des cookies et peut transférer des données à Microsoft (y compris aux USA).</p>
    <h3>10. Modifications</h3>
    <p>Nous pouvons mettre à jour cette déclaration ; la version publiée sur le site avec sa date fait foi. Nous informons les membres des modifications importantes par e-mail ou lors de la connexion.</p>
  </>),
  en: (<>
    <p>Version of 12 December 2026.</p>
    <h3>1. Data controller</h3>
    <p>TuttoItalia GmbH, Hermetschloostrasse 77, 8048 Zürich (Business ID CHE-112.327.968). Data protection contact: <strong>administration@tuttoitalia.ch</strong>.</p>
    <h3>2. What data we process</h3>
    <ul>
      <li><strong>Contact data</strong> you provide (name, email, phone, company) via forms, enquiries, sign-ups.</li>
      <li><strong>Member account data</strong>: name, email, password (stored only in encrypted form, never readable), language, date of registration and of acceptance of the terms, contest entries, comments and memberships. If you register with Google, Microsoft or Facebook we receive only your name and email from the provider. If you confirm your mobile number we also process it.</li>
      <li><strong>Newsletter sign-up data</strong> (email, language, preferences, time of consent) and whether you open emails or click links, measured with an invisible image and linked to your email address. You can prevent this by blocking images in your email program.</li>
      <li><strong>Customer and billing data</strong> (company details, address, amounts, payments).</li>
      <li><strong>Usage data</strong> (IP address, device, pages viewed) for technical and statistical purposes.</li>
    </ul>
    <h3>3. Purposes and legal bases</h3>
    <ul>
      <li>Providing our services and answering enquiries (contract or pre-contractual steps).</li>
      <li>Sending the newsletter and communications (based on your consent, which you may withdraw at any time).</li>
      <li>Meeting legal and accounting obligations (10-year retention).</li>
      <li>Improving the website and measuring audience (legitimate interest).</li>
    </ul>
    <h3>4. Sharing with providers and third parties</h3>
    <p>To provide our services we use providers that process data on our behalf:</p>
    <ul>
      <li><strong>Hosting and infrastructure</strong>: Hostpoint (CH), Vercel (USA), Supabase, Oracle Cloud (Zurich).</li>
      <li><strong>Email and newsletter delivery</strong>: Amazon SES (Frankfurt, EU), Listmonk.</li>
      <li><strong>Productivity and communication</strong>: Google Workspace.</li>
      <li><strong>Statistics</strong>: Google Analytics; with your consent also Microsoft Clarity (click heatmaps).</li>
      <li><strong>Payments</strong> (where applicable): Stripe, PayPal.</li>
      <li><strong>Mobile number confirmation by SMS</strong>: Twilio (USA).</li>
      <li><strong>Bot protection</strong>: Cloudflare Turnstile.</li>
      <li><strong>Sign-in with external accounts</strong>: Google, Microsoft, Facebook, only if you choose this option.</li>
    </ul>
    <p>We do not sell personal data to third parties.</p>
    <h3>5. Transfers abroad</h3>
    <p>Some providers are based or host data abroad (EU, USA). In such cases we ensure appropriate safeguards (standard contractual clauses or countries with adequate protection). Even so, a risk remains that foreign authorities access the data under the laws of their country.</p>
    <h3>6. Retention</h3>
    <p>We keep data for as long as necessary: accounting data 10 years; newsletter data until consent is withdrawn; account data until you delete the account, published comments may remain visible with your name only; other data for the duration of the relationship.</p>
    <p>We do not take automated decisions with legal effects concerning you.</p>
    <h3>7. Security</h3>
    <p>We take appropriate technical and organisational measures to protect data against unauthorised access, loss or misuse.</p>
    <h3>8. Your rights</h3>
    <p>You may at any time request access, correction, deletion or restriction, object to processing and withdraw consent: <strong>administration@tuttoitalia.ch</strong>. You may also contact the Federal Data Protection and Information Commissioner (FDPIC).</p>
    <h3>9. Cookies and Google Analytics</h3>
    <p>The website uses technically necessary cookies as well as Google Analytics to measure site usage statistically. Google Analytics sets cookies and may transfer data to Google (including in the USA); the IP address is processed in truncated form where possible. You can refuse these cookies via the banner and disable them at any time; they are not required for the basic operation of the site.</p>
    <p>Only if you click «Accept» do we also use Microsoft Clarity: it records clicks, scrolling and movements on the pages anonymously to help us improve the site. Text you type into fields is not recorded. Clarity sets cookies and may transfer data to Microsoft (including in the USA).</p>
    <h3>10. Changes</h3>
    <p>We may update this statement; the version published on the website with its date prevails. We inform members of significant changes by email or at login.</p>
  </>),
}

// ── Condizioni d'uso (/condizioni): servono anche come «termini di servizio» per l'accesso
// con Google, Microsoft e Facebook. Aggiornate il 19.10.2026, integrate il 27.11.2026 (membership, blocco, modifiche).
export const CONDIZIONI_TITOLO: Record<Lang, string> = {
  it: 'Condizioni d\'uso',
  de: 'Nutzungsbedingungen',
  fr: 'Conditions d\'utilisation',
  en: 'Terms of use',
}
export function Condizioni({ lang }: { lang: Lang }) {
  return <Guscio titolo={CONDIZIONI_TITOLO[lang]}>{CONDIZIONI_BODY[lang]}</Guscio>
}

const CONDIZIONI_BODY: Record<Lang, React.ReactNode> = {
  it: (<>
    <p>Versione del 27 novembre 2026.</p>
    <h3>1. Gestore e ambito</h3>
    <p>Il sito tuttoitalia.ch con i suoi servizi (articoli, eventi, concorsi, commenti, annunci, bacheca lavoro, area membri) è gestito da <strong>TuttoItalia GmbH</strong>, Hermetschloostrasse 77, 8048 Zürich (IDI CHE-112.327.968). Usando il sito o creando un account accetti queste condizioni. Per singoli servizi, come i concorsi, possono valere regole aggiuntive pubblicate nella rispettiva pagina: in caso di contrasto prevalgono quelle.</p>
    <h3>2. Account membri</h3>
    <p>L&apos;account base è gratuito. Le membership a pagamento seguono il punto 13. Puoi registrarti con email e password oppure con un account Google, Microsoft o Facebook: in questo caso riceviamo dal fornitore solo il nome e l&apos;indirizzo email, mai la password. Ogni persona può avere un solo account. I dati indicati devono essere veritieri. Sei responsabile della riservatezza della tua password e di quanto avviene con il tuo account. Se sospetti un uso non autorizzato scrivici subito e cambia la password. Devi tenere aggiornati i tuoi dati. Se lasci usare il tuo account ad altri, rispondi di ciò che fanno come se lo avessi fatto tu. Registrandoti confermi di avere l&apos;esercizio dei diritti civili oppure il consenso del tuo rappresentante legale.</p>
    <p>Per creare un account e usare i servizi di TuttoItalia devi avere almeno 16 anni compiuti. Alla registrazione ti chiediamo la data di nascita.</p>
    <h3>3. Contenuti pubblicati dagli utenti</h3>
    <p>Commenti, domande, annunci, segnalazioni di eventi, lettere e foto che pubblichi restano tuoi. Sei tu a risponderne. Non sono ammessi contenuti illegali, offensivi, discriminatori, ingannevoli, pubblicitari non autorizzati o che violano diritti di terzi (diritto d&apos;autore, immagine, privacy). Pubblicando ci concedi il diritto gratuito, non esclusivo, di mostrare e diffondere questi contenuti sul sito, nella newsletter e sui nostri canali social, anche in forma abbreviata o tradotta. Possiamo moderare, modificare nella forma o rimuovere i contenuti che non rispettano queste regole.</p>
    <h3>4. Concorsi</h3>
    <p>La partecipazione ai concorsi è gratuita e personale. Valgono le condizioni indicate in ogni concorso (periodo, premi, estrazione). Le partecipazioni multiple con più account o con dati falsi vengono escluse. I premi non sono convertibili in denaro.</p>
    <h3>5. Collaborazione agli eventi</h3>
    <p>Candidarsi tramite la pagina «Lavora con noi» non dà diritto a un incarico. Le condizioni di ogni collaborazione (compiti, orari, compenso o biglietto omaggio) vengono comunicate per email al momento della conferma.</p>
    <h3>6. Contenuti di TuttoItalia</h3>
    <p>Testi, foto, video, grafica e marchi del sito sono protetti dal diritto d&apos;autore. Puoi condividere i link agli articoli. Ogni altra riproduzione richiede il nostro consenso scritto (vedi Note legali).</p>
    <h3>7. Servizi e link di terzi</h3>
    <p>Il sito rimanda a biglietterie, organizzatori e altri siti esterni. Acquisti di biglietti e altri rapporti avvengono direttamente con questi terzi, secondo le loro condizioni. Non rispondiamo dei loro contenuti, prezzi o servizi.</p>
    <h3>8. Disponibilità e responsabilità</h3>
    <p>Curiamo il sito con attenzione ma non garantiamo che sia sempre raggiungibile, privo di errori o completo. Date e orari degli eventi possono cambiare: fa fede l&apos;organizzatore. Nei limiti consentiti dalla legge escludiamo la responsabilità per danni derivanti dall&apos;uso del sito, salvo dolo o colpa grave. Sono esclusi in particolare la colpa lieve, i danni indiretti, il lucro cessato e la perdita di dati. Le interruzioni per manutenzione sono brevi e, quando possibile, negli orari di poco traffico.</p>
    <h3>9. Sospensione e cancellazione</h3>
    <p>Puoi cancellare il tuo account in qualsiasi momento dalla pagina «Il tuo account». Possiamo bloccare un account senza preavviso e senza costi se viola queste condizioni, se c&apos;è un sospetto di abuso o se la sicurezza del sito è a rischio. Per lo sblocco scrivici e identificati.</p>
    <h3>10. Protezione dei dati</h3>
    <p>Il trattamento dei dati personali è descritto nell&apos;Informativa sulla privacy.</p>
    <h3>11. Modifiche</h3>
    <p>Possiamo aggiornare queste condizioni. Vale la versione pubblicata sul sito. In caso di modifiche importanti avvisiamo i membri per email o all&apos;accesso. Se non accetti una modifica importante a tuo svantaggio puoi cancellare l&apos;account. Se continui a usarlo, la modifica vale come accettata.</p>
    <h3>12. Diritto applicabile e foro</h3>
    <p>Si applica il diritto svizzero. Foro competente: Zurigo, fatte salve le disposizioni imperative a tutela dei consumatori.</p>
    <h3>13. Membership a pagamento</h3>
    <p>Le membership Membro, Famiglia e Sostenitore si pagano in anticipo con Stripe o PayPal. Prezzi e vantaggi sono quelli indicati nella pagina della membership al momento dell&apos;acquisto. L&apos;abbonamento si rinnova automaticamente per lo stesso periodo finché non lo disdici. Puoi disdirlo in qualsiasi momento: i vantaggi restano attivi fino alla fine del periodo già pagato, poi l&apos;abbonamento termina. Resta salva la disdetta immediata per gravi motivi. Le modifiche di prezzo valgono solo dal rinnovo successivo e le comunichiamo prima. La membership è personale. Con la Famiglia vale per le persone indicate.</p>
    <p><strong>Rimborsi.</strong> Al primo acquisto di una membership annuale puoi chiedere entro 14 giorni il rimborso completo, scrivendo a administration@tuttoitalia.ch. Per il resto la disdetta vale alla fine del periodo pagato, senza rimborso dei mesi non goduti. Rimborsiamo la parte non goduta se smettiamo di fornire i vantaggi promessi o chiudiamo il servizio.</p>
    <p><strong>Clienti nell&apos;UE.</strong> Se abiti in uno Stato dell&apos;UE hai per legge 14 giorni di recesso dall&apos;acquisto. Prima del pagamento chiedi l&apos;attivazione immediata della membership e confermi di sapere che così perdi il diritto di recesso. Il rimborso di 14 giorni sul primo annuale resta valido.</p>
    <h3>14. Clausola di salvaguardia</h3>
    <p>Se una disposizione di queste condizioni non fosse valida, le altre restano valide. Al suo posto vale la regola più vicina al suo scopo.</p>
    <h3>Contatto</h3>
    <p><strong>administration@tuttoitalia.ch</strong></p>
  </>),
  de: (<>
    <p>Fassung vom 27. November 2026.</p>
    <h3>1. Betreiberin und Geltungsbereich</h3>
    <p>Die Website tuttoitalia.ch mit ihren Diensten (Artikel, Events, Wettbewerbe, Kommentare, Inserate, Stellenbörse, Mitgliederbereich) wird von der <strong>TuttoItalia GmbH</strong>, Hermetschloostrasse 77, 8048 Zürich (UID CHE-112.327.968) betrieben. Mit der Nutzung der Website oder der Eröffnung eines Kontos akzeptierst du diese Bedingungen. Für einzelne Dienste wie Wettbewerbe können zusätzliche Regeln gelten, die auf der jeweiligen Seite veröffentlicht sind: Bei Widersprüchen gehen diese vor.</p>
    <h3>2. Mitgliederkonto</h3>
    <p>Das Basiskonto ist kostenlos. Für kostenpflichtige Mitgliedschaften gilt Ziffer 13. Du kannst dich mit E-Mail und Passwort oder mit einem Google-, Microsoft- oder Facebook-Konto registrieren: In diesem Fall erhalten wir vom Anbieter nur Name und E-Mail-Adresse, nie das Passwort. Jede Person darf nur ein Konto haben. Die Angaben müssen wahrheitsgemäss sein. Du bist für die Geheimhaltung deines Passworts verantwortlich sowie für alles, was mit deinem Konto geschieht. Bei Verdacht auf Missbrauch schreib uns sofort und ändere dein Passwort. Du hältst deine Angaben aktuell. Lässt du andere dein Konto nutzen, wird dir ihr Handeln wie dein eigenes angerechnet. Mit der Registrierung bestätigst du, handlungsfähig zu sein oder mit Zustimmung deiner gesetzlichen Vertretung zu handeln.</p>
    <p>Für ein Konto und die Dienste von TuttoItalia musst du mindestens 16 Jahre alt sein. Bei der Registrierung fragen wir nach deinem Geburtsdatum.</p>
    <h3>3. Inhalte der Nutzerinnen und Nutzer</h3>
    <p>Kommentare, Fragen, Inserate, Event-Meldungen, Leserbriefe und Fotos, die du veröffentlichst, bleiben deine. Du bist dafür verantwortlich. Nicht erlaubt sind rechtswidrige, beleidigende, diskriminierende, irreführende Inhalte, unerlaubte Werbung sowie Inhalte, die Rechte Dritter verletzen (Urheberrecht, Recht am eigenen Bild, Privatsphäre). Mit der Veröffentlichung räumst du uns das unentgeltliche, nicht ausschliessliche Recht ein, diese Inhalte auf der Website, im Newsletter und auf unseren Social-Media-Kanälen zu zeigen und zu verbreiten, auch gekürzt oder übersetzt. Wir können Inhalte, die diese Regeln verletzen, moderieren, formal anpassen oder entfernen.</p>
    <h3>4. Wettbewerbe</h3>
    <p>Die Teilnahme an Wettbewerben ist kostenlos und persönlich. Es gelten die bei jedem Wettbewerb angegebenen Bedingungen (Zeitraum, Preise, Verlosung). Mehrfachteilnahmen mit mehreren Konten oder falschen Angaben werden ausgeschlossen. Preise können nicht in bar ausbezahlt werden.</p>
    <h3>5. Mitarbeit an Events</h3>
    <p>Eine Bewerbung über die Seite «Arbeite mit uns» begründet keinen Anspruch auf einen Einsatz. Die Bedingungen jeder Mitarbeit (Aufgaben, Zeiten, Entschädigung oder Gratisticket) teilen wir bei der Bestätigung per E-Mail mit.</p>
    <h3>6. Inhalte von TuttoItalia</h3>
    <p>Texte, Fotos, Videos, Grafiken und Marken der Website sind urheberrechtlich geschützt. Du darfst Links zu Artikeln teilen. Jede andere Wiedergabe bedarf unserer schriftlichen Zustimmung (siehe Impressum).</p>
    <h3>7. Dienste und Links Dritter</h3>
    <p>Die Website verweist auf Ticketanbieter, Veranstalter und andere externe Websites. Ticketkäufe und andere Geschäfte erfolgen direkt mit diesen Dritten nach deren Bedingungen. Für deren Inhalte, Preise oder Leistungen haften wir nicht.</p>
    <h3>8. Verfügbarkeit und Haftung</h3>
    <p>Wir pflegen die Website sorgfältig, garantieren aber nicht, dass sie stets erreichbar, fehlerfrei oder vollständig ist. Daten und Zeiten von Events können sich ändern: Massgebend ist der Veranstalter. Soweit gesetzlich zulässig, schliessen wir die Haftung für Schäden aus der Nutzung der Website aus, ausser bei Vorsatz oder grober Fahrlässigkeit. Ausgeschlossen sind insbesondere leichte Fahrlässigkeit, indirekte Schäden, entgangener Gewinn und Datenverluste. Wartungsunterbrüche halten wir kurz und legen sie wenn möglich in verkehrsarme Zeiten.</p>
    <h3>9. Sperrung und Löschung</h3>
    <p>Du kannst dein Konto jederzeit auf der Seite «Dein Konto» löschen. Wir können ein Konto ohne Ankündigung und ohne Kostenfolge sperren, wenn es gegen diese Bedingungen verstösst, ein Missbrauchsverdacht besteht oder die Sicherheit der Website gefährdet ist. Für die Entsperrung schreib uns und weise dich aus.</p>
    <h3>10. Datenschutz</h3>
    <p>Die Bearbeitung von Personendaten ist in der Datenschutzerklärung beschrieben.</p>
    <h3>11. Änderungen</h3>
    <p>Wir können diese Bedingungen anpassen. Es gilt die auf der Website veröffentlichte Fassung. Bei wesentlichen Änderungen informieren wir die Mitglieder per E-Mail oder beim Login. Bist du mit einer wesentlichen, für dich nachteiligen Änderung nicht einverstanden, kannst du dein Konto löschen. Nutzt du es weiter, gilt die Änderung als angenommen.</p>
    <h3>12. Anwendbares Recht und Gerichtsstand</h3>
    <p>Es gilt schweizerisches Recht. Gerichtsstand ist Zürich, vorbehaltlich zwingender Bestimmungen zum Schutz der Konsumentinnen und Konsumenten.</p>
    <h3>13. Kostenpflichtige Mitgliedschaften</h3>
    <p>Die Mitgliedschaften Mitglied, Familie und Unterstützer werden im Voraus mit Stripe oder PayPal bezahlt. Es gelten die Preise und Vorteile, die beim Kauf auf der Seite der Mitgliedschaft angegeben sind. Das Abo verlängert sich automatisch um dieselbe Dauer, bis du es kündigst. Du kannst jederzeit kündigen: Die Vorteile bleiben bis zum Ende der bereits bezahlten Periode aktiv, danach endet das Abo. Vorbehalten bleibt die fristlose Kündigung aus wichtigem Grund. Preisänderungen gelten erst ab der nächsten Verlängerung und werden vorher mitgeteilt. Die Mitgliedschaft ist persönlich. Die Familienmitgliedschaft gilt für die angegebenen Personen.</p>
    <p><strong>Rückerstattungen.</strong> Beim ersten Kauf einer Jahresmitgliedschaft kannst du innert 14 Tagen die volle Rückerstattung verlangen, per E-Mail an administration@tuttoitalia.ch. Im Übrigen wirkt die Kündigung auf das Ende der bezahlten Periode, ohne Rückerstattung nicht genutzter Monate. Den nicht genutzten Teil erstatten wir zurück, wenn wir die versprochenen Vorteile nicht mehr erbringen oder den Dienst einstellen.</p>
    <p><strong>Kundinnen und Kunden in der EU.</strong> Wohnst du in einem EU-Staat, hast du von Gesetzes wegen ein Widerrufsrecht von 14 Tagen ab Kauf. Vor der Zahlung verlangst du die sofortige Aktivierung der Mitgliedschaft und bestätigst, dass du damit dein Widerrufsrecht verlierst. Die 14-tägige Rückerstattung beim ersten Jahresabo bleibt bestehen.</p>
    <h3>14. Salvatorische Klausel</h3>
    <p>Ist eine Bestimmung dieser Bedingungen unwirksam, bleiben die übrigen gültig. An ihre Stelle tritt die Regelung, die ihrem Zweck am nächsten kommt.</p>
    <h3>Kontakt</h3>
    <p><strong>administration@tuttoitalia.ch</strong></p>
  </>),
  fr: (<>
    <p>Version du 27 novembre 2026.</p>
    <h3>1. Exploitant et champ d&apos;application</h3>
    <p>Le site tuttoitalia.ch et ses services (articles, événements, concours, commentaires, annonces, offres d&apos;emploi, espace membres) sont exploités par <strong>TuttoItalia GmbH</strong>, Hermetschloostrasse 77, 8048 Zürich (IDE CHE-112.327.968). En utilisant le site ou en créant un compte, vous acceptez les présentes conditions. Certains services, comme les concours, peuvent être soumis à des règles supplémentaires publiées sur la page concernée : en cas de contradiction, celles-ci prévalent.</p>
    <h3>2. Compte membre</h3>
    <p>Le compte de base est gratuit. Les abonnements membres payants sont régis par le point 13. Vous pouvez vous inscrire avec un e-mail et un mot de passe ou avec un compte Google, Microsoft ou Facebook : dans ce cas, nous recevons du fournisseur uniquement le nom et l&apos;adresse e-mail, jamais le mot de passe. Chaque personne ne peut avoir qu&apos;un seul compte. Les données indiquées doivent être exactes. Vous êtes responsable de la confidentialité de votre mot de passe ainsi que de tout ce qui se passe avec votre compte. En cas de soupçon d&apos;utilisation abusive, écrivez-nous immédiatement et changez votre mot de passe. Vous tenez vos données à jour. Si vous laissez des tiers utiliser votre compte, leurs actes vous sont imputés comme les vôtres. En vous inscrivant, vous confirmez avoir l&apos;exercice des droits civils ou agir avec l&apos;accord de votre représentant légal.</p>
    <p>Pour créer un compte et utiliser les services de TuttoItalia, vous devez avoir au moins 16 ans révolus. Nous vous demandons votre date de naissance lors de l&apos;inscription.</p>
    <h3>3. Contenus publiés par les utilisateurs</h3>
    <p>Les commentaires, questions, annonces, signalements d&apos;événements, lettres et photos que vous publiez restent les vôtres. Vous en êtes responsable. Sont interdits les contenus illicites, offensants, discriminatoires, trompeurs, la publicité non autorisée ainsi que les contenus qui violent les droits de tiers (droit d&apos;auteur, droit à l&apos;image, vie privée). En publiant, vous nous accordez le droit gratuit et non exclusif d&apos;afficher et de diffuser ces contenus sur le site, dans la newsletter et sur nos réseaux sociaux, y compris sous forme abrégée ou traduite. Nous pouvons modérer, adapter dans la forme ou supprimer les contenus qui ne respectent pas ces règles.</p>
    <h3>4. Concours</h3>
    <p>La participation aux concours est gratuite et personnelle. Les conditions indiquées pour chaque concours s&apos;appliquent (période, prix, tirage au sort). Les participations multiples avec plusieurs comptes ou des données fausses sont exclues. Les prix ne sont pas convertibles en espèces.</p>
    <h3>5. Collaboration aux événements</h3>
    <p>Une candidature via la page « Travailler avec nous » ne donne droit à aucune mission. Les conditions de chaque collaboration (tâches, horaires, rémunération ou billet gratuit) sont communiquées par e-mail lors de la confirmation.</p>
    <h3>6. Contenus de TuttoItalia</h3>
    <p>Les textes, photos, vidéos, graphiques et marques du site sont protégés par le droit d&apos;auteur. Vous pouvez partager les liens vers les articles. Toute autre reproduction requiert notre accord écrit (voir Mentions légales).</p>
    <h3>7. Services et liens de tiers</h3>
    <p>Le site renvoie vers des billetteries, des organisateurs ainsi que d&apos;autres sites externes. Les achats de billets et autres relations se font directement avec ces tiers, selon leurs conditions. Nous ne répondons pas de leurs contenus, prix ou services.</p>
    <h3>8. Disponibilité et responsabilité</h3>
    <p>Nous entretenons le site avec soin mais ne garantissons pas qu&apos;il soit toujours accessible, exempt d&apos;erreurs ou complet. Les dates et horaires des événements peuvent changer : seul l&apos;organisateur fait foi. Dans les limites autorisées par la loi, nous excluons toute responsabilité pour les dommages découlant de l&apos;utilisation du site, sauf en cas de dol ou de faute grave. Sont notamment exclus la faute légère, les dommages indirects, le manque à gagner et la perte de données. Les interruptions pour maintenance sont brèves et, si possible, placées aux heures de faible trafic.</p>
    <h3>9. Suspension et suppression</h3>
    <p>Vous pouvez supprimer votre compte à tout moment depuis la page « Votre compte ». Nous pouvons bloquer un compte sans préavis et sans frais s&apos;il enfreint ces conditions, en cas de soupçon d&apos;abus ou si la sécurité du site est menacée. Pour le déblocage, écrivez-nous et identifiez-vous.</p>
    <h3>10. Protection des données</h3>
    <p>Le traitement des données personnelles est décrit dans la Politique de confidentialité.</p>
    <h3>11. Modifications</h3>
    <p>Nous pouvons mettre à jour ces conditions. La version publiée sur le site fait foi. En cas de modification importante, nous informons les membres par e-mail ou lors de la connexion. Si vous n&apos;acceptez pas une modification importante en votre défaveur, vous pouvez supprimer votre compte. Si vous continuez à l&apos;utiliser, la modification est réputée acceptée.</p>
    <h3>12. Droit applicable et for</h3>
    <p>Le droit suisse est applicable. For : Zurich, sous réserve des dispositions impératives protégeant les consommateurs.</p>
    <h3>13. Abonnements membres payants</h3>
    <p>Les abonnements Membre, Famille et Soutien se paient d&apos;avance par Stripe ou PayPal. Les prix et avantages sont ceux indiqués sur la page des abonnements au moment de l&apos;achat. L&apos;abonnement se renouvelle automatiquement pour la même durée tant que vous ne le résiliez pas. Vous pouvez le résilier à tout moment : les avantages restent actifs jusqu&apos;à la fin de la période déjà payée, puis l&apos;abonnement prend fin. La résiliation immédiate pour justes motifs est réservée. Les changements de prix ne s&apos;appliquent qu&apos;au renouvellement suivant et sont communiqués à l&apos;avance. L&apos;abonnement est personnel. L&apos;abonnement Famille vaut pour les personnes indiquées.</p>
    <p><strong>Remboursements.</strong> Lors du premier achat d&apos;un abonnement annuel, vous pouvez demander dans les 14 jours le remboursement complet, en écrivant à administration@tuttoitalia.ch. Pour le reste, la résiliation prend effet à la fin de la période payée, sans remboursement des mois non utilisés. Nous remboursons la part non utilisée si nous cessons de fournir les avantages promis ou fermons le service.</p>
    <p><strong>Clients dans l&apos;UE.</strong> Si vous habitez dans un État de l&apos;UE, vous disposez légalement d&apos;un droit de rétractation de 14 jours dès l&apos;achat. Avant le paiement, vous demandez l&apos;activation immédiate de l&apos;abonnement et confirmez savoir que vous perdez ainsi ce droit de rétractation. Le remboursement de 14 jours sur le premier abonnement annuel reste valable.</p>
    <h3>14. Clause de sauvegarde</h3>
    <p>Si une disposition des présentes conditions n&apos;est pas valable, les autres restent valables. Elle est remplacée par la règle la plus proche de son but.</p>
    <h3>Contact</h3>
    <p><strong>administration@tuttoitalia.ch</strong></p>
  </>),
  en: (<>
    <p>Version of 27 November 2026.</p>
    <h3>1. Operator and scope</h3>
    <p>The website tuttoitalia.ch with its services (articles, events, contests, comments, classifieds, job board, members area) is operated by <strong>TuttoItalia GmbH</strong>, Hermetschloostrasse 77, 8048 Zürich (UID CHE-112.327.968). By using the website or creating an account you accept these terms. Individual services such as contests may be subject to additional rules published on the relevant page: in case of conflict, those rules prevail.</p>
    <h3>2. Member account</h3>
    <p>The basic account is free. Paid memberships are governed by section 13. You can register with email and password or with a Google, Microsoft or Facebook account: in that case we receive only your name and email address from the provider, never your password. Each person may hold only one account. The details you provide must be truthful. You are responsible for keeping your password confidential as well as for everything that happens with your account. If you suspect unauthorised use, write to us immediately and change your password. You keep your details up to date. If you let others use your account, their actions are attributed to you as your own. By registering you confirm that you have legal capacity or act with the consent of your legal representative.</p>
    <p>You must be at least 16 years old to create an account and use TuttoItalia&apos;s services. We ask for your date of birth when you sign up.</p>
    <h3>3. User content</h3>
    <p>Comments, questions, classifieds, event reports, letters and photos you publish remain yours. You are responsible for them. Content that is unlawful, offensive, discriminatory or misleading, unauthorised advertising as well as content infringing the rights of others (copyright, image rights, privacy) is not allowed. By publishing, you grant us the free, non-exclusive right to display and distribute this content on the website, in the newsletter and on our social media channels, also in shortened or translated form. We may moderate, edit for form or remove content that does not comply with these rules.</p>
    <h3>4. Contests</h3>
    <p>Taking part in contests is free and personal. The conditions stated for each contest apply (period, prizes, draw). Multiple entries with several accounts or false details are excluded. Prizes cannot be exchanged for cash.</p>
    <h3>5. Working at events</h3>
    <p>Applying via the «Work with us» page does not entitle you to an assignment. The conditions of each assignment (tasks, times, pay or free ticket) are sent by email upon confirmation.</p>
    <h3>6. TuttoItalia content</h3>
    <p>Texts, photos, videos, graphics and trademarks on the website are protected by copyright. You may share links to articles. Any other reproduction requires our written consent (see Legal notice).</p>
    <h3>7. Third-party services and links</h3>
    <p>The website links to ticket sellers, organisers as well as other external websites. Ticket purchases and other dealings take place directly with these third parties under their terms. We are not responsible for their content, prices or services.</p>
    <h3>8. Availability and liability</h3>
    <p>We maintain the website carefully but do not guarantee that it is always available, error-free or complete. Event dates and times may change: the organiser&apos;s information prevails. To the extent permitted by law, we exclude liability for damages arising from the use of the website, except in cases of intent or gross negligence. Slight negligence, indirect damage, loss of profit and loss of data are excluded in particular. Maintenance interruptions are kept short and, where possible, scheduled at low-traffic times.</p>
    <h3>9. Suspension and deletion</h3>
    <p>You can delete your account at any time from the «Your account» page. We may block an account without notice and at no cost if it breaches these terms, if misuse is suspected or if the security of the website is at risk. To have it unblocked, write to us and identify yourself.</p>
    <h3>10. Data protection</h3>
    <p>The processing of personal data is described in the Privacy policy.</p>
    <h3>11. Changes</h3>
    <p>We may update these terms. The version published on the website applies. In case of significant changes we inform members by email or at login. If you do not accept a significant change to your disadvantage, you may delete your account. If you keep using it, the change is deemed accepted.</p>
    <h3>12. Applicable law and jurisdiction</h3>
    <p>Swiss law applies. Place of jurisdiction: Zurich, subject to mandatory consumer protection provisions.</p>
    <h3>13. Paid memberships</h3>
    <p>The Member, Family and Supporter memberships are paid in advance via Stripe or PayPal. The prices and benefits are those shown on the membership page at the time of purchase. The subscription renews automatically for the same period until you cancel it. You may cancel at any time: the benefits remain active until the end of the period already paid, after which the subscription ends. Termination without notice for good cause is reserved. Price changes apply only from the next renewal and are announced in advance. The membership is personal. The Family membership covers the persons indicated.</p>
    <p><strong>Refunds.</strong> On your first purchase of an annual membership you may request a full refund within 14 days by writing to administration@tuttoitalia.ch. Otherwise cancellation takes effect at the end of the period paid, without refund of unused months. We refund the unused part if we stop providing the promised benefits or close the service.</p>
    <p><strong>Customers in the EU.</strong> If you live in an EU member state you have a statutory 14-day right of withdrawal from the purchase. Before payment you request immediate activation of the membership and confirm that you are aware you thereby lose your right of withdrawal. The 14-day refund on the first annual membership remains valid.</p>
    <h3>14. Severability</h3>
    <p>If any provision of these terms is invalid, the others remain valid. It is replaced by the rule closest to its purpose.</p>
    <h3>Contact</h3>
    <p><strong>administration@tuttoitalia.ch</strong></p>
  </>),
}

// ── Condizioni generali per clienti (/condizioni-generali): AGB per inserzionisti e committenti.
// Aggiunte il 20.11.2026 con la clausola sulle spese di sollecito (stessa di fatture e preventivi).
export const AGB_TITOLO: Record<Lang, string> = {
  it: 'Condizioni generali per clienti',
  de: 'Allgemeine Geschäftsbedingungen (AGB)',
  fr: 'Conditions générales pour les clients',
  en: 'General terms and conditions for clients',
}
type AgbLingua = { versione: string; scarica: string; parteA: string; parteB: string; slogan: string; contatto: string; sez: [string, string[]][]; prov: [string, string[]][]; tabT: string; tabH: string[]; tab: string[][] }
// Testo unico con agenzia.tuttoitalia.ch e con i PDF in public/agb (lib/agb-dati.json, 25.11.2026)
export function CondizioniGenerali({ lang }: { lang: Lang }) {
  const d = (agbDati as unknown as Record<Lang, AgbLingua>)[lang]
  const sezione = ([titolo, clausole]: [string, string[]], n: number) => (
    <section key={n}>
      <h3>{n}. {titolo}</h3>
      {clausole.map((c, i) => <p key={i}>{clausole.length > 1 ? <strong>{n}.{i + 1} </strong> : null}{c}</p>)}
    </section>
  )
  const pdf = `/agb/tuttoitalia-agb-${lang}.pdf`
  return (
    <Guscio titolo={AGB_TITOLO[lang]}>
      <p>{d.versione}</p>
      <p><a href={pdf} download>{d.scarica}</a></p>
      <h2>{d.parteA}</h2>
      {d.sez.map((s, i) => sezione(s, i + 1))}
      <h2 id="provider">{d.parteB}: {d.slogan}</h2>
      {d.prov.map((s, i) => sezione(s, d.sez.length + i + 1))}
      <h2 id="scadenze">{d.tabT}</h2>
      <table>
        <thead><tr>{d.tabH.map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{d.tab.map(r => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
      </table>
      <h3>{d.contatto}</h3>
      <p><strong>administration@tuttoitalia.ch</strong></p>
    </Guscio>
  )
}
