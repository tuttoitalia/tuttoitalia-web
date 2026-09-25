import type { Lang } from '@/lib/i18n'
import { articoliByLang, type Articolo } from '@/lib/content'
import ArticleCard from '@/components/ArticleCard'
import PianoAlimentare from './PianoAlimentare'

// Pagine "Stile di vita" (benessere, alimentazione, beauty): guide della redazione
// e gli articoli del giornale sul tema, nella lingua della pagina.
export type Tema = 'benessere' | 'alimentazione' | 'beauty'

// Rubrica wellness per lingua + parole chiave che pescano dal resto del giornale.
const WELLNESS = ['wellness-e-salute', 'wellness-deutsch', 'wellness-fr', 'wellness-english']
const GASTRO = ['gastronomia', 'gastronomie-german', 'gastronomie-french', 'gastronomy']
const PAROLE: Record<Tema, RegExp> = {
  benessere: /benesser|salute|terme|medic|prevenzion|mindful|wellness|gesundheit|therme|arzt|santé|thermal|health|spa\b/i,
  alimentazione: /dieta|mediterran|alimentazion|nutrizion|ricett|olio|ernährung|rezept|nutrition|recette|recipe|diet|cucina sana/i,
  beauty: /beauty|bellezza|cosmet|skincare|profum|make-?up|trucco|kosmetik|schönheit|parfum|beauté|soin|fragrance/i,
}

function articoliDelTema(tema: Tema, lang: Lang): Articolo[] {
  const tutti = articoliByLang(lang)
  const testo = (a: Articolo) => `${a.title} ${a.subtitle || ''} ${(a.tags || []).map(x => x.name).join(' ')}`
  const scelti = tutti.filter(a => {
    if (tema === 'benessere') return WELLNESS.includes(a.category_slug || '') || PAROLE.benessere.test(testo(a))
    if (tema === 'alimentazione') return PAROLE.alimentazione.test(testo(a)) && (GASTRO.includes(a.category_slug || '') || WELLNESS.includes(a.category_slug || ''))
    return PAROLE.beauty.test(testo(a))
  })
  return scelti.sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 12)
}

type Guida = { titolo: string; testo: string }
type Testi = { kicker: string; titolo: string; intro: string; guideH: string; guide: Guida[]; articoliH: string; nessuno: string }

const T: Record<Tema, Record<Lang, Testi>> = {
  benessere: {
    it: { kicker: 'Stile di vita', titolo: 'Benessere e salute', intro: 'Vivere meglio alla maniera italiana: equilibrio, movimento e prevenzione. Guide pratiche per chi vive in Svizzera e articoli della redazione.', guideH: 'Le guide', articoliH: 'Dal giornale', nessuno: 'Presto nuovi articoli su questo tema.',
      guide: [
        { titolo: 'Medici che parlano italiano', testo: 'In Svizzera molti medici e specialisti parlano italiano. Chiedi alla tua cassa malati l\'elenco dei medici di famiglia italofoni nel tuo cantone: nel modello «medico di famiglia» la scelta del medico è il primo passo.' },
        { titolo: 'La cassa malati senza sorprese', testo: 'L\'assicurazione di base è obbligatoria e le prestazioni sono uguali per tutti: cambia solo il premio. Confronta ogni autunno e ricorda che la disdetta va inviata entro il 30 novembre.' },
        { titolo: 'Il ritmo lento fa bene', testo: 'Passeggiata dopo cena, pranzo seduti a tavola, pause vere durante la giornata: le abitudini mediterranee sono prevenzione quotidiana, anche a Zurigo.' },
        { titolo: 'Terme vicine a casa', testo: 'Dal Ticino alla Valtellina fino a Bormio e Abano, le terme italiane più vicine alla Svizzera sono a poche ore di treno: un weekend di riposo senza lunghi viaggi.' },
      ] },
    de: { kicker: 'Lifestyle', titolo: 'Wellness und Gesundheit', intro: 'Besser leben auf italienische Art: Balance, Bewegung und Prävention. Praktische Ratgeber für das Leben in der Schweiz und Artikel der Redaktion.', guideH: 'Ratgeber', articoliH: 'Aus der Zeitung', nessuno: 'Bald neue Artikel zu diesem Thema.',
      guide: [
        { titolo: 'Ärzte, die Italienisch sprechen', testo: 'Viele Ärzte und Fachleute in der Schweiz sprechen Italienisch. Frag deine Krankenkasse nach italienischsprachigen Hausärzten in deinem Kanton: im Hausarztmodell ist die Arztwahl der erste Schritt.' },
        { titolo: 'Krankenkasse ohne Überraschungen', testo: 'Die Grundversicherung ist obligatorisch und die Leistungen sind für alle gleich: nur die Prämie ändert sich. Vergleiche jeden Herbst und kündige bis zum 30. November.' },
        { titolo: 'Langsamer leben tut gut', testo: 'Spaziergang nach dem Essen, Mittagessen am Tisch, echte Pausen: mediterrane Gewohnheiten sind tägliche Prävention, auch in Zürich.' },
        { titolo: 'Thermen in der Nähe', testo: 'Vom Tessin bis ins Veltlin, nach Bormio und Abano: die italienischen Thermen nahe der Schweiz sind nur wenige Zugstunden entfernt.' },
      ] },
    fr: { kicker: 'Art de vivre', titolo: 'Bien-être et santé', intro: 'Mieux vivre à l\'italienne : équilibre, mouvement et prévention. Des guides pratiques pour la vie en Suisse et les articles de la rédaction.', guideH: 'Les guides', articoliH: 'Dans le journal', nessuno: 'Bientôt de nouveaux articles sur ce thème.',
      guide: [
        { titolo: 'Des médecins qui parlent italien', testo: 'En Suisse, de nombreux médecins et spécialistes parlent italien. Demandez à votre caisse maladie la liste des médecins de famille italophones de votre canton.' },
        { titolo: 'La caisse maladie sans surprises', testo: 'L\'assurance de base est obligatoire et les prestations sont les mêmes pour tous : seule la prime change. Comparez chaque automne et résiliez avant le 30 novembre.' },
        { titolo: 'Le rythme lent fait du bien', testo: 'Promenade après le dîner, repas assis à table, vraies pauses : les habitudes méditerranéennes sont une prévention quotidienne, même à Genève.' },
        { titolo: 'Des thermes tout près', testo: 'Du Tessin à la Valteline, jusqu\'à Bormio et Abano : les thermes italiens proches de la Suisse sont à quelques heures de train.' },
      ] },
    en: { kicker: 'Lifestyle', titolo: 'Wellbeing and health', intro: 'Living better the Italian way: balance, movement and prevention. Practical guides for life in Switzerland and articles from the editorial team.', guideH: 'Guides', articoliH: 'From the newspaper', nessuno: 'New articles on this topic coming soon.',
      guide: [
        { titolo: 'Doctors who speak Italian', testo: 'Many doctors and specialists in Switzerland speak Italian. Ask your health insurer for a list of Italian-speaking GPs in your canton.' },
        { titolo: 'Health insurance without surprises', testo: 'Basic insurance is compulsory and the benefits are the same for everyone: only the premium changes. Compare every autumn and cancel by 30 November.' },
        { titolo: 'Slow living is good for you', testo: 'A walk after dinner, lunch at the table, real breaks: Mediterranean habits are everyday prevention, even in Zurich.' },
        { titolo: 'Spas close to home', testo: 'From Ticino to Valtellina, Bormio and Abano: the Italian spas nearest to Switzerland are just a few hours away by train.' },
      ] },
  },
  alimentazione: {
    it: { kicker: 'Stile di vita', titolo: 'Alimentazione mediterranea', intro: 'Stare in forma, dimagrire e vivere meglio con la sapienza della cucina mediterranea. Ricette della tradizione, menù bilanciati e consigli pratici.', guideH: 'Le regole d\'oro', articoliH: 'Ricette e articoli', nessuno: 'Presto nuove ricette su questo tema.',
      guide: [
        { titolo: 'Olio extravergine a crudo', testo: 'È il grasso della dieta mediterranea: usalo a crudo su verdure, legumi e pane. Due o tre cucchiai al giorno bastano.' },
        { titolo: 'Legumi tre volte a settimana', testo: 'Ceci, lenticchie, fagioli: proteine vegetali e fibre che saziano a lungo. Pasta e fagioli è già un piatto completo.' },
        { titolo: 'Verdura a ogni pasto', testo: 'Metà del piatto di verdure di stagione, crude o cotte. In Svizzera i mercati settimanali hanno ottimi prodotti locali.' },
        { titolo: 'Pesce azzurro e poca carne rossa', testo: 'Sgombro, sardine e alici sono economici e ricchi di omega 3. La carne rossa una volta a settimana.' },
      ] },
    de: { kicker: 'Lifestyle', titolo: 'Mediterrane Ernährung', intro: 'Fit bleiben, abnehmen und besser leben mit dem Wissen der mediterranen Küche. Traditionelle Rezepte, ausgewogene Menüs und praktische Tipps.', guideH: 'Die goldenen Regeln', articoliH: 'Rezepte und Artikel', nessuno: 'Bald neue Rezepte zu diesem Thema.',
      guide: [
        { titolo: 'Olivenöl extra vergine roh', testo: 'Das Fett der mediterranen Ernährung: roh über Gemüse, Hülsenfrüchte und Brot. Zwei bis drei Esslöffel pro Tag genügen.' },
        { titolo: 'Hülsenfrüchte dreimal pro Woche', testo: 'Kichererbsen, Linsen, Bohnen: pflanzliche Proteine und Ballaststoffe, die lange satt machen.' },
        { titolo: 'Gemüse zu jeder Mahlzeit', testo: 'Die Hälfte des Tellers saisonales Gemüse, roh oder gekocht. Die Wochenmärkte in der Schweiz haben hervorragende lokale Produkte.' },
        { titolo: 'Blaufisch und wenig rotes Fleisch', testo: 'Makrele, Sardinen und Sardellen sind günstig und reich an Omega 3. Rotes Fleisch einmal pro Woche.' },
      ] },
    fr: { kicker: 'Art de vivre', titolo: 'Alimentation méditerranéenne', intro: 'Rester en forme, perdre du poids et mieux vivre grâce à la cuisine méditerranéenne. Recettes de tradition, menus équilibrés et conseils pratiques.', guideH: 'Les règles d\'or', articoliH: 'Recettes et articles', nessuno: 'Bientôt de nouvelles recettes sur ce thème.',
      guide: [
        { titolo: 'Huile d\'olive vierge extra crue', testo: 'C\'est la matière grasse du régime méditerranéen : crue sur les légumes, les légumineuses et le pain. Deux ou trois cuillères par jour suffisent.' },
        { titolo: 'Légumineuses trois fois par semaine', testo: 'Pois chiches, lentilles, haricots : des protéines végétales et des fibres qui rassasient longtemps.' },
        { titolo: 'Des légumes à chaque repas', testo: 'La moitié de l\'assiette en légumes de saison, crus ou cuits. Les marchés suisses offrent d\'excellents produits locaux.' },
        { titolo: 'Poisson bleu et peu de viande rouge', testo: 'Maquereau, sardines et anchois sont bon marché et riches en oméga 3. La viande rouge une fois par semaine.' },
      ] },
    en: { kicker: 'Lifestyle', titolo: 'Mediterranean diet', intro: 'Stay fit, lose weight and live better with the wisdom of Mediterranean cooking. Traditional recipes, balanced menus and practical tips.', guideH: 'The golden rules', articoliH: 'Recipes and articles', nessuno: 'New recipes on this topic coming soon.',
      guide: [
        { titolo: 'Raw extra virgin olive oil', testo: 'The fat of the Mediterranean diet: use it raw on vegetables, pulses and bread. Two or three spoonfuls a day are enough.' },
        { titolo: 'Pulses three times a week', testo: 'Chickpeas, lentils, beans: plant protein and fibre that keep you full for longer.' },
        { titolo: 'Vegetables at every meal', testo: 'Half the plate in seasonal vegetables, raw or cooked. Swiss weekly markets have excellent local produce.' },
        { titolo: 'Oily fish and little red meat', testo: 'Mackerel, sardines and anchovies are cheap and rich in omega 3. Red meat once a week.' },
      ] },
  },
  beauty: {
    it: { kicker: 'Stile di vita', titolo: 'Beauty', intro: 'Skincare, cosmetica e rituali di bellezza della tradizione italiana, tra natura mediterranea ed eleganza.', guideH: 'I rituali', articoliH: 'Dal giornale', nessuno: 'Presto nuovi articoli su questo tema.',
      guide: [
        { titolo: 'L\'olio d\'oliva sulla pelle', testo: 'Ricco di antiossidanti, è un classico delle nonne per mani e cuticole. Poche gocce la sera, sulla pelle ancora umida.' },
        { titolo: 'Il rituale mattina e sera', testo: 'Detersione delicata, tonico, siero e crema. Di giorno sempre una protezione solare: in montagna i raggi sono più forti.' },
        { titolo: 'Profumeria artigianale italiana', testo: 'Da Firenze a Capri, le case di profumo artigianali usano agrumi, fiori ed erbe mediterranee. Un regalo che sa di Italia.' },
        { titolo: 'Capelli e acqua calcarea', testo: 'In molte città svizzere l\'acqua è calcarea: un risciacquo finale con acqua fresca e un balsamo leggero aiutano a mantenere i capelli morbidi.' },
      ] },
    de: { kicker: 'Lifestyle', titolo: 'Beauty', intro: 'Hautpflege, Kosmetik und Schönheitsrituale aus der italienischen Tradition, zwischen mediterraner Natur und Eleganz.', guideH: 'Die Rituale', articoliH: 'Aus der Zeitung', nessuno: 'Bald neue Artikel zu diesem Thema.',
      guide: [
        { titolo: 'Olivenöl für die Haut', testo: 'Reich an Antioxidantien, ein Klassiker der Grossmütter für Hände und Nagelhaut. Ein paar Tropfen am Abend auf die noch feuchte Haut.' },
        { titolo: 'Das Ritual morgens und abends', testo: 'Sanfte Reinigung, Tonic, Serum und Creme. Tagsüber immer Sonnenschutz: in den Bergen ist die Strahlung stärker.' },
        { titolo: 'Italienische Nischenparfums', testo: 'Von Florenz bis Capri verwenden handwerkliche Parfümhäuser Zitrusfrüchte, Blumen und mediterrane Kräuter.' },
        { titolo: 'Haare und kalkhaltiges Wasser', testo: 'In vielen Schweizer Städten ist das Wasser kalkhaltig: eine letzte Spülung mit kühlem Wasser und ein leichter Conditioner helfen.' },
      ] },
    fr: { kicker: 'Art de vivre', titolo: 'Beauté', intro: 'Soins de la peau, cosmétiques et rituels de beauté de la tradition italienne, entre nature méditerranéenne et élégance.', guideH: 'Les rituels', articoliH: 'Dans le journal', nessuno: 'Bientôt de nouveaux articles sur ce thème.',
      guide: [
        { titolo: 'L\'huile d\'olive pour la peau', testo: 'Riche en antioxydants, c\'est un classique des grands-mères pour les mains et les cuticules. Quelques gouttes le soir sur la peau encore humide.' },
        { titolo: 'Le rituel matin et soir', testo: 'Nettoyage doux, tonique, sérum et crème. En journée, toujours une protection solaire : en montagne les rayons sont plus forts.' },
        { titolo: 'La parfumerie artisanale italienne', testo: 'De Florence à Capri, les maisons de parfum artisanales utilisent agrumes, fleurs et herbes méditerranéennes.' },
        { titolo: 'Cheveux et eau calcaire', testo: 'Dans de nombreuses villes suisses l\'eau est calcaire : un dernier rinçage à l\'eau fraîche et un après-shampooing léger aident.' },
      ] },
    en: { kicker: 'Lifestyle', titolo: 'Beauty', intro: 'Skincare, cosmetics and beauty rituals from the Italian tradition, between Mediterranean nature and elegance.', guideH: 'The rituals', articoliH: 'From the newspaper', nessuno: 'New articles on this topic coming soon.',
      guide: [
        { titolo: 'Olive oil for your skin', testo: 'Rich in antioxidants, a grandmother\'s classic for hands and cuticles. A few drops in the evening on still-damp skin.' },
        { titolo: 'The morning and evening ritual', testo: 'Gentle cleansing, toner, serum and cream. During the day always sunscreen: in the mountains the rays are stronger.' },
        { titolo: 'Italian artisan perfumery', testo: 'From Florence to Capri, artisan perfume houses use citrus, flowers and Mediterranean herbs.' },
        { titolo: 'Hair and hard water', testo: 'In many Swiss cities the water is hard: a final rinse with cool water and a light conditioner help keep hair soft.' },
      ] },
  },
}

export const TITOLI_STILE: Record<Tema, Record<Lang, string>> = {
  benessere: { it: T.benessere.it.titolo, de: T.benessere.de.titolo, fr: T.benessere.fr.titolo, en: T.benessere.en.titolo },
  alimentazione: { it: T.alimentazione.it.titolo, de: T.alimentazione.de.titolo, fr: T.alimentazione.fr.titolo, en: T.alimentazione.en.titolo },
  beauty: { it: T.beauty.it.titolo, de: T.beauty.de.titolo, fr: T.beauty.fr.titolo, en: T.beauty.en.titolo },
}
export const DESCR_STILE: Record<Tema, Record<Lang, string>> = {
  benessere: { it: T.benessere.it.intro, de: T.benessere.de.intro, fr: T.benessere.fr.intro, en: T.benessere.en.intro },
  alimentazione: { it: T.alimentazione.it.intro, de: T.alimentazione.de.intro, fr: T.alimentazione.fr.intro, en: T.alimentazione.en.intro },
  beauty: { it: T.beauty.it.intro, de: T.beauty.de.intro, fr: T.beauty.fr.intro, en: T.beauty.en.intro },
}

export default function StileDiVita({ tema, lang }: { tema: Tema; lang: Lang }) {
  const t = T[tema][lang] || T[tema].it
  const articoli = articoliDelTema(tema, lang)
  return (
    <div className="container-tt py-10 max-w-6xl">
      <div className="max-w-3xl">
        <div className="font-cooper font-bold text-[12px] uppercase tracking-[.14em] text-primary mb-2">{t.kicker}</div>
        <h1 className="font-cooper font-bold text-ink text-[30px] sm:text-[40px] leading-tight">{t.titolo}</h1>
        <p className="font-sans text-[17px] leading-7 text-corpo mt-3">{t.intro}</p>
      </div>

      <section className="mt-10">
        <div className="bordered-title"><h2 className="bt-heading">{t.guideH}</h2></div>
        <div className="grid sm:grid-cols-2 gap-4">
          {t.guide.map(g => (
            <div key={g.titolo} className="rounded-2xl border border-line bg-card p-5">
              <h3 className="card-title">{g.titolo}</h3>
              <p className="font-sans text-[15px] leading-6 text-corpo mt-2">{g.testo}</p>
            </div>
          ))}
        </div>
      </section>

      {tema === 'alimentazione' && <PianoAlimentare lang={lang} />}

      <section className="mt-12">
        <div className="bordered-title"><h2 className="bt-heading">{t.articoliH}</h2></div>
        {articoli.length === 0 ? <p className="text-meta font-sans">{t.nessuno}</p> : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {articoli.map(a => <ArticleCard key={a.slug} a={a} cover />)}
          </div>
        )}
      </section>
    </div>
  )
}
