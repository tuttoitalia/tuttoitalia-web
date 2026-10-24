// Coordinate (lat, lon) dei luoghi che gli articoli citano nel titolo: servono a mettere
// prima, nella fascia «Dalla tua regione», le notizie piu' vicine alla posizione scelta
// dal lettore («Modifica posizione», components/DallaTuaRegione.tsx). Stessi nomi di
// CITTA_ZONA e LUOGHI_ITALIA (lib/regioni.ts), varianti IT/DE/FR/EN. Precisione da citta.
export type Coord = [number, number]

const GRUPPI: [string[], Coord][] = [
  // Svizzera italiana
  [['lugano'], [46.00, 8.95]], [['bellinzona'], [46.19, 9.02]], [['locarno'], [46.17, 8.80]],
  [['mendrisio'], [45.87, 8.98]], [['chiasso'], [45.83, 9.03]], [['ascona'], [46.15, 8.77]],
  [['massagno'], [46.01, 8.94]], [['paradiso'], [45.99, 8.95]], [['biasca'], [46.36, 8.97]],
  [['airolo'], [46.53, 8.61]], [['faido'], [46.48, 8.80]], [['tenero'], [46.18, 8.85]],
  [['agno'], [45.99, 8.90]], [['poschiavo'], [46.32, 10.06]], [['roveredo'], [46.24, 9.13]],
  [['mesocco'], [46.39, 9.23]], [['san vittore'], [46.24, 9.11]], [['bregaglia'], [46.34, 9.60]],
  [['ticino', 'tessin'], [46.30, 8.85]],
  // Svizzera francese
  [['ginevra', 'geneve', 'genève', 'geneva', 'genf'], [46.20, 6.14]], [['losanna', 'lausanne'], [46.52, 6.63]],
  [['neuchatel', 'neuchâtel', 'neuenburg'], [46.99, 6.93]], [['friburgo', 'fribourg', 'freiburg'], [46.81, 7.16]],
  [['sion', 'sitten'], [46.23, 7.36]], [['montreux'], [46.43, 6.91]], [['vevey'], [46.46, 6.84]],
  [['nyon'], [46.38, 6.24]], [['morges'], [46.51, 6.50]], [['yverdon'], [46.78, 6.64]],
  [['renens'], [46.54, 6.59]], [['carouge'], [46.18, 6.14]], [['meyrin'], [46.23, 6.08]],
  [['vernier'], [46.22, 6.08]], [['lancy'], [46.19, 6.12]], [['la chaux-de-fonds'], [47.10, 6.83]],
  [['le locle'], [47.06, 6.75]], [['delemont', 'delémont'], [47.37, 7.34]], [['porrentruy'], [47.42, 7.08]],
  [['bulle'], [46.62, 7.06]], [['martigny'], [46.10, 7.07]], [['monthey'], [46.25, 6.95]],
  [['sierre'], [46.29, 7.53]], [['bienne', 'biel', 'biel/bienne'], [47.14, 7.25]], [['romandia'], [46.60, 6.80]],
  // Svizzera tedesca
  [['zurigo', 'zurich', 'zürich'], [47.37, 8.54]], [['würenlos', 'wurenlos'], [47.44, 8.36]], [['wettingen'], [47.47, 8.33]], [['berna', 'bern', 'berne'], [46.95, 7.45]],
  [['basilea', 'basel', 'bale', 'bâle'], [47.56, 7.59]], [['lucerna', 'luzern', 'lucerne'], [47.05, 8.31]],
  [['san gallo', 'st. gallen', 'st.gallen', 'sankt gallen'], [47.42, 9.38]], [['winterthur'], [47.50, 8.72]],
  [['coira', 'chur'], [46.85, 9.53]], [['sciaffusa', 'schaffhausen'], [47.70, 8.63]], [['thun'], [46.76, 7.63]],
  [['zugo', 'zug'], [47.17, 8.52]], [['soletta', 'solothurn'], [47.21, 7.54]], [['aarau'], [47.39, 8.04]],
  [['baden'], [47.47, 8.31]], [['frauenfeld'], [47.56, 8.90]], [['herisau'], [47.39, 9.28]],
  [['glarona', 'glarus'], [47.04, 9.07]], [['svitto', 'schwyz'], [47.02, 8.65]], [['rapperswil'], [47.23, 8.82]],
  [['wil'], [47.46, 9.05]], [['kreuzlingen'], [47.65, 9.18]], [['dietikon'], [47.40, 8.40]],
  [['wettingen'], [47.47, 8.33]], [['uster'], [47.35, 8.72]], [['kloten'], [47.45, 8.58]], [['liestal'], [47.48, 7.73]],
  // Italia: citta
  [['roma', 'rom', 'rome'], [41.90, 12.50]], [['milano', 'mailand', 'milan'], [45.46, 9.19]],
  [['napoli', 'neapel', 'naples'], [40.85, 14.27]], [['torino', 'turin'], [45.07, 7.69]],
  [['firenze', 'florenz', 'florence'], [43.77, 11.26]], [['venezia', 'venedig', 'venise', 'venice'], [45.44, 12.32]],
  [['bologna'], [44.49, 11.34]], [['genova', 'genua', 'gênes', 'genoa'], [44.41, 8.93]], [['palermo'], [38.12, 13.36]],
  [['bari'], [41.12, 16.87]], [['catania'], [37.50, 15.09]], [['verona'], [45.44, 10.99]], [['trieste'], [45.65, 13.78]],
  [['taranto', 'tarente'], [40.47, 17.24]], [['lecce'], [40.35, 18.17]], [['padova', 'padua'], [45.41, 11.88]],
  [['brescia'], [45.54, 10.21]], [['bergamo'], [45.70, 9.67]], [['como'], [45.81, 9.09]], [['varese'], [45.82, 8.83]],
  [['parma'], [44.80, 10.33]], [['modena'], [44.65, 10.93]], [['perugia'], [43.11, 12.39]], [['assisi'], [43.07, 12.62]],
  [['cagliari'], [39.22, 9.12]], [['ancona'], [43.62, 13.52]], [['pescara'], [42.46, 14.21]], [['salerno'], [40.68, 14.77]],
  [['reggio calabria'], [38.11, 15.65]], [['cosenza'], [39.30, 16.25]], [['messina'], [38.19, 15.55]],
  [['siracusa'], [37.08, 15.29]], [['trento'], [46.07, 11.12]], [['bolzano', 'bozen'], [46.50, 11.35]],
  [['aosta'], [45.74, 7.32]], [['sanremo'], [43.82, 7.78]], [['rimini'], [44.06, 12.57]], [['pisa'], [43.72, 10.40]],
  [['siena'], [43.32, 11.33]], [['matera'], [40.67, 16.60]], [['campobasso'], [41.56, 14.66]],
  [["l'aquila"], [42.35, 13.40]], [['amalfi'], [40.63, 14.60]], [['capri'], [40.55, 14.24]],
  [['sorrento'], [40.63, 14.38]], [['cortina'], [46.54, 12.14]], [['otranto'], [40.15, 18.49]], [['salento'], [40.20, 18.15]],
  // Italia: regioni (centro approssimativo)
  [['lombardia', 'lombardei', 'lombardie', 'lombardy'], [45.60, 9.80]],
  [['piemonte', 'piemont', 'piémont', 'piedmont'], [45.05, 7.90]], [['veneto', 'venetien'], [45.60, 11.85]],
  [['liguria', 'ligurien', 'ligurie'], [44.30, 8.70]], [['toscana', 'toskana', 'toscane', 'tuscany'], [43.40, 11.10]],
  [['emilia-romagna'], [44.50, 11.00]], [['lazio', 'latium'], [41.90, 12.70]],
  [['campania', 'kampanien', 'campanie'], [40.90, 14.80]], [['puglia', 'apulien', 'pouilles', 'apulia'], [41.00, 16.60]],
  [['sicilia', 'sizilien', 'sicile', 'sicily'], [37.50, 14.10]], [['sardegna', 'sardinien', 'sardaigne', 'sardinia'], [40.10, 9.00]],
  [['calabria', 'kalabrien', 'calabre'], [39.00, 16.40]], [['basilicata'], [40.50, 16.10]],
  [['abruzzo', 'abruzzen', 'abruzzes'], [42.20, 13.80]], [['molise'], [41.70, 14.60]],
  [['umbria', 'umbrien', 'ombrie'], [42.95, 12.50]], [['friuli'], [46.10, 13.10]], [['trentino'], [46.10, 11.10]],
  [['alto adige', 'südtirol'], [46.60, 11.40]], [["valle d'aosta"], [45.75, 7.40]],
]

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const REGOLE: [RegExp, Coord][] = GRUPPI.flatMap(([nomi, c]) =>
  nomi.map(n => [new RegExp(`(^|[^\\p{L}])${esc(n)}([^\\p{L}]|$)`, 'iu'), c] as [RegExp, Coord]))

// Luoghi citati: prima nel titolo, se non ce ne sono nel sottotitolo.
export function coordArticolo(titolo?: string | null, sottotitolo?: string | null): Coord[] {
  for (const testo of [titolo, sottotitolo]) {
    if (!testo) continue
    const out = REGOLE.filter(([re]) => re.test(testo)).map(([, c]) => c)
    if (out.length) return Array.from(new Map(out.map(c => [c.join(','), c])).values())
  }
  return []
}

// Primo luogo citato (nome italiano, con l'iniziale maiuscola): etichetta sulla foto delle card a
// carosello di «Dalla tua regione» (24.10.2026). Prima il titolo, poi il sottotitolo.
const NOMI: [RegExp, string][] = GRUPPI.flatMap(([nomi]) =>
  nomi.map(n => [new RegExp(`(^|[^\\p{L}])${esc(n)}([^\\p{L}]|$)`, 'iu'), nomi[0]] as [RegExp, string]))
export function luogoArticolo(titolo?: string | null, sottotitolo?: string | null): string | null {
  for (const testo of [titolo, sottotitolo]) {
    if (!testo) continue
    let meglio: { i: number; nome: string } | null = null
    for (const [re, nome] of NOMI) {
      const m = re.exec(testo)
      if (m && (!meglio || m.index < meglio.i)) meglio = { i: m.index, nome }
    }
    if (meglio) return meglio.nome.replace(/(^|[\s'-])\p{L}/gu, x => x.toUpperCase())
  }
  return null
}

// Distanza in km (formula dell'emisenoverso).
export function distanzaKm(a: Coord, b: Coord): number {
  const r = Math.PI / 180
  const h = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}
