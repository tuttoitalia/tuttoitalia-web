// Stile della guida ristoranti (Cirano, 25.11.2026): una cornice sola con la cartina e, accanto, la colonna di
// titolo, ricerca, filtri e cantoni. Cartina intera = testata sabbia (soluzione A); con un cantone scelto o con
// la classifica la cartina va in miniatura e la colonna diventa tutta avorio (soluzione B). Di notte cartina
// cacao ed elenco oro antico. Sulle pagine delle citta la stessa testata e' una barra orizzontale (gg-riga).
export const STILE_GUIDA = `
.gg{--gg-testata:#dccbb4;--gg-testata-t:#131313;--gg-piccolo:#3b2f1c;--gg-vicino:#9d0909;--gg-tab:rgba(255,255,255,.42);--gg-attivo:#3b2f1c;--gg-attivo-t:#fff;--gg-campo:#fff;--gg-segna:#5e564a;--gg-linea:#e2d5c1;--gg-col:#f3efe8;--gg-tess:#fff;--gg-sopra:#dccbb4;--gg-riga:#dccfba}
.gg.gg-ridotta{--gg-testata:#f3efe8;--gg-piccolo:#6a5a44;--gg-vicino:#c30d0d;--gg-tab:#e6dccb}
[data-theme="dark"] .gg{--gg-testata:#2f2921;--gg-testata-t:#d6dae0;--gg-piccolo:#f6eddd;--gg-vicino:#e9c77b;--gg-tab:#1b1815;--gg-attivo:#dccbb4;--gg-attivo-t:#2a2115;--gg-campo:#121316;--gg-segna:#b9b1a3;--gg-linea:#3a352d;--gg-col:#1b1d22;--gg-tess:#25262b;--gg-sopra:#4a3f30;--gg-riga:#33353c}
[data-theme="dark"] .gg.gg-ridotta{--gg-testata:#1b1d22;--gg-piccolo:#b9b1a3;--gg-tab:#2a2b30}
.gg-cornice{display:grid;grid-template-columns:minmax(0,1fr) 440px;grid-template-areas:"mappa bar" "mappa lato";grid-template-rows:auto 1fr;border:1px solid var(--gg-linea);border-radius:18px;overflow:clip;scroll-margin-top:150px}
.gg-bar{grid-area:bar;display:flex;flex-wrap:wrap;align-items:center;gap:9px 12px;background:var(--gg-testata);color:var(--gg-testata-t);padding:16px 20px 13px;min-width:0}
.gg-ridotta .gg-bar{border-bottom:1px solid var(--gg-riga)}
.gg-bar h1{flex:1 1 100%;min-width:0;font-size:28px;line-height:1.12;font-weight:600}
.gg-bar h1 small{display:block;margin-top:3px;font-size:12.5px;font-weight:400;line-height:1.3;color:var(--gg-piccolo)}
.gg-campo{display:flex;align-items:center;gap:6px;flex:1 1 190px;min-width:0;border-radius:99px;padding:3px 3px 3px 12px;background:var(--gg-campo);border:1px solid var(--gg-linea)}
.gg-campo svg{flex:none}
.gg-campo input,.gg-campo select{flex:1;min-width:0;width:100%;min-height:36px;border:0;background:transparent;color:rgb(var(--ink));font-size:16px;outline:none}
.gg-campo select{font-weight:600;cursor:pointer;padding-right:4px}
.gg-campo select option{color:#131313}
.gg-campo input::placeholder{color:var(--gg-segna);opacity:1}
.gg-campo:focus-within{outline:2px solid #e9c77b;outline-offset:1px}
.gg-cerca{flex:none;min-height:36px;border-radius:99px;padding:0 14px;background:var(--gg-attivo);color:var(--gg-attivo-t);font-size:13.5px;font-weight:700}
.gg-x{display:flex;flex:none;width:30px;height:36px;align-items:center;justify-content:center;border-radius:99px;color:rgb(var(--ink))}
.gg-vicino{display:inline-flex;align-items:center;gap:6px;min-height:40px;white-space:nowrap;font-size:13.5px;font-weight:700;color:var(--gg-vicino)}
.gg-vicino:hover{text-decoration:underline}
.gg-tipi{display:flex;flex:1 1 100%;gap:3px;padding:3px;border-radius:10px;background:var(--gg-tab)}
.gg-tipi button{flex:1;min-height:36px;padding:0 8px;border-radius:8px;font-size:13.5px;font-weight:600;color:var(--gg-testata-t)}
.gg-tipi button[aria-pressed=true]{background:var(--gg-attivo);color:var(--gg-attivo-t)}
.gg-errore{flex:1 1 100%;font-size:13.5px;font-weight:700;color:#9d0909}
[data-theme="dark"] .gg-errore{color:#ff8f86}
.gg-mappa{grid-area:mappa;align-self:center;min-width:0;padding:22px 28px}
.gg-mappa>div:first-child{max-width:700px;margin:0 auto}
.gg-lato{grid-area:lato;min-width:0;background:var(--gg-col);padding:14px 20px 18px}
.gg-azioni{display:flex;flex-wrap:wrap;gap:8px;margin:9px 0}
.gg-seg{display:inline-flex;align-self:flex-start;gap:4px;padding:4px;border-radius:99px;background:var(--gg-tess)}.gg-seg button{min-height:34px;padding:0 14px;border-radius:99px;font-size:14px;font-weight:600;color:rgb(var(--ink))}.gg-seg button[aria-pressed=true]{background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.14)}.dark .gg-seg button[aria-pressed=true]{background:#3a352d}
.gg-dove{position:relative}.gg-tendina{position:absolute;z-index:30;left:0;right:0;top:calc(100% + 6px);background:#fff;border-radius:14px;box-shadow:0 12px 30px rgba(59,47,28,.2);overflow:hidden;list-style:none;margin:0;padding:0}.dark .gg-tendina{background:#2b2926}.gg-tendina button{display:flex;width:100%;gap:12px;align-items:center;padding:9px 14px;text-align:left;border-top:1px solid #f0e8dc;font-size:15px;color:rgb(var(--ink))}.gg-tendina li:first-child button{border-top:0}.gg-tendina button:hover,.gg-tendina button:focus-visible{background:#faf5ec}.dark .gg-tendina button:hover{background:#353029}.gg-tendina img,.gg-tendina i{width:38px;height:38px;border-radius:9px;object-fit:cover;flex:none;background:#e3d5c0}.gg-tendina b{display:block;font-weight:700}.gg-tendina small{font-size:13px;color:rgb(var(--corpo))}
.gg-menu{flex:1 1 150px;min-width:0;width:100%;min-height:40px;border:1.5px solid var(--gg-linea);border-radius:99px;background:var(--gg-tess);color:rgb(var(--ink));padding:0 12px;font-size:16px;font-weight:500;cursor:pointer}
.gg-classifica{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:40px;padding:0 14px;border-radius:99px;border:1.5px solid #c9961a;background:var(--gg-tess,#fff);color:rgb(var(--ink));font-size:13.5px;font-weight:700;white-space:nowrap}
.gg-classifica svg{color:#a87a0c}
.gg-classifica:hover,.gg-classifica[aria-pressed=true]{background:#fff1cc;color:#131313}
[data-theme="dark"] .gg-classifica{border-color:#a98a45;background:#25262b}
[data-theme="dark"] .gg-classifica svg{color:#e9c77b}
[data-theme="dark"] .gg-classifica:hover,[data-theme="dark"] .gg-classifica[aria-pressed=true]{background:#332d22;color:#f6eddd}
.gg-menu,.gg-campo select{-webkit-appearance:none;appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238a7a62' stroke-width='3'%3E%3Cpath d='M5 9l7 7 7-7'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 13px center;text-overflow:ellipsis}
.gg-menu{height:40px;padding-right:32px}
.gg-campo select{height:36px;padding-right:30px}
.gg-menu option{color:#131313}
.gg-voci{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.gg-voci li:last-child:nth-child(odd){grid-column:1/-1}
.gg-voci button{display:flex;width:100%;min-height:40px;align-items:center;justify-content:space-between;gap:8px;border:1px solid var(--gg-linea);border-radius:10px;background:var(--gg-tess);padding:6px 11px;text-align:left;transition:background .15s}
.gg-voci button.gg-on{background:var(--gg-sopra);border-color:var(--gg-sopra)}
.gg-voci b{min-width:0;font-size:15.5px;font-weight:600;line-height:1.15;color:rgb(var(--ink))}
.gg-voci span{flex:none;font-size:12.5px;color:rgb(var(--corpo));font-variant-numeric:tabular-nums;white-space:nowrap}
.gg-comandi{display:flex;flex-direction:column;gap:8px;margin-top:12px}
.gg-comandi .gg-menu{flex:none}
.gg-scelta{flex:1 1 150px;min-width:0}.gg-scelta .gg-menu{cursor:text}.gg-comandi .gg-scelta{flex:none}
.gg-btn{min-height:40px;border:1px solid var(--gg-linea);border-radius:99px;background:var(--gg-tess);color:rgb(var(--ink));font-size:14px;font-weight:600}
.gg-btn:hover{background:var(--gg-sopra)}
.gg-ridotta .gg-cornice{grid-template-columns:minmax(0,1fr) 300px;grid-template-areas:"lato bar" "lato mappa";background:linear-gradient(to left,var(--gg-col) 300px,rgb(var(--bg)) 300px)}
.gg-ridotta .gg-lato{background:none;padding:18px 26px 20px}
.gg-ridotta .gg-bar{padding:14px 18px 12px}
.gg-ridotta .gg-bar h1{font-size:20px}
.gg-ridotta .gg-campo{flex-basis:100%}
.gg-ridotta .gg-tipi button{padding:0 4px;font-size:13px}
.gg-ridotta .gg-mappa{align-self:start;position:sticky;top:140px;padding:16px 18px}
.gg-ridotta .cc-avorio{--cc-no:#fff;--cc-bordo:#f3efe8}
[data-theme="dark"] .gg-ridotta .cc-avorio{--cc-no:#2f2d2a;--cc-bordo:#1b1d22}
.gg-elenchi{display:grid;grid-template-columns:minmax(0,1fr);gap:26px 44px}
@media(min-width:820px){.gg-elenchi.gg-due{grid-template-columns:repeat(2,minmax(0,1fr))}.gg-lista.gg-largo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:44px}}
@media(max-width:1080px){.gg-cornice{grid-template-columns:minmax(0,1fr) 380px}.gg-ridotta .gg-elenchi.gg-due,.gg-ridotta .gg-lista.gg-largo{grid-template-columns:minmax(0,1fr)}}
/* pagine delle citta: la testata e' una barra */
.gg-riga .gg-bar{border-radius:14px;padding:9px 10px 9px 20px}
.gg-riga .gg-bar h1{flex:1 1 auto;font-size:25px}
.gg-riga .gg-bar h1 small{display:inline;margin:0 0 0 8px;white-space:nowrap}
.gg-riga .gg-campo{flex:0 1 250px}
.gg-riga .gg-tipi{flex:0 1 auto}
@media(max-width:860px){
.gg-cornice,.gg-ridotta .gg-cornice{grid-template-columns:minmax(0,1fr);grid-template-areas:"bar" "mappa" "lato";grid-template-rows:none;scroll-margin-top:90px}
.gg-ridotta .gg-cornice{background:none}
.gg-bar,.gg-ridotta .gg-bar,.gg-riga .gg-bar{padding:12px 14px}
.gg-bar h1,.gg-ridotta .gg-bar h1,.gg-riga .gg-bar h1{flex-basis:100%;font-size:25px}
.gg-campo,.gg-ridotta .gg-campo,.gg-riga .gg-campo{flex:1 1 100%}
.gg-riga .gg-bar h1 small{display:block;margin:3px 0 0;white-space:normal}
.gg-tipi,.gg-riga .gg-tipi{flex:1 1 200px}
.gg-mappa{padding:14px 12px 6px}
.gg-lato,.gg-ridotta .gg-lato{padding:12px 14px 16px}
.gg-ridotta .gg-mappa{position:static;display:grid;grid-template-columns:minmax(0,1fr) 112px;gap:14px;align-items:center;padding:12px;background:var(--gg-col)}
.gg-ridotta .gg-mappa>div:first-child{grid-column:2;grid-row:1;width:100%}
.gg-ridotta .gg-comandi{grid-column:1;grid-row:1;margin:0}
}
@media(max-width:420px){.gg-voci b{font-size:14px}.gg-voci span{font-size:11.5px}.gg-voci button{padding:6px 9px}}
/* schede: voto sulla stessa riga dei link */
.gg-voto{min-width:0;max-width:100%}
.gg-voto:has([role=radiogroup]){flex:1 1 100%}
.gg-voto>div>div:first-child{gap:4px 10px;font-size:13px}
.gg-voto>div>div:first-child>button{margin-left:0!important;min-height:0;border:0;border-bottom:1.5px solid #e9c77b;border-radius:0;padding:0 0 1px;font-size:13px;font-weight:600}
`
