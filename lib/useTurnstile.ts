'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

// Verifica anti-bot Cloudflare Turnstile riusabile nei moduli pubblici (stessa chiave di
// Contatti, newsletter e popup di accesso). Uso:
//   const ts = useTurnstile(lang, aperto)
//   <div ref={ts.ref} />  ...  body: { ..., captcha: ts.token }  ...  dopo un errore ts.reset()
// Il gestionale verifica il token con turnstileOk (lib/antispam-form.ts).
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAAEMjaYuHeHghXFjP'

export function useTurnstile(lang: string, attivo = true, tema: 'light' | 'dark' = 'light') {
  const ref = useRef<HTMLDivElement | null>(null)
  const id = useRef<string | null>(null)
  const [token, setToken] = useState('')

  useEffect(() => {
    if (!attivo) return
    let vivo = true
    const w = window as any
    function render() {
      if (!vivo || !ref.current || id.current || !w.turnstile) return
      id.current = w.turnstile.render(ref.current, {
        sitekey: SITE_KEY, language: lang, theme: tema, size: 'flexible',
        callback: (tk: string) => setToken(tk),
        'expired-callback': () => setToken(''),
        'error-callback': () => setToken(''),
      })
    }
    if (w.turnstile) render()
    else {
      const ID = 'cf-turnstile-script'
      let s = document.getElementById(ID) as HTMLScriptElement | null
      if (!s) {
        s = document.createElement('script')
        s.id = ID; s.async = true; s.defer = true
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        document.head.appendChild(s)
      }
      s.addEventListener('load', render)
    }
    return () => {
      vivo = false
      try { if (id.current && w.turnstile) w.turnstile.remove(id.current) } catch { /* ignora */ }
      id.current = null; setToken('')
    }
  }, [lang, attivo, tema])

  // il token vale una volta sola: dopo un invio fallito se ne genera uno nuovo
  const reset = useCallback(() => {
    try { const w = window as any; if (id.current && w.turnstile) { w.turnstile.reset(id.current); setToken('') } } catch { /* ignora */ }
  }, [])

  return { ref, token, reset }
}
