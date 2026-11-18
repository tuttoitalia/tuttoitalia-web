/** Pagine senza pubblicità (Cirano, 18.11.2026): chi sta diventando membro non va distratto. */
export function paginaSenzaPubblicita(pathname: string | null | undefined): boolean {
  return /^(\/(de|fr|en))?\/(attiva-account|reset-password)\/?$/.test(pathname || '')
}
