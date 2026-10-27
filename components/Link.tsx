import NextLink from 'next/link'
import type { ComponentProps } from 'react'

// Link SENZA prefetch automatico. Il next/link di serie scarica in anticipo ogni pagina
// il cui link entra nello schermo: sulla home erano ~290 richieste in pochi secondi
// (picco 157 al secondo) e Hostpoint rispondeva 429 Too Many Requests (27.10.2026).
// Usare SEMPRE questo al posto di next/link. Chi vuole il prefetch lo chiede con prefetch={true}.
export default function Link({ prefetch = false, ...props }: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={prefetch} {...props} />
}
