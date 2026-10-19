// Colonne su schermo largo per una fila di card con N notizie. Con 4 resta la griglia
// storica (prima card piu' larga); con altri numeri colonne uguali. Con 5 tutte su una riga
// (richiesta di Cirano, 19.10.2026), con lo spazio fra le card un po' piu' stretto; oltre 5 si va a capo.
// Le classi sono scritte per intero: Tailwind genera solo quelle che trova nel codice.
export function colonneGriglia(n: number): string {
  if (n === 4) return 'lg:grid-cols-[1.25fr_1fr_1fr_1fr]'
  if (n <= 1) return 'lg:grid-cols-1'
  if (n === 2) return 'lg:grid-cols-2'
  if (n === 3) return 'lg:grid-cols-3'
  if (n === 5) return 'lg:grid-cols-5 lg:gap-x-6'
  return 'lg:grid-cols-4'
}
