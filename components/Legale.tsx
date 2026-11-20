// Pagine legali (Impressum e Informativa privacy) nelle 4 lingue del sito.
// Contenuto centralizzato qui; le pagine in app/(de|fr|en)?/impressum|privacy
// sono solo involucri che passano la lingua. Testi allineati alla sezione
// Compliance del gestionale.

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
    <h3>1. Titolare del trattamento</h3>
    <p>TuttoItalia GmbH, Hermetschloostrasse 77, 8048 Zürich (IDI CHE-112.327.968). Contatto per la protezione dei dati: <strong>administration@tuttoitalia.ch</strong>.</p>
    <h3>2. Quali dati trattiamo</h3>
    <ul>
      <li><strong>Dati di contatto</strong> che ci fornisci (nome, e-mail, telefono, azienda) tramite form, richieste, iscrizioni.</li>
      <li><strong>Dati di iscrizione alla newsletter</strong> (e-mail, lingua, preferenze, data del consenso).</li>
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
      <li><strong>Pagamenti</strong> (dove previsti): Stripe.</li>
    </ul>
    <p>Non vendiamo i dati personali a terzi.</p>
    <h3>5. Trasferimento all&apos;estero</h3>
    <p>Alcuni fornitori hanno sede o server all&apos;estero (UE, USA). In questi casi assicuriamo garanzie adeguate (clausole contrattuali tipo o Paesi con protezione adeguata).</p>
    <h3>6. Durata di conservazione</h3>
    <p>Conserviamo i dati per il tempo necessario alle finalità: i dati contabili 10 anni per legge; i dati della newsletter fino alla revoca del consenso; gli altri finché serve la relazione.</p>
    <h3>7. Sicurezza</h3>
    <p>Adottiamo misure tecniche e organizzative adeguate per proteggere i dati da accessi non autorizzati, perdita o abuso.</p>
    <h3>8. I tuoi diritti</h3>
    <p>Puoi chiedere in ogni momento accesso, rettifica, cancellazione o limitazione dei tuoi dati, opporti a un trattamento e revocare il consenso, scrivendo a <strong>administration@tuttoitalia.ch</strong>. Puoi inoltre rivolgerti all&apos;Incaricato federale della protezione dei dati e della trasparenza (IFPDT).</p>
    <h3>9. Cookie e Google Analytics</h3>
    <p>Il sito usa cookie tecnici necessari al funzionamento e Google Analytics per misurare in forma statistica l&apos;uso del sito. Google Analytics installa cookie e può trasferire dati a Google (anche negli USA); l&apos;indirizzo IP è trattato in forma abbreviata dove possibile. Puoi rifiutare questi cookie dal banner e disattivarli in ogni momento; per il funzionamento di base del sito non sono necessari.</p>
    <p>Solo se clicchi «Accetta» usiamo anche Microsoft Clarity: registra in forma anonima clic, scorrimento e movimenti sulle pagine per capire come migliorare il sito. I testi che scrivi nei campi non vengono registrati. Clarity installa cookie e può trasferire dati a Microsoft (anche negli USA).</p>
    <h3>10. Modifiche</h3>
    <p>Possiamo aggiornare questa informativa; fa fede la versione pubblicata sul sito.</p>
  </>),
  de: (<>
    <h3>1. Verantwortlicher</h3>
    <p>TuttoItalia GmbH, Hermetschloostrasse 77, 8048 Zürich (UID CHE-112.327.968). Kontakt für den Datenschutz: <strong>administration@tuttoitalia.ch</strong>.</p>
    <h3>2. Welche Daten wir bearbeiten</h3>
    <ul>
      <li><strong>Kontaktdaten</strong>, die Sie uns übermitteln (Name, E-Mail, Telefon, Firma) über Formulare, Anfragen, Anmeldungen.</li>
      <li><strong>Newsletter-Anmeldedaten</strong> (E-Mail, Sprache, Präferenzen, Zeitpunkt der Einwilligung).</li>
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
      <li><strong>Zahlungen</strong> (sofern vorgesehen): Stripe.</li>
    </ul>
    <p>Wir verkaufen keine Personendaten an Dritte.</p>
    <h3>5. Übermittlung ins Ausland</h3>
    <p>Einige Dienstleister haben Sitz oder Server im Ausland (EU, USA). In diesen Fällen sorgen wir für angemessene Garantien (Standardvertragsklauseln oder Länder mit angemessenem Schutz).</p>
    <h3>6. Aufbewahrungsdauer</h3>
    <p>Wir bewahren Daten so lange auf, wie es für die Zwecke erforderlich ist: Buchhaltungsdaten 10 Jahre; Newsletter-Daten bis zum Widerruf der Einwilligung; übrige Daten für die Dauer der Beziehung.</p>
    <h3>7. Sicherheit</h3>
    <p>Wir treffen angemessene technische und organisatorische Massnahmen, um die Daten vor unbefugtem Zugriff, Verlust oder Missbrauch zu schützen.</p>
    <h3>8. Ihre Rechte</h3>
    <p>Sie können jederzeit Auskunft, Berichtigung, Löschung oder Einschränkung verlangen, einer Bearbeitung widersprechen und Ihre Einwilligung widerrufen: <strong>administration@tuttoitalia.ch</strong>. Zudem können Sie sich an den Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) wenden.</p>
    <h3>9. Cookies und Google Analytics</h3>
    <p>Die Website verwendet technisch notwendige Cookies sowie Google Analytics zur statistischen Messung der Nutzung. Google Analytics setzt Cookies und kann Daten an Google (auch in die USA) übermitteln; die IP-Adresse wird wo möglich gekürzt verarbeitet. Sie können diese Cookies über den Banner ablehnen und jederzeit deaktivieren; für den Grundbetrieb der Website sind sie nicht erforderlich.</p>
    <p>Nur wenn Sie auf «Akzeptieren» klicken, verwenden wir zusätzlich Microsoft Clarity: Es zeichnet Klicks, Scrollen und Bewegungen auf den Seiten anonym auf, damit wir die Website verbessern können. Texte, die Sie in Felder eingeben, werden nicht aufgezeichnet. Clarity setzt Cookies und kann Daten an Microsoft (auch in die USA) übermitteln.</p>
    <h3>10. Änderungen</h3>
    <p>Wir können diese Erklärung anpassen; massgebend ist die auf der Website veröffentlichte Fassung.</p>
  </>),
  fr: (<>
    <h3>1. Responsable du traitement</h3>
    <p>TuttoItalia GmbH, Hermetschloostrasse 77, 8048 Zürich (IDE CHE-112.327.968). Contact protection des données : <strong>administration@tuttoitalia.ch</strong>.</p>
    <h3>2. Quelles données nous traitons</h3>
    <ul>
      <li><strong>Données de contact</strong> que vous nous transmettez (nom, e-mail, téléphone, entreprise) via formulaires, demandes, inscriptions.</li>
      <li><strong>Données d&apos;inscription à la newsletter</strong> (e-mail, langue, préférences, date du consentement).</li>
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
      <li><strong>Paiements</strong> (le cas échéant) : Stripe.</li>
    </ul>
    <p>Nous ne vendons pas de données personnelles à des tiers.</p>
    <h3>5. Transfert à l&apos;étranger</h3>
    <p>Certains prestataires ont leur siège ou leurs serveurs à l&apos;étranger (UE, USA). Dans ces cas, nous assurons des garanties adéquates (clauses contractuelles types ou pays offrant une protection adéquate).</p>
    <h3>6. Durée de conservation</h3>
    <p>Nous conservons les données aussi longtemps que nécessaire : données comptables 10 ans ; données de newsletter jusqu&apos;à la révocation du consentement ; autres données pour la durée de la relation.</p>
    <h3>7. Sécurité</h3>
    <p>Nous prenons des mesures techniques et organisationnelles adéquates pour protéger les données contre tout accès non autorisé, perte ou abus.</p>
    <h3>8. Vos droits</h3>
    <p>Vous pouvez à tout moment demander l&apos;accès, la rectification, l&apos;effacement ou la limitation, vous opposer à un traitement et révoquer votre consentement : <strong>administration@tuttoitalia.ch</strong>. Vous pouvez également vous adresser au Préposé fédéral à la protection des données et à la transparence (PFPDT).</p>
    <h3>9. Cookies et Google Analytics</h3>
    <p>Le site utilise des cookies techniques nécessaires ainsi que Google Analytics pour mesurer l&apos;utilisation du site de manière statistique. Google Analytics dépose des cookies et peut transférer des données à Google (y compris aux USA) ; l&apos;adresse IP est traitée sous forme abrégée lorsque c&apos;est possible. Vous pouvez refuser ces cookies via la bannière et les désactiver à tout moment ; ils ne sont pas nécessaires au fonctionnement de base du site.</p>
    <p>Seulement si vous cliquez sur «Accepter», nous utilisons aussi Microsoft Clarity : il enregistre de façon anonyme les clics, le défilement et les mouvements sur les pages pour nous aider à améliorer le site. Les textes saisis dans les champs ne sont pas enregistrés. Clarity dépose des cookies et peut transférer des données à Microsoft (y compris aux USA).</p>
    <h3>10. Modifications</h3>
    <p>Nous pouvons mettre à jour cette déclaration ; la version publiée sur le site fait foi.</p>
  </>),
  en: (<>
    <h3>1. Data controller</h3>
    <p>TuttoItalia GmbH, Hermetschloostrasse 77, 8048 Zürich (Business ID CHE-112.327.968). Data protection contact: <strong>administration@tuttoitalia.ch</strong>.</p>
    <h3>2. What data we process</h3>
    <ul>
      <li><strong>Contact data</strong> you provide (name, email, phone, company) via forms, enquiries, sign-ups.</li>
      <li><strong>Newsletter sign-up data</strong> (email, language, preferences, time of consent).</li>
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
      <li><strong>Payments</strong> (where applicable): Stripe.</li>
    </ul>
    <p>We do not sell personal data to third parties.</p>
    <h3>5. Transfers abroad</h3>
    <p>Some providers are based or host data abroad (EU, USA). In such cases we ensure appropriate safeguards (standard contractual clauses or countries with adequate protection).</p>
    <h3>6. Retention</h3>
    <p>We keep data for as long as necessary: accounting data 10 years; newsletter data until consent is withdrawn; other data for the duration of the relationship.</p>
    <h3>7. Security</h3>
    <p>We take appropriate technical and organisational measures to protect data against unauthorised access, loss or misuse.</p>
    <h3>8. Your rights</h3>
    <p>You may at any time request access, correction, deletion or restriction, object to processing and withdraw consent: <strong>administration@tuttoitalia.ch</strong>. You may also contact the Federal Data Protection and Information Commissioner (FDPIC).</p>
    <h3>9. Cookies and Google Analytics</h3>
    <p>The website uses technically necessary cookies as well as Google Analytics to measure site usage statistically. Google Analytics sets cookies and may transfer data to Google (including in the USA); the IP address is processed in truncated form where possible. You can refuse these cookies via the banner and disable them at any time; they are not required for the basic operation of the site.</p>
    <p>Only if you click «Accept» do we also use Microsoft Clarity: it records clicks, scrolling and movements on the pages anonymously to help us improve the site. Text you type into fields is not recorded. Clarity sets cookies and may transfer data to Microsoft (including in the USA).</p>
    <h3>10. Changes</h3>
    <p>We may update this statement; the version published on the website prevails.</p>
  </>),
}

// ── Condizioni d'uso (/condizioni): servono anche come «termini di servizio» per l'accesso
// con Google, Microsoft e Facebook. Aggiornate il 19.10.2026.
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
    <p>Versione del 19 ottobre 2026.</p>
    <h3>1. Gestore e ambito</h3>
    <p>Il sito tuttoitalia.ch con i suoi servizi (articoli, eventi, concorsi, commenti, annunci, bacheca lavoro, area membri) è gestito da <strong>TuttoItalia GmbH</strong>, Hermetschloostrasse 77, 8048 Zürich (IDI CHE-112.327.968). Usando il sito o creando un account accetti queste condizioni. Per singoli servizi, come i concorsi, possono valere regole aggiuntive pubblicate nella rispettiva pagina: in caso di contrasto prevalgono quelle.</p>
    <h3>2. Account membri</h3>
    <p>L&apos;account è gratuito. Puoi registrarti con email e password oppure con un account Google, Microsoft o Facebook: in questo caso riceviamo dal fornitore solo il nome e l&apos;indirizzo email, mai la password. Ogni persona può avere un solo account. I dati indicati devono essere veritieri. Sei responsabile della riservatezza della tua password e di quanto avviene con il tuo account. Se sospetti un uso non autorizzato scrivici subito.</p>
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
    <p>Curiamo il sito con attenzione ma non garantiamo che sia sempre raggiungibile, privo di errori o completo. Date e orari degli eventi possono cambiare: fa fede l&apos;organizzatore. Nei limiti consentiti dalla legge escludiamo la responsabilità per danni derivanti dall&apos;uso del sito, salvo dolo o colpa grave.</p>
    <h3>9. Sospensione e cancellazione</h3>
    <p>Puoi cancellare il tuo account in qualsiasi momento dalla pagina «Il tuo account». Possiamo sospendere o chiudere gli account che violano queste condizioni.</p>
    <h3>10. Protezione dei dati</h3>
    <p>Il trattamento dei dati personali è descritto nell&apos;Informativa sulla privacy.</p>
    <h3>11. Modifiche</h3>
    <p>Possiamo aggiornare queste condizioni. Vale la versione pubblicata sul sito. In caso di modifiche importanti avvisiamo i membri per email.</p>
    <h3>12. Diritto applicabile e foro</h3>
    <p>Si applica il diritto svizzero. Foro competente: Zurigo, fatte salve le disposizioni imperative a tutela dei consumatori.</p>
    <h3>Contatto</h3>
    <p><strong>administration@tuttoitalia.ch</strong></p>
  </>),
  de: (<>
    <p>Fassung vom 19. Oktober 2026.</p>
    <h3>1. Betreiberin und Geltungsbereich</h3>
    <p>Die Website tuttoitalia.ch mit ihren Diensten (Artikel, Events, Wettbewerbe, Kommentare, Inserate, Stellenbörse, Mitgliederbereich) wird von der <strong>TuttoItalia GmbH</strong>, Hermetschloostrasse 77, 8048 Zürich (UID CHE-112.327.968) betrieben. Mit der Nutzung der Website oder der Eröffnung eines Kontos akzeptierst du diese Bedingungen. Für einzelne Dienste wie Wettbewerbe können zusätzliche Regeln gelten, die auf der jeweiligen Seite veröffentlicht sind: Bei Widersprüchen gehen diese vor.</p>
    <h3>2. Mitgliederkonto</h3>
    <p>Das Konto ist kostenlos. Du kannst dich mit E-Mail und Passwort oder mit einem Google-, Microsoft- oder Facebook-Konto registrieren: In diesem Fall erhalten wir vom Anbieter nur Name und E-Mail-Adresse, nie das Passwort. Jede Person darf nur ein Konto haben. Die Angaben müssen wahrheitsgemäss sein. Du bist für die Geheimhaltung deines Passworts verantwortlich sowie für alles, was mit deinem Konto geschieht. Bei Verdacht auf Missbrauch schreib uns sofort.</p>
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
    <p>Wir pflegen die Website sorgfältig, garantieren aber nicht, dass sie stets erreichbar, fehlerfrei oder vollständig ist. Daten und Zeiten von Events können sich ändern: Massgebend ist der Veranstalter. Soweit gesetzlich zulässig, schliessen wir die Haftung für Schäden aus der Nutzung der Website aus, ausser bei Vorsatz oder grober Fahrlässigkeit.</p>
    <h3>9. Sperrung und Löschung</h3>
    <p>Du kannst dein Konto jederzeit auf der Seite «Dein Konto» löschen. Wir können Konten sperren oder schliessen, die gegen diese Bedingungen verstossen.</p>
    <h3>10. Datenschutz</h3>
    <p>Die Bearbeitung von Personendaten ist in der Datenschutzerklärung beschrieben.</p>
    <h3>11. Änderungen</h3>
    <p>Wir können diese Bedingungen anpassen. Es gilt die auf der Website veröffentlichte Fassung. Bei wesentlichen Änderungen informieren wir die Mitglieder per E-Mail.</p>
    <h3>12. Anwendbares Recht und Gerichtsstand</h3>
    <p>Es gilt schweizerisches Recht. Gerichtsstand ist Zürich, vorbehaltlich zwingender Bestimmungen zum Schutz der Konsumentinnen und Konsumenten.</p>
    <h3>Kontakt</h3>
    <p><strong>administration@tuttoitalia.ch</strong></p>
  </>),
  fr: (<>
    <p>Version du 19 octobre 2026.</p>
    <h3>1. Exploitant et champ d&apos;application</h3>
    <p>Le site tuttoitalia.ch et ses services (articles, événements, concours, commentaires, annonces, offres d&apos;emploi, espace membres) sont exploités par <strong>TuttoItalia GmbH</strong>, Hermetschloostrasse 77, 8048 Zürich (IDE CHE-112.327.968). En utilisant le site ou en créant un compte, vous acceptez les présentes conditions. Certains services, comme les concours, peuvent être soumis à des règles supplémentaires publiées sur la page concernée : en cas de contradiction, celles-ci prévalent.</p>
    <h3>2. Compte membre</h3>
    <p>Le compte est gratuit. Vous pouvez vous inscrire avec un e-mail et un mot de passe ou avec un compte Google, Microsoft ou Facebook : dans ce cas, nous recevons du fournisseur uniquement le nom et l&apos;adresse e-mail, jamais le mot de passe. Chaque personne ne peut avoir qu&apos;un seul compte. Les données indiquées doivent être exactes. Vous êtes responsable de la confidentialité de votre mot de passe ainsi que de tout ce qui se passe avec votre compte. En cas de soupçon d&apos;utilisation abusive, écrivez-nous immédiatement.</p>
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
    <p>Nous entretenons le site avec soin mais ne garantissons pas qu&apos;il soit toujours accessible, exempt d&apos;erreurs ou complet. Les dates et horaires des événements peuvent changer : seul l&apos;organisateur fait foi. Dans les limites autorisées par la loi, nous excluons toute responsabilité pour les dommages découlant de l&apos;utilisation du site, sauf en cas de dol ou de faute grave.</p>
    <h3>9. Suspension et suppression</h3>
    <p>Vous pouvez supprimer votre compte à tout moment depuis la page « Votre compte ». Nous pouvons suspendre ou fermer les comptes qui enfreignent ces conditions.</p>
    <h3>10. Protection des données</h3>
    <p>Le traitement des données personnelles est décrit dans la Politique de confidentialité.</p>
    <h3>11. Modifications</h3>
    <p>Nous pouvons mettre à jour ces conditions. La version publiée sur le site fait foi. En cas de modification importante, nous informons les membres par e-mail.</p>
    <h3>12. Droit applicable et for</h3>
    <p>Le droit suisse est applicable. For : Zurich, sous réserve des dispositions impératives protégeant les consommateurs.</p>
    <h3>Contact</h3>
    <p><strong>administration@tuttoitalia.ch</strong></p>
  </>),
  en: (<>
    <p>Version of 19 October 2026.</p>
    <h3>1. Operator and scope</h3>
    <p>The website tuttoitalia.ch with its services (articles, events, contests, comments, classifieds, job board, members area) is operated by <strong>TuttoItalia GmbH</strong>, Hermetschloostrasse 77, 8048 Zürich (UID CHE-112.327.968). By using the website or creating an account you accept these terms. Individual services such as contests may be subject to additional rules published on the relevant page: in case of conflict, those rules prevail.</p>
    <h3>2. Member account</h3>
    <p>The account is free. You can register with email and password or with a Google, Microsoft or Facebook account: in that case we receive only your name and email address from the provider, never your password. Each person may hold only one account. The details you provide must be truthful. You are responsible for keeping your password confidential as well as for everything that happens with your account. If you suspect unauthorised use, write to us immediately.</p>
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
    <p>We maintain the website carefully but do not guarantee that it is always available, error-free or complete. Event dates and times may change: the organiser&apos;s information prevails. To the extent permitted by law, we exclude liability for damages arising from the use of the website, except in cases of intent or gross negligence.</p>
    <h3>9. Suspension and deletion</h3>
    <p>You can delete your account at any time from the «Your account» page. We may suspend or close accounts that breach these terms.</p>
    <h3>10. Data protection</h3>
    <p>The processing of personal data is described in the Privacy policy.</p>
    <h3>11. Changes</h3>
    <p>We may update these terms. The version published on the website applies. In case of significant changes we inform members by email.</p>
    <h3>12. Applicable law and jurisdiction</h3>
    <p>Swiss law applies. Place of jurisdiction: Zurich, subject to mandatory consumer protection provisions.</p>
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
export function CondizioniGenerali({ lang }: { lang: Lang }) {
  return <Guscio titolo={AGB_TITOLO[lang]}>{AGB_BODY[lang]}</Guscio>
}

const AGB_BODY: Record<Lang, React.ReactNode> = {
  it: (<>
    <p>Versione del 20 novembre 2026.</p>
    <h3>1. Ambito</h3>
    <p>Queste condizioni valgono per tutti i servizi che <strong>TuttoItalia GmbH</strong>, Hermetschloostrasse 77, 8048 Zürich (IDI CHE-112.327.968), fornisce ai clienti: campagne pubblicitarie, media partnership, newsletter, contenuti sponsorizzati, servizi di comunicazione. Accordi diversi valgono solo se indicati per iscritto nell&apos;offerta o nella conferma d&apos;ordine.</p>
    <h3>2. Offerta e conclusione del contratto</h3>
    <p>Le nostre offerte sono valide per il periodo indicato. Il contratto è concluso con la conferma d&apos;ordine firmata oppure con la conferma scritta del cliente, anche per email.</p>
    <h3>3. Prezzi</h3>
    <p>I prezzi sono in franchi svizzeri (CHF). Eventuali imposte sono indicate nell&apos;offerta. La grafica e i materiali della campagna sono forniti dal cliente, salvo accordo diverso. Per ogni banner il cliente indica anche la landing page (indirizzo web di destinazione).</p>
    <h3>4. Condizioni di pagamento</h3>
    <p>Per i nuovi clienti è richiesto un anticipo del 50% prima dell&apos;inizio dei lavori. Per i clienti con sede all&apos;estero l&apos;importo totale va pagato prima dell&apos;avvio della campagna. Le fatture sono pagabili entro il termine indicato sulla fattura, di regola 30 giorni netti dalla data della fattura. Il cliente comunica alla conclusione del contratto l’indirizzo di fatturazione e l’indirizzo email a cui inviare le fatture.</p>
    <h3>5. Ritardo nel pagamento</h3>
    <p>Trascorso il termine indicato sulla fattura, il cliente è in mora senza ulteriore avviso. In caso di ritardo nel pagamento verranno addebitati CHF 20.– per il 2° sollecito e CHF 50.– per l’ultimo. Restano riservati gli interessi di mora previsti dalla legge (art. 104 CO) e l’affidamento del credito a terzi per l’incasso.</p>
    <h3>6. Rinvii</h3>
    <p>Se un evento o un&apos;uscita al cinema viene rinviata, la campagna viene adattata di comune accordo.</p>
    <h3>7. Responsabilità</h3>
    <p>Il cliente risponde dei contenuti e dei materiali che ci fornisce. Nei limiti consentiti dalla legge escludiamo la responsabilità per danni indiretti, salvo dolo o colpa grave.</p>
    <h3>8. Diritto applicabile e foro</h3>
    <p>Si applica il diritto svizzero. Foro competente: Zurigo.</p>
    <h3>Contatto</h3>
    <p><strong>administration@tuttoitalia.ch</strong></p>
  </>),
  de: (<>
    <p>Fassung vom 20. November 2026.</p>
    <h3>1. Geltungsbereich</h3>
    <p>Diese Bedingungen gelten für alle Leistungen, die die <strong>TuttoItalia GmbH</strong>, Hermetschloostrasse 77, 8048 Zürich (UID CHE-112.327.968), für ihre Kunden erbringt: Werbekampagnen, Medienpartnerschaften, Newsletter, gesponserte Inhalte sowie Kommunikationsdienstleistungen. Abweichende Vereinbarungen gelten nur, wenn sie im Angebot oder in der Auftragsbestätigung schriftlich festgehalten sind.</p>
    <h3>2. Angebot und Vertragsabschluss</h3>
    <p>Unsere Angebote gelten für die angegebene Dauer. Der Vertrag kommt mit der unterzeichneten Auftragsbestätigung oder mit der schriftlichen Bestätigung des Kunden zustande, auch per E-Mail.</p>
    <h3>3. Preise</h3>
    <p>Die Preise verstehen sich in Schweizer Franken (CHF). Allfällige Steuern sind im Angebot ausgewiesen. Grafik und Kampagnenmaterial liefert der Kunde, sofern nichts anderes vereinbart ist. Für jedes Banner gibt der Kunde auch die Landingpage (Ziel-URL) an.</p>
    <h3>4. Zahlungskonditionen</h3>
    <p>Bei Neukunden ist eine Anzahlung von 50% vor Beginn der Arbeiten erforderlich. Bei Kunden mit Sitz im Ausland ist der Gesamtbetrag vor Kampagnenstart zu bezahlen. Rechnungen sind innerhalb der auf der Rechnung angegebenen Frist zahlbar, in der Regel 30 Tage netto ab Rechnungsdatum. Der Kunde teilt bei Vertragsabschluss die Rechnungsadresse sowie die E-Mail-Adresse für den Rechnungsversand mit.</p>
    <h3>5. Zahlungsverzug</h3>
    <p>Nach Ablauf der auf der Rechnung angegebenen Frist gerät der Kunde ohne weitere Mahnung in Verzug. Bei Zahlungsverzug werden CHF 20.– für die 2. Mahnung und CHF 50.– für die letzte verrechnet. Vorbehalten bleiben der gesetzliche Verzugszins (Art. 104 OR) sowie die Übergabe der Forderung an Dritte zum Inkasso.</p>
    <h3>6. Verschiebungen</h3>
    <p>Wird ein Event oder ein Kinostart verschoben, wird die Kampagne in gegenseitiger Absprache angepasst.</p>
    <h3>7. Haftung</h3>
    <p>Der Kunde haftet für die Inhalte und Materialien, die er uns liefert. Soweit gesetzlich zulässig, schliessen wir die Haftung für indirekte Schäden aus, ausser bei Vorsatz oder grober Fahrlässigkeit.</p>
    <h3>8. Anwendbares Recht und Gerichtsstand</h3>
    <p>Es gilt schweizerisches Recht. Gerichtsstand ist Zürich.</p>
    <h3>Kontakt</h3>
    <p><strong>administration@tuttoitalia.ch</strong></p>
  </>),
  fr: (<>
    <p>Version du 20 novembre 2026.</p>
    <h3>1. Champ d&apos;application</h3>
    <p>Les présentes conditions s&apos;appliquent à toutes les prestations fournies par <strong>TuttoItalia GmbH</strong>, Hermetschloostrasse 77, 8048 Zürich (IDE CHE-112.327.968), à ses clients : campagnes publicitaires, partenariats médias, newsletters, contenus sponsorisés ainsi que services de communication. Les accords divergents ne s&apos;appliquent que s&apos;ils figurent par écrit dans l&apos;offre ou dans la confirmation de commande.</p>
    <h3>2. Offre et conclusion du contrat</h3>
    <p>Nos offres sont valables pour la durée indiquée. Le contrat est conclu par la confirmation de commande signée ou par la confirmation écrite du client, y compris par e-mail.</p>
    <h3>3. Prix</h3>
    <p>Les prix sont indiqués en francs suisses (CHF). Les éventuels impôts figurent dans l&apos;offre. Le graphisme ainsi que le matériel de la campagne sont fournis par le client, sauf accord contraire. Pour chaque bannière, le client indique également la landing page (adresse web de destination).</p>
    <h3>4. Conditions de paiement</h3>
    <p>Pour les nouveaux clients, un acompte de 50% est exigé avant le début des travaux. Pour les clients domiciliés à l&apos;étranger, le montant total doit être payé avant le lancement de la campagne. Les factures sont payables dans le délai indiqué sur la facture, en règle générale 30 jours nets à compter de la date de facturation. Lors de la conclusion du contrat, le client communique l’adresse de facturation ainsi que l’adresse e-mail à laquelle envoyer les factures.</p>
    <h3>5. Retard de paiement</h3>
    <p>À l’échéance du délai indiqué sur la facture, le client est en demeure sans autre avis. En cas de retard de paiement, nous facturerons CHF 20.– pour le 2e rappel et CHF 50.– pour le dernier. Demeurent réservés l’intérêt moratoire légal (art. 104 CO) ainsi que la cession de la créance à des tiers pour encaissement.</p>
    <h3>6. Reports</h3>
    <p>Si un événement ou une sortie en salle est reporté, la campagne est adaptée d&apos;un commun accord.</p>
    <h3>7. Responsabilité</h3>
    <p>Le client répond des contenus ainsi que du matériel qu&apos;il nous fournit. Dans les limites autorisées par la loi, nous excluons toute responsabilité pour les dommages indirects, sauf en cas de dol ou de faute grave.</p>
    <h3>8. Droit applicable et for</h3>
    <p>Le droit suisse est applicable. For : Zurich.</p>
    <h3>Contact</h3>
    <p><strong>administration@tuttoitalia.ch</strong></p>
  </>),
  en: (<>
    <p>Version of 20 November 2026.</p>
    <h3>1. Scope</h3>
    <p>These terms apply to all services provided by <strong>TuttoItalia GmbH</strong>, Hermetschloostrasse 77, 8048 Zürich (UID CHE-112.327.968), to its clients: advertising campaigns, media partnerships, newsletters, sponsored content as well as communication services. Deviating agreements only apply if they are set out in writing in the offer or in the order confirmation.</p>
    <h3>2. Offer and conclusion of contract</h3>
    <p>Our offers are valid for the period stated. The contract is concluded with the signed order confirmation or with the client&apos;s written confirmation, also by email.</p>
    <h3>3. Prices</h3>
    <p>Prices are in Swiss francs (CHF). Any taxes are stated in the offer. Artwork as well as campaign materials are supplied by the client, unless agreed otherwise. For each banner the client also provides the landing page (destination URL).</p>
    <h3>4. Payment terms</h3>
    <p>New clients pay a 50% deposit before work begins. Clients based abroad pay the full amount before the campaign starts. Invoices are payable within the period stated on the invoice, as a rule 30 days net from the invoice date. When concluding the contract, the client provides the billing address as well as the email address for sending invoices.</p>
    <h3>5. Late payment</h3>
    <p>Once the period stated on the invoice has expired, the client is in default without further notice. In case of late payment, we will charge CHF 20.– for the 2nd reminder and CHF 50.– for the final one. Statutory default interest (Art. 104 of the Swiss Code of Obligations) as well as the assignment of the claim to third parties for collection remain reserved.</p>
    <h3>6. Postponements</h3>
    <p>If an event or a cinema release is postponed, the campaign is adjusted by mutual agreement.</p>
    <h3>7. Liability</h3>
    <p>The client is responsible for the content as well as the materials supplied to us. To the extent permitted by law, we exclude liability for indirect damages, except in cases of intent or gross negligence.</p>
    <h3>8. Applicable law and jurisdiction</h3>
    <p>Swiss law applies. Place of jurisdiction: Zurich.</p>
    <h3>Contact</h3>
    <p><strong>administration@tuttoitalia.ch</strong></p>
  </>),
}
