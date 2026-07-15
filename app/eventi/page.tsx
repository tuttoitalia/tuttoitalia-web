import type { Metadata } from 'next'

const DEST = 'https://concorsi.tuttoitalia.ch/CalendarioEventi'

export const metadata: Metadata = {
  title: 'Eventi italiani in Svizzera',
  robots: { index: false },
}

// Come il sito storico: /eventi rimanda al calendario eventi su concorsi.tuttoitalia.ch.
// (Al cutover DNS il redirect 301 verrà gestito anche da .htaccess.)
export default function EventiRedirect() {
  return (
    <div className="container-tt py-20 text-center">
      <script dangerouslySetInnerHTML={{ __html: `window.location.replace(${JSON.stringify(DEST)})` }} />
      <p className="font-sans text-[16px] text-corpo">
        Ti stiamo portando al calendario degli eventi italiani in Svizzera…{' '}
        <a href={DEST} className="text-primary underline">clicca qui se non vieni reindirizzato</a>.
      </p>
    </div>
  )
}
