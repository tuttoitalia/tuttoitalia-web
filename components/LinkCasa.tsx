import Link from '@/components/Link'

// <Link> dentro il sito, <a> verso www quando siamo sul sottosito eventi:
// un'ancora normale fa uscire davvero dal sottodominio, il <Link> no.
// Su eventi.tuttoitalia.ch un <Link href="/rubrica/turismo"> fa navigazione client-side e resta
// sul sottodominio (404): il clic usa il href delle props, non quello riscritto nell'HTML da
// scripts/package-eventi.mjs. Vale per ogni link al sito principale (menu, footer, ricerca).
export default function LinkCasa({
  href, esterno, children, ...resto
}: { href: string; esterno: boolean; children: React.ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (esterno) return <a href={`https://www.tuttoitalia.ch${href}`} {...resto}>{children}</a>
  return <Link href={href} {...resto}>{children}</Link>
}
