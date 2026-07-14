'use client'

import Link from 'next/link'
import { useState } from 'react'

const RUBRICHE = [
  { label: 'Attualità', slug: 'attualita' },
  { label: 'Cinema', slug: 'cinema' },
  { label: 'Eventi', slug: 'eventi' },
  { label: 'Gastronomia', slug: 'gastronomia' },
  { label: 'Imprese', slug: 'imprese' },
  { label: 'Motori', slug: 'motori' },
  { label: 'Musica', slug: 'musica' },
  { label: 'Sport', slug: 'sport' },
  { label: 'Turismo', slug: 'turismo' },
  { label: 'Wellness', slug: 'wellness-e-salute' },
]

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-0 select-none" aria-label="tuttoItalia.ch home">
      <span className="text-2xl font-extrabold tracking-tight" style={{ fontFamily: 'Georgia, serif' }}>
        <span className="text-brand-green italic">tutto</span>
        <span className="text-brand-red italic">Italia</span>
        <span className="text-gray-800">.ch</span>
      </span>
    </Link>
  )
}

export default function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="max-w-content mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(v => !v)} className="lg:hidden p-2 -ml-2 text-gray-700" aria-label="Menu">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
              </svg>
            </button>
            <Logo />
          </div>
          <nav className="hidden lg:flex items-center gap-4 text-sm font-medium text-gray-700">
            {RUBRICHE.map(r => (
              <Link key={r.slug} href={`/rubrica/${r.slug}/`} className="hover:text-brand-green transition-colors whitespace-nowrap">
                {r.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 text-sm">
            <Link href="/concorsi/" className="hidden sm:inline text-brand-red font-semibold whitespace-nowrap">Concorsi</Link>
            <span className="hidden md:inline text-gray-300">|</span>
            <span className="hidden md:flex items-center gap-1 text-gray-500 text-xs">
              <Link href="/" className="font-semibold text-gray-800">IT</Link>
              <Link href="/de/" className="hover:text-gray-800">DE</Link>
              <Link href="/fr/" className="hover:text-gray-800">FR</Link>
              <Link href="/en/" className="hover:text-gray-800">EN</Link>
            </span>
          </div>
        </div>
      </div>

      {/* Drawer mobile */}
      {open && (
        <div className="lg:hidden border-t border-gray-100 bg-white">
          <nav className="max-w-content mx-auto px-4 py-3 grid grid-cols-2 gap-x-4 gap-y-1">
            {RUBRICHE.map(r => (
              <Link key={r.slug} href={`/rubrica/${r.slug}/`} onClick={() => setOpen(false)}
                className="py-2 text-sm font-medium text-gray-700 border-b border-gray-50">
                {r.label}
              </Link>
            ))}
            <Link href="/concorsi/" onClick={() => setOpen(false)} className="py-2 text-sm font-semibold text-brand-red border-b border-gray-50">Concorsi</Link>
          </nav>
          <div className="max-w-content mx-auto px-4 pb-3 flex gap-3 text-sm text-gray-500">
            <Link href="/" className="font-semibold text-gray-800">IT</Link>
            <Link href="/de/">DE</Link><Link href="/fr/">FR</Link><Link href="/en/">EN</Link>
          </div>
        </div>
      )}
    </header>
  )
}
