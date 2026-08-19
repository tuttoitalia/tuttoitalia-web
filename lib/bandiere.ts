// Nome del paese (come lo scrive il nostro export) → codice ISO della bandiera.
// Gli SVG stanno in public/flags/paesi/<iso>.svg (set flag-icons, licenza MIT),
// serviti dal nostro dominio: nessuna dipendenza da servizi esterni.
export const ISO_PAESE: Record<string, string> = {
  Svizzera: 'ch', Italia: 'it', Germania: 'de', Austria: 'at', Francia: 'fr',
  Belgio: 'be', 'Paesi Bassi': 'nl', Lussemburgo: 'lu', Spagna: 'es',
  Portogallo: 'pt', 'Regno Unito': 'gb', Svezia: 'se', Norvegia: 'no',
  Danimarca: 'dk', Estonia: 'ee', Lettonia: 'lv', Lituania: 'lt',
  Polonia: 'pl', Monaco: 'mc', USA: 'us', 'Stati Uniti': 'us', Canada: 'ca',
  Messico: 'mx', 'Costa Rica': 'cr', Colombia: 'co', 'Perù': 'pe', Cile: 'cl',
  Argentina: 'ar', Brasile: 'br', Uruguay: 'uy', Australia: 'au', Giappone: 'jp',
}

export const bandieraSrc = (paese: string | null | undefined): string | null => {
  const iso = paese ? ISO_PAESE[paese] : undefined
  return iso ? `/flags/paesi/${iso}.svg` : null
}
