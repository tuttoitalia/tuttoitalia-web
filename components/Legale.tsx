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
    <p>Registro di commercio del Cantone di Zurigo (GmbH, costituita l&apos;8.4.2005)<br />Numero d&apos;identificazione delle imprese (IDI): <strong>CHE-112.327.968</strong><br />Non assoggettata all&apos;IVA (MWST): cifra d&apos;affari annua inferiore a CHF 100&apos;000.</p>
    <h3>Rappresentanza</h3>
    <p>Gerente con firma singola: <strong>Cirano Tondi</strong></p>
    <h3>Esclusione di responsabilità</h3>
    <p>L&apos;editore non si assume alcuna responsabilità per l&apos;attualità, la correttezza e la completezza delle informazioni pubblicate. I link a siti terzi sono fuori dal nostro controllo; la responsabilità è dei rispettivi gestori. I contenuti e le opere sono protetti dal diritto d&apos;autore: ogni riutilizzo richiede il consenso scritto dell&apos;editore o del titolare dei diritti.</p>
  </>),
  de: (<>
    <h3>Herausgeber und verantwortlich</h3>
    <p><strong>TuttoItalia GmbH</strong><br />Hermetschloostrasse 77<br />8048 Zürich<br />Schweiz</p>
    <h3>Kontakt</h3>
    <p>E-Mail: <strong>administration@tuttoitalia.ch</strong><br />Telefon: <strong>044 506 30 52</strong></p>
    <h3>Eintrag und Identifikation</h3>
    <p>Handelsregister des Kantons Zürich (GmbH, gegründet am 8.4.2005)<br />Unternehmens-Identifikationsnummer (UID): <strong>CHE-112.327.968</strong><br />Nicht mehrwertsteuerpflichtig (MWST): Jahresumsatz unter CHF 100&apos;000.</p>
    <h3>Vertretung</h3>
    <p>Geschäftsführer mit Einzelunterschrift: <strong>Cirano Tondi</strong></p>
    <h3>Haftungsausschluss</h3>
    <p>Der Herausgeber übernimmt keine Gewähr für Aktualität, Richtigkeit und Vollständigkeit der veröffentlichten Informationen. Für Links auf Websites Dritter wird keine Haftung übernommen; dafür sind ausschliesslich deren Betreiber verantwortlich. Inhalte und Werke sind urheberrechtlich geschützt; jede Verwendung bedarf der schriftlichen Zustimmung des Herausgebers oder des Rechteinhabers.</p>
  </>),
  fr: (<>
    <h3>Éditeur et responsable</h3>
    <p><strong>TuttoItalia GmbH</strong><br />Hermetschloostrasse 77<br />8048 Zürich<br />Suisse</p>
    <h3>Contact</h3>
    <p>E-mail : <strong>administration@tuttoitalia.ch</strong><br />Téléphone : <strong>044 506 30 52</strong></p>
    <h3>Inscription et identification</h3>
    <p>Registre du commerce du canton de Zurich (Sàrl, constituée le 8.4.2005)<br />Numéro d&apos;identification des entreprises (IDE) : <strong>CHE-112.327.968</strong><br />Non assujettie à la TVA : chiffre d&apos;affaires annuel inférieur à CHF 100&apos;000.</p>
    <h3>Représentation</h3>
    <p>Gérant avec signature individuelle : <strong>Cirano Tondi</strong></p>
    <h3>Clause de non-responsabilité</h3>
    <p>L&apos;éditeur n&apos;assume aucune responsabilité quant à l&apos;actualité, l&apos;exactitude et l&apos;exhaustivité des informations publiées. Les liens vers des sites tiers échappent à notre contrôle ; la responsabilité en incombe à leurs exploitants. Les contenus et œuvres sont protégés par le droit d&apos;auteur ; toute réutilisation requiert l&apos;accord écrit de l&apos;éditeur ou du titulaire des droits.</p>
  </>),
  en: (<>
    <h3>Publisher and responsible entity</h3>
    <p><strong>TuttoItalia GmbH</strong><br />Hermetschloostrasse 77<br />8048 Zürich<br />Switzerland</p>
    <h3>Contact</h3>
    <p>Email: <strong>administration@tuttoitalia.ch</strong><br />Phone: <strong>044 506 30 52</strong></p>
    <h3>Registration and identification</h3>
    <p>Commercial Register of the Canton of Zurich (GmbH, incorporated on 8 April 2005)<br />Business Identification Number (UID): <strong>CHE-112.327.968</strong><br />Not liable for VAT: annual turnover below CHF 100,000.</p>
    <h3>Representation</h3>
    <p>Managing director with sole signature: <strong>Cirano Tondi</strong></p>
    <h3>Disclaimer</h3>
    <p>The publisher accepts no liability for the timeliness, accuracy or completeness of the information published. Links to third-party websites are beyond our control; their operators are solely responsible. Content and works are protected by copyright; any reuse requires the written consent of the publisher or the rights holder.</p>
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
      <li><strong>Statistiche</strong>: Google Analytics.</li>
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
      <li><strong>Statistik</strong>: Google Analytics.</li>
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
      <li><strong>Statistiques</strong> : Google Analytics.</li>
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
      <li><strong>Statistics</strong>: Google Analytics.</li>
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
    <h3>10. Changes</h3>
    <p>We may update this statement; the version published on the website prevails.</p>
  </>),
}
