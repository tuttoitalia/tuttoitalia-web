'use client'

import { useEffect, useRef } from 'react'

// Banner leaderboard in cima all'articolo. Da grande resta incollato SUBITO sotto
// il menu fisso, a tutta larghezza (come il sito storico). Quando la prima riga del
// testo arriva al suo bordo basso si rimpicciolisce e scivola in fretta a DESTRA,
// agganciato sopra la colonna "Articoli correlati" (largo quanto quella colonna):
// non copre mai il testo. Su mobile resta a piena larghezza.
//
// La transform è su un elemento INTERNO (non sullo sticky) per non romperne
// l'aggancio, e non altera il flusso: il testo sotto non si sposta.
const ALZA = 15     // da grande: incollato 15px sotto il bordo del menu (com'era prima)

export default function BannerAgganciato({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const outerRef = useRef<HTMLDivElement>(null)
  const bannerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const outer = outerRef.current
    const banner = bannerRef.current
    if (!outer || !banner) return
    // Il fade (svanire prima di toccare lo skyscraper) è rapido e morbido.
    banner.style.transition = 'opacity .18s ease'

    // Posizione naturale nel documento (offsetTop non è toccato da sticky/transform).
    const docTop = (el: HTMLElement) => {
      let y = 0
      let n: HTMLElement | null = el
      while (n) { y += n.offsetTop; n = n.offsetParent as HTMLElement | null }
      return y
    }

    let rafId = 0
    let ticking = false
    // Geometria calcolata una volta (e su resize/caricamento): niente letture di
    // layout nel loop di scroll.
    let inizio = 0     // scrollY a cui INIZIA il rimpicciolimento (~1/3 dell'articolo)
    let range = 800    // px di scroll su cui avviene la morph (~da 1/3 a 2/3 dell'articolo)
    let sFull = 0.5    // scala finale
    let dxFull = 0     // spostamento orizzontale finale (verso la colonna correlati)
    let dyFull = 0     // spostamento verticale finale (scende sotto il menu)
    // Video sopra il testo (#art-video): e' piu' largo della colonna di testo e il banner lo copriva (Cirano, 25.11.2026).
    // Il banner si sposta prima che il video lo tocchi e resta nello spazio libero alla sua destra; passato il video va
    // al posto di sempre sopra i correlati.
    const ANTICIPO_VIDEO = 120
    let fineVideo = -1 // scrollY in cui il video e' tutto sopra il menu (-1 = nessun video)
    let sVid = 1, dxVid = 0, dyVid = 0
    let vidNascosto = false // schermo stretto: accanto al video non c'e' posto
    // Elementi della colonna correlati che il banner non deve mai coprire: titolo «Articoli correlati»,
    // notizia grande e ogni riga dell'elenco (prima si guardava solo l'ultimo blocco, l'elenco: il banner
    // finiva sopra la notizia grande, Cirano 04.11.2026)
    let colItems: HTMLElement[] = []
    let colRef: HTMLElement | null = null  // colonna "Articoli correlati": le si lascia spazio sopra quando il banner si aggancia
    // Cornice grigia del banner: da agganciato si STRINGE attorno al creativo (niente
    // fasce grigie ai lati), cosi' il creativo occupa quasi tutta la larghezza della
    // colonna con solo un piccolo margine (13.10.2026).
    let cornice: HTMLElement | null = null
    let corniceW0 = 0  // larghezza cornice da grande
    let corniceW1 = 0  // larghezza cornice stretta attorno al creativo

    const misura = () => {
      banner.style.transform = 'none'
      banner.style.setProperty('--ad-s', '1')
      cornice = banner.querySelector<HTMLElement>('[data-banner-slot] > *')
      if (cornice) cornice.style.width = ''
      const b = banner.getBoundingClientRect()
      const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 64
      const y = window.scrollY
      const vh = window.innerHeight
      const col0 = document.getElementById('correlati-col')
      colItems = col0 ? Array.from(col0.querySelectorAll<HTMLElement>(':scope > *:not(:last-child), :scope > :last-child, :scope > :last-child > *')) : []
      // REGOLA (Cirano, 22.10.2026: «non mi piace che il banner copra il testo»): il banner resta
      // grande finche' il testo gli scorre sotto senza toccarlo. Appena la PRIMA riga del corpo
      // arriva al bordo basso del banner incollato, si sposta in fretta a destra sopra i
      // correlati: e' gia' agganciato prima che arrivi la quarta riga (circa 3 righe di scroll).
      const corpo = document.getElementById('art-corpo')
      // Il primo blocco del corpo in ordine di pagina: il riquadro «In breve» se c'e', altrimenti la
      // prima riga del testo (Cirano, 04.11.2026: il banner grande copriva «In breve» di Auto Zürich)
      const boxVideo = document.getElementById('art-video')
      const video = boxVideo && boxVideo.offsetHeight > 0 ? (boxVideo.firstElementChild as HTMLElement | null) : null
      const rv = video?.getBoundingClientRect()
      fineVideo = rv ? rv.bottom + y - hdr : -1
      const primo = video || corpo?.querySelector<HTMLElement>('.in-breve, .article-body > *') || corpo
      if (primo) {
        const altezza = banner.getBoundingClientRect().height              // banner a piena misura
        const bordoBasso = hdr - ALZA + altezza                            // dove sta il suo bordo basso da incollato
        inizio = Math.max(0, primo.getBoundingClientRect().top + y - bordoBasso - (video ? ANTICIPO_VIDEO : 0))
        const riga = parseFloat(getComputedStyle(primo).lineHeight) || 26
        range = Math.max(50, Math.round(riga * 2.6))                       // completo prima della 4a riga
      } else {
        // fallback (nessun articolo in pagina): si aggancia e si rimpicciolisce
        // come prima, entro ~1/3 dello scroll totale.
        inizio = docTop(outer) - (hdr - ALZA)
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        range = Math.max(300, maxScroll / 3 - inizio)
      }
      void vh
      const col = window.innerWidth >= 1024 ? document.getElementById('correlati-col') : null
      colRef = col
      if (!colRef) { const c0 = document.getElementById('correlati-col'); if (c0) c0.style.paddingTop = '' }
      if (col && b.width > 0) {
        // Allinea il RIQUADRO del banner al CONTENUTO della colonna "Articoli
        // correlati" (stesso bordo sinistro e destro delle notizie e dello
        // skyscraper), scontando i padding di colonna e banner.
        const c = col.getBoundingClientRect()
        const ccs = getComputedStyle(col)
        const cPadL = parseFloat(ccs.paddingLeft) || 0
        const cPadR = parseFloat(ccs.paddingRight) || 0
        const contentLeft = c.left + cPadL
        const contentW = Math.max(1, c.width - cPadL - cPadR)
        // Larghezza VISIBILE del creativo: l'immagine e' object-contain dentro uno spazio
        // largo quanto la pagina, quindi si ricava dalle sue proporzioni.
        const f = cornice ? cornice.getBoundingClientRect() : b
        corniceW0 = f.width
        corniceW1 = f.width
        const media = cornice?.querySelector<HTMLImageElement | HTMLVideoElement>('img, video')
        if (cornice && media) {
          const m = media.getBoundingClientRect()
          const nw = media instanceof HTMLVideoElement ? media.videoWidth : media.naturalWidth
          const nh = media instanceof HTMLVideoElement ? media.videoHeight : media.naturalHeight
          const visW = nw > 0 && nh > 0 ? Math.min(m.width, (m.height * nw) / nh) : m.width
          // Spazio orizzontale a disposizione del creativo: la fascia grigia (.ad-fondo), larga
          // quanto la cornice, meno i suoi margini interni. Prima si misurava il contenitore diretto
          // dell'immagine, che in testata e' gia' stretto quanto il creativo: la cornice non si
          // stringeva e il banner agganciato restava piccolo in mezzo al grigio (22.10.2026).
          const riga = media.closest<HTMLElement>('.ad-fondo') || media.parentElement
          let spazio = m.width
          if (riga) {
            const rcs = getComputedStyle(riga)
            spazio = riga.getBoundingClientRect().width - (parseFloat(rcs.paddingLeft) || 0) - (parseFloat(rcs.paddingRight) || 0)
          }
          corniceW1 = Math.min(f.width, visW + (f.width - spazio))
        }
        // Bordo sinistro allineato ai correlati; il riquadro è 100px più grande
        // VERSO DESTRA (scala uniforme → mantiene la proporzione 16:9, cresce anche
        // in altezza), sfruttando lo spazio bianco, senza uscire dallo schermo.
        const EXTRA = 100
        let targetW = contentW + EXTRA
        // clientWidth: senza la barra di scorrimento verticale (innerWidth la include)
        const maxRight = document.documentElement.clientWidth - 8
        if (contentLeft + targetW > maxRight) targetW = Math.max(contentW, maxRight - contentLeft)
        sFull = targetW / Math.max(1, corniceW1)
        dxFull = contentLeft - b.left - sFull * (f.left - b.left)
        // Da agganciato la cornice (fondo pieno, scritta compresa) parte ESATTAMENTE dal bordo basso
        // del menu, sotto la linea rossa di lettura: prima restava una fascia di 16px in cui si vedeva
        // scorrere la notizia sotto (Cirano, 27.10.2026: «attaccata alla linea rossa, senza spazi»).
        dyFull = ALZA - sFull * (f.top - b.top)
        if (rv) {
          const sinistra = Math.max(contentLeft, rv.right + 16)
          const largo = Math.min(targetW, maxRight - sinistra)
          vidNascosto = largo < 170
          sVid = Math.max(1, largo) / Math.max(1, corniceW1)
          dxVid = sinistra - b.left - sVid * (f.left - b.left)
          dyVid = ALZA - sVid * (f.top - b.top)
        }
      } else {
        // mobile / niente colonna: NIENTE rimpicciolimento: resta a piena
        // larghezza, già allineato al contenuto (notizie e skyscraper).
        sFull = 1
        dxFull = 0
        dyFull = 0
        sVid = 1; dxVid = 0; dyVid = 0; vidNascosto = false
        corniceW1 = corniceW0
      }
      // Telefono (Cirano, 24.10.2026: «deve essere attaccato, senza alcuno spazio»): da incollato
      // il bordo alto del creativo combacia col bordo basso della testata; la scritta e il margine
      // della cornice sopra il creativo passano sotto la testata. Su computer resta com'era.
      const creativo = window.innerWidth < 1024 ? banner.querySelector<HTMLElement>('img, video') : null
      if (creativo && creativo.getBoundingClientRect().height > 0) {
        const sopra = creativo.getBoundingClientRect().top - outer.getBoundingClientRect().top
        outer.style.top = `${Math.round(hdr - sopra)}px`
      } else outer.style.top = ''
      applica()
    }

    // Parte del banner che si VEDE (creativo, altrimenti cornice): il riquadro intero ha sotto una
    // fascia trasparente e la colonna correlati restava ~86 px piu' in basso (Cirano, 04.11.2026)
    const visibile = () => {
      // cornice staccata dalla pagina (creativo arrivato dopo la misura): si riprende quella vera, se no
      // misurava zero e il banner restava pieno sopra i correlati (Cirano, 04.11.2026, CaffeOnline)
      if (!cornice?.isConnected) cornice = banner.querySelector<HTMLElement>('[data-banner-slot] > *')
      const m = cornice?.querySelector<HTMLElement>('img, video, iframe')
      const r = m?.getBoundingClientRect()
      if (r && r.height > 0) {
        const c = cornice!.getBoundingClientRect()
        return { top: c.top, bottom: r.bottom }
      }
      return (cornice || banner).getBoundingClientRect()
    }

    // Disegna il banner nello stato st (0 = grande, 1 = accanto al video, 2 = agganciato sopra i correlati). offY e opMul servono
    // all'animazione «sale e risale»; riservaOk = si possono misurare spazio sopra la colonna e dissolvenza.
    const disegna = (st: number, offY: number, opMul: number, riservaOk: boolean) => {
      const p = st > 0 ? 1 : 0
      const accanto = st === 1
      const s = p ? (accanto ? sVid : sFull) : 1
      if (cornice && corniceW1 < corniceW0) cornice.style.width = p > 0 ? `${(corniceW0 + p * (corniceW1 - corniceW0)).toFixed(1)}px` : ''
      // Appena parte il rimpicciolimento la cornice (scritta compresa) prende il fondo grigio dei
      // banner: agganciato sopra i correlati, sotto la scritta "Pubblicita'" si vedeva la foto o il
      // bianco della pagina (Cirano, 22.10.2026). Da grande resta come gli altri banner.
      cornice?.classList.toggle('ad-agganciato', p > 0)
      banner.style.transform = `translate(${(p * (accanto ? dxVid : dxFull)).toFixed(1)}px, ${(p * (accanto ? dyVid : dyFull) + offY).toFixed(1)}px) scale(${(s * (offY < 0 ? 0.97 : 1)).toFixed(4)})`
      // La scritta "Pubblicita'" non si rimpicciolisce: resta grande come negli altri banner.
      banner.style.setProperty('--ad-s', s.toFixed(4))
      banner.style.willChange = p > 0 && p < 1 ? 'transform' : 'auto'
      // PRIMA si fa spazio alla colonna, POI si misura la distanza per lo svanire: al contrario per
      // qualche frame la colonna risultava ancora sotto il banner e questo diventava semitrasparente
      // (Cirano, 04.11.2026).
      // Spazio sopra gli "Articoli correlati": la colonna scende esattamente di quanto il banner
      // agganciato le entra sopra, così non li copre. Guardie: solo quando il banner è agganciato
      // (p alto) e la colonna è ancora in cima allo schermo (cr.top > -40), con un tetto, così la
      // pagina non si allunga all'infinito scrollando (Cirano, 03.11.2026).
      let riservaAttiva = !!(colRef && parseFloat(colRef.style.paddingTop))
      if (colRef && riservaOk) {
        // Colonna che vibrava scorrendo (Cirano, 09.11.2026): lo spazio si misurava dalla cima della colonna, che
        // pero' si sposta proprio per colpa di quello spazio quando la colonna (sticky) arriva in fondo e viene
        // spinta su: a ogni fotogramma spazio e posizione si correggevano a vicenda. Ora la cima non sale mai sopra
        // il punto in cui la colonna si aggancia (il suo top sticky), cosi' il conto non dipende piu' dallo
        // spazio stesso; e lo spazio si riscrive solo se cambia di almeno 2 px.
        const cr = colRef.getBoundingClientRect()
        const agganciata = parseFloat(getComputedStyle(colRef).top) || 0
        const cima = Math.max(cr.top, agganciata)
        const giu = visibile().bottom - cima
        const riserva = p > 0.15 && giu > 0 ? Math.round(Math.min(giu + 12, 900)) : 0
        const prima = parseFloat(colRef.style.paddingTop) || 0
        if (Math.abs(riserva - prima) >= 2 || (riserva === 0) !== (prima === 0)) colRef.style.paddingTop = riserva ? `${riserva}px` : ''
        riservaAttiva = riserva > 0
      }
      // Svanisci (fade rapido) PRIMA di toccare la colonna correlati: si guarda il primo elemento
      // della colonna che sta ancora sotto il bordo alto del banner (quelli gia' saliti oltre non
      // contano). Con lo spazio riservato sopra la colonna (12 px) resta pieno; appena la distanza
      // scende sotto i 4 px cala e appena entra sopra una notizia e' sparito, cosi' non la copre mai.
      let op = 1
      // Mentre la colonna scende per fargli posto il banner resta SEMPRE pieno: misurare la distanza
      // anche li' lo faceva sbiadire per qualche frame (Cirano, 04.11.2026). Svanisce solo quando la
      // colonna non scende piu' e una notizia gli passerebbe davvero sotto.
      // In fondo all'articolo la colonna (sticky) non puo' piu' scendere: lo spazio sopra la spinge in su
      // invece che giu' e le notizie restavano sotto il banner pieno (Cirano, 04.11.2026). Anche con lo
      // spazio riservato si misura, ma con una soglia piu' larga (-8 px), cosi' mentre la colonna scende
      // normalmente il banner non sbiadisce.
      const colOra = window.innerWidth >= 1024 ? document.getElementById('correlati-col') : null
      // notizie della colonna lette ora: l'elenco preso alla misura puo' essere vecchio (vedi sotto)
      const items = colOra ? Array.from(colOra.querySelectorAll<HTMLElement>(':scope > *:not(:last-child), :scope > :last-child, :scope > :last-child > *')) : colItems
      if (items.length && p > 0.15 && riservaOk) {
        const bb = visibile()
        let gap = Infinity
        for (const el of items) {
          const er = el.getBoundingClientRect()
          if (er.height === 0 || er.bottom <= bb.top + 2) continue
          gap = Math.min(gap, er.top - bb.bottom)
        }
        const soglia = riservaAttiva ? -8 : 4
        if (gap < soglia) op = Math.max(0, Math.min(1, (gap - soglia + 8) / 8))
      }
      // Piu' giu' tutte le notizie della colonna sono gia' salite oltre il banner: il calcolo qui sopra non
      // trovava piu' niente sotto e il banner tornava pieno sopra «Continua con la lettura», i commenti e
      // i banner a tutta larghezza (Cirano, 05.11.2026). Finita la colonna resta sparito; ricompare solo
      // tornando su. La colonna si cerca ogni volta: React puo' averla sostituita dopo la misura (creativo arrivato
      // in ritardo) e l'elemento vecchio, staccato, non dice piu' dove sta (05.11.2026).
      if (colOra && p > 0.15 && riservaOk && colOra.getBoundingClientRect().bottom < visibile().bottom + 8) op = 0
      if (accanto && vidNascosto) op = 0
      op *= opMul
      banner.style.opacity = op.toFixed(3)
      // Svanito non deve piu' prendere i clic: restava invisibile sopra la pagina
      // e copriva i banner e i link che ci scorrevano sotto. Prima qui si metteva pointer-events:auto
      // sull'intero contenitore (largo quanto la pagina): i clic sulle notizie correlate finivano sul
      // link del banner e portavano a /pubblicita (Cirano, 11.11.2026). Ora il contenitore resta sempre
      // senza clic e li prende solo il creativo visibile (globals.css, .banner-agganciato).
      banner.toggleAttribute('data-spento', op <= 0.05)
    }

    // Soluzione B (Cirano, 11.11.2026, simulazione «Sale e risale»): niente piu' rimpicciolimento graduale,
    // che a meta' strada passava sopra il testo. Appena la prima riga del corpo arriva al bordo basso del
    // banner, il banner grande sale di poco e svanisce (0,2 s); poi ricompare gia' piccolo sopra i correlati,
    // salendo dal basso (0,38 s). Tornando su fa il contrario. La colonna scende per fargli posto prima che
    // compaia, cosi' non copre mai niente. Su mobile (sFull = 1, dx = dy = 0) cambia solo per un attimo.
    let stato = 0                 // stato disegnato: 0 grande, 1 accanto al video, 2 agganciato
    let fase: 'ferma' | 'esce' | 'entra' = 'ferma'
    let tEsce = 0, tFine = 0
    const OUT = 200, IN = 380
    const ridotto = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const bersaglio = () => (window.scrollY <= inizio + 2 ? 0 : window.scrollY < fineVideo ? 1 : 2)
    const entra = () => {
      stato = bersaglio()
      fase = 'entra'
      banner.style.transition = 'none'
      if (colRef) colRef.style.transition = 'padding-top .32s cubic-bezier(.2,.7,.2,1)'
      // posizione finale, invisibile: si misura e si fa spazio nella colonna prima di farlo comparire
      disegna(stato, 0, 0, true)
      disegna(stato, stato > 0 ? 18 : -24, 0, false)
      void banner.offsetWidth
      banner.style.transition = `opacity ${IN - 100}ms ease, transform ${IN}ms cubic-bezier(.2,.7,.2,1)`
      disegna(stato, 0, 1, false)
      tFine = window.setTimeout(() => {
        fase = 'ferma'
        banner.style.transition = 'opacity .18s ease'
        applica()
      }, IN + 20)
    }
    const applica = () => {
      ticking = false
      const t = bersaglio()
      if (fase === 'ferma' && t !== stato) {
        if (ridotto) { stato = t; disegna(stato, 0, 1, true); return }
        fase = 'esce'
        banner.style.transition = `opacity ${OUT}ms ease, transform ${OUT}ms ease`
        disegna(stato, stato === 0 ? -24 : 18, 0, false)
        tEsce = window.setTimeout(entra, OUT)
        return
      }
      if (fase === 'ferma') disegna(stato, 0, 1, true)
    }

    const onScroll = () => {
      if (ticking) return
      ticking = true
      rafId = requestAnimationFrame(applica)
    }

    misura()
    // Le creatività dell'ad-server arrivano in modo ASINCRONO (fetch + load
    // dell'immagine) e cambiano l'ingombro DOPO il mount: se non rimisuriamo, la
    // geometria resta quella iniziale e il banner agganciato finisce storto o
    // tagliato fuori schermo. Rimisura quando qualcosa cambia misura o carica.
    // Rimisura solo per cambi veri (larghezza, contenuti caricati): la scritta
    // "Pubblicita'" che cresce mentre il banner si rimpicciolisce cambia di poco
    // l'altezza e non deve far ripartire la misura a ogni scroll.
    let ultimaW = 0, ultimaH = 0
    const ro = new ResizeObserver(() => {
      const w = outer.offsetWidth, h = document.body.offsetHeight
      if (w === ultimaW && Math.abs(h - ultimaH) < 60) return
      ultimaW = w; ultimaH = h
      misura()
    })
    ro.observe(outer)
    ro.observe(document.body)
    const col0 = document.getElementById('correlati-col')
    if (col0) ro.observe(col0)
    const ascoltaMedia = () => banner.querySelectorAll('img, video').forEach(m => {
      m.addEventListener('load', misura, { once: true })
      m.addEventListener('loadeddata', misura, { once: true })
    })
    ascoltaMedia()
    // Il creativo della campagna arriva dall'ad-server anche dopo 2-3 secondi e prende il posto del
    // segnaposto: si rimisura appena cambia (prima solo a 0,4 e 1,5 s, e un creativo arrivato dopo lasciava
    // la misura vecchia: il banner agganciato copriva gli «Articoli correlati», Cirano 04.11.2026).
    let mutRaf = 0
    const conta = (n: Node) => n instanceof HTMLElement && (n.matches('img, video, iframe, [data-banner-slot], [data-banner-slot] > *') || !!n.querySelector('img, video, iframe'))
    const mo = new MutationObserver(rec => {
      // solo creativo o cornice nuovi: un banner HTML animato cambia il suo DOM di continuo
      if (!rec.some(r => [...r.addedNodes].some(conta) || [...r.removedNodes].some(conta))) return
      cancelAnimationFrame(mutRaf)
      mutRaf = requestAnimationFrame(() => { ascoltaMedia(); misura() })
    })
    mo.observe(banner, { childList: true, subtree: true })
    const t1 = window.setTimeout(misura, 400)
    const t2 = window.setTimeout(misura, 1500)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', misura, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      cancelAnimationFrame(mutRaf)
      window.clearTimeout(tEsce)
      window.clearTimeout(tFine)
      mo.disconnect()
      if (colRef) { colRef.style.paddingTop = ''; colRef.style.transition = '' }
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', misura)
    }
  }, [])

  return (
    // pointer-events-none: lo sticky resta grande quanto il banner a piena misura
    // anche quando questo si rimpicciolisce nell'angolo, e senza questa classe
    // quel riquadro vuoto e invisibile bloccava i clic su tutto cio' che gli
    // passava sotto (es. il banner Zurich Wine Festival in fondo all'articolo).
    // I clic li prende solo il banner interno, dove si vede davvero.
    // overflow-x-clip: agganciato a destra, il riquadro del banner (largo quanto la
    // pagina, rimpicciolito) usciva oltre il bordo destro dello schermo e allargava
    // tutta la pagina (scorrimento orizzontale, linea rossa piu' lunga dell'header).
    // clip, a differenza di hidden, non rompe lo sticky.
    <div ref={outerRef} className={`banner-agg-wrap ${className} pointer-events-none lg:sticky lg:top-[calc(var(--hdr-h,64px)-15px)] z-40 mt-6 overflow-x-clip`}>
      {/* Senza sfondo (21.10.2026): la cornice ora e' larga quanto il banner e uno sfondo pieno
          copriva la foto dell'articolo accanto. Clic solo sulla cornice, non sull'area vuota.
          origin alto-sinistra per ancorare l'angolo durante la morph. */}
      <div ref={bannerRef} className="banner-agganciato pointer-events-none container-tt py-2 origin-top-left">
        {children}
      </div>
    </div>
  )
}
