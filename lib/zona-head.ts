// Zona del visitatore per la fascia «Dalla tua regione» (components/DallaTuaRegione.tsx).
// File senza 'use client': la costante stringa serve al layout server (script nel <head>).

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
// La scelta fatta a mano dal menu vale solo per la sessione in corso: alla visita
// successiva torna la zona reale del visitatore (chi si collega da Zurigo vede la
// Svizzera tedesca). La vecchia chiave permanente 'zona-scelta' non viene piu' letta.
export const SS_KEY = 'zona-sessione'
// Zona rilevata in automatico (profilo o geo IP), ricordata 7 giorni.
export const LS_AUTO = 'zona-auto'
// Posizione scritta dal lettore («Modifica posizione»: CAP o localita) con zona e
// coordinate. Vale finche' non la cambia o torna alla posizione automatica.
export const LS_POS = 'zona-posizione'

// Script inline nel <head> (app/layout.tsx): gira PRIMA del paint, senza aspettare
// il JavaScript della pagina. Mette la zona su <html data-zona="..."> e il CSS
// (globals.css, .zona-band) mostra subito la fascia giusta, gia' presente nell'HTML.
// Ordine: (0) ?zona= nell'URL, (1) scelta manuale di questa sessione, (1b) posizione
// scritta dal lettore («Modifica posizione»), (2) zona
// automatica ricordata (7 giorni), (3) prima visita in home: la Svizzera tedesca (la zona
// con piu' lettori; col fuso orario italiano 'italia'). In home il geo IP viene chiesto
// SEMPRE e corregge (2) e (3) sul posto, cosi chi era a Zurigo e oggi si collega
// dall'Italia non vede piu' la zona svizzera ricordata. Dall'Italia la zona e' 'italia'
// (solo notizie sull'Italia, se ci sono); da qualunque altro paese nessuna fascia.
// Se la zona e' coerente col fuso orario del dispositivo (zona svizzera con fuso
// svizzero, 'italia' con fuso italiano) la fascia si vede SUBITO (data-zona-auto) e il
// geo IP la cambia solo se serve: prima restava invisibile fino alla risposta del geo e
// in home c'era un buco bianco (13.10.2026). Altrimenti la zona e' provvisoria
// (data-zona-provvisoria): la fascia occupa il suo spazio ma resta invisibile
// (globals.css), cosi chi e' in Italia non vede mai notizie di una zona svizzera.
// data-paese="it" (su TUTTE le pagine): il lettore e' in Italia (fuso orario italiano,
// posizione italiana scelta a mano o geo IP italiano ricordato). Serve ai banner: niente
// segnaposto svizzeri (globals.css) e luogo=it all'ad-server (lib/banner-luogo.ts).
// Roaming: con una SIM svizzera in Italia il traffico mobile esce dalla rete dell'operatore
// svizzero e l'IP risulta in Svizzera (es. Sunrise, Bellinzona). Il fuso orario del
// dispositivo invece lo imposta il telefono sul posto: per le notizie 'Europe/Rome' vince
// sull'IP svizzero (zona 'italia'). Per i banner no (Cirano, 28.10.2026): chi ha una SIM
// svizzera abita in Svizzera e vede i banner svizzeri, quindi con IP svizzero niente
// data-paese (il paese dell'IP resta ricordato in LS_AUTO.p per le pagine senza geo).
export const FUSI_ITALIA = /^Europe\/(Rome|Vatican|San_Marino)$/
export const ZONA_HEAD_SCRIPT = `(function(){try{
var A=null;try{var q=new URLSearchParams(location.search);if(q.get('anteprima_paese')&&q.get('af')){A={p:q.get('anteprima_paese'),f:q.get('af')};sessionStorage.setItem('anteprima-paese',JSON.stringify(A))}else A=JSON.parse(sessionStorage.getItem('anteprima-paese')||'null')}catch(e){}
if(A&&A.p){window.__ANT=A;var dA=document.documentElement,zA={'IT':'italia','CH-ZH':'tedesca','CH-GE':'francese','CH-TI':'italiana'}[A.p];if(A.p==='IT')dA.setAttribute('data-paese','it');if(zA){dA.setAttribute('data-zona',zA);dA.setAttribute('data-zona-auto','1')}
var of=window.fetch;window.fetch=function(u,o){try{if(/action=(impression|click)/.test(String(u&&u.url||u)))return Promise.resolve(new Response('{}'))}catch(e){}return of.apply(this,arguments)};return}
var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}var fi=/^Europe\\/(Rome|Vatican|San_Marino)$/.test(tz);
var d=document.documentElement,Z=['italiana','francese','tedesca','italia'],ok=function(z){return Z.indexOf(z)>=0};
var pi=fi;try{var p0=JSON.parse(localStorage.getItem('${LS_POS}')||'null');var a0=JSON.parse(localStorage.getItem('${LS_AUTO}')||'null');if(p0&&ok(p0.z))pi=p0.z==='italia';else if(a0&&a0.z==='italia')pi=true;if(a0&&a0.p==='CH'&&Date.now()-a0.t<6048e5)pi=false}catch(e){}
if(pi)d.setAttribute('data-paese','it');
var z=new URLSearchParams(location.search).get('zona');
if(!ok(z)){try{z=sessionStorage.getItem('${SS_KEY}')}catch(e){}}
if(ok(z)){d.setAttribute('data-zona',z);return}
var ps=null;try{ps=JSON.parse(localStorage.getItem('${LS_POS}')||'null')}catch(e){}if(ps&&ok(ps.z)){d.setAttribute('data-zona',ps.z);return}
var home=/^\\/(de|fr|en)?\\/?$/.test(location.pathname),c=null;
try{c=JSON.parse(localStorage.getItem('${LS_AUTO}')||'null');if(c&&!(Date.now()-c.t<6048e5))c=null}catch(e){}
var ch=/^Europe\\/(Zurich|Busingen)$/.test(tz),gz=(c&&ok(c.z))?c.z:(!c&&home)?(fi?'italia':'tedesca'):null;
if(gz)d.setAttribute('data-zona',gz);
if(!home)return;
d.setAttribute(gz&&(gz==='italia'?fi:ch)?'data-zona-auto':'data-zona-provvisoria','1');
var fine=function(){d.removeAttribute('data-zona-provvisoria')};
fetch('${ADMIN}/api/pubblico/geo').then(function(r){return r.ok?r.json():null}).then(function(g){
if(!g){fine();return}var p=String(g.country||'').toUpperCase(),n=(p==='IT'||p==='SM'||p==='VA'||(p==='CH'&&fi))?'italia':(p==='CH'&&ok(g.zona))?g.zona:'nessuna';
try{localStorage.setItem('${LS_AUTO}',JSON.stringify({z:n,t:Date.now(),p:p}))}catch(e){}
if(n==='italia'&&p!=='CH')d.setAttribute('data-paese','it');else if(!fi||p==='CH')d.removeAttribute('data-paese');
if(!d.hasAttribute('data-zona-provvisoria')&&!d.hasAttribute('data-zona-auto'))return;
fine();d.removeAttribute('data-zona-auto');
if(n==='nessuna')d.removeAttribute('data-zona');else if(d.getAttribute('data-zona')!==n)d.setAttribute('data-zona',n);
}).catch(fine);
}catch(e){}})();`
