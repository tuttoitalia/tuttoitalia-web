import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-200 bg-gray-50">
      <div className="max-w-content mx-auto px-4 py-10 grid gap-8 sm:grid-cols-3">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="tuttoItalia.ch" className="h-8 w-auto" />
          <p className="text-sm text-gray-500 mt-2 max-w-xs">Il portale degli italiani in Svizzera: attualità, eventi, cultura e servizi.</p>
        </div>
        <div className="text-sm">
          <div className="font-semibold text-gray-700 mb-2">Sezioni</div>
          <ul className="space-y-1 text-gray-500">
            <li><Link href="/rubrica/attualita/" className="hover:text-brand-green">Attualità</Link></li>
            <li><Link href="/rubrica/eventi/" className="hover:text-brand-green">Eventi</Link></li>
            <li><Link href="/rubrica/gastronomia/" className="hover:text-brand-green">Gastronomia</Link></li>
            <li><Link href="/concorsi/" className="hover:text-brand-green">Concorsi</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <div className="font-semibold text-gray-700 mb-2">Info</div>
          <ul className="space-y-1 text-gray-500">
            <li><Link href="/chi-siamo/" className="hover:text-brand-green">Chi siamo</Link></li>
            <li><Link href="/pubblicita/" className="hover:text-brand-green">Pubblicità</Link></li>
            <li><Link href="/contatti/" className="hover:text-brand-green">Contatti</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-200">
        <div className="max-w-content mx-auto px-4 py-4 text-xs text-gray-400 flex flex-wrap items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} Tuttoitalia GmbH — Zurigo</span>
          <span>Media company italiana in Svizzera</span>
        </div>
      </div>
    </footer>
  )
}
