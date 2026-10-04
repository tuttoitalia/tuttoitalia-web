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
// con piu' lettori). (2) e (3) sono provvisorie: in home il geo IP viene chiesto SEMPRE e
// le corregge sul posto, cosi chi era a Zurigo e oggi si collega dall'Italia non vede
// piu' la zona svizzera ricordata. Dall'Italia la zona e' 'italia' (solo notizie
// sull'Italia, se ci sono); da qualunque altro paese nessuna fascia. Finche' la zona e'
// provvisoria la fascia occupa il suo spazio ma resta invisibile (globals.css): chi e'
// in Italia non vede mai, nemmeno per un istante, notizie di una zona svizzera.
// data-paese="it" (su TUTTE le pagine): il lettore e' in Italia (fuso orario italiano,
// posizione italiana scelta a mano o geo IP italiano ricordato). Serve ai banner: niente
// segnaposto svizzeri (globals.css) e luogo=it all'ad-server (lib/banner-luogo.ts).
// Roaming: con una SIM svizzera in Italia il traffico mobile esce dalla rete dell'operatore
// svizzero e l'IP risulta in Svizzera (es. Sunrise, Bellinzona). Il fuso orario del
// dispositivo invece lo imposta il telefono sul posto: 'Europe/Rome' vince sull'IP svizzero.
export const FUSI_ITALIA = /^Europe\/(Rome|Vatican|San_Marino)$/
export const ZONA_HEAD_SCRIPT = `(function(){try{
var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}var fi=/^Europe\\/(Rome|Vatican|San_Marino)$/.test(tz);
var d=document.documentElement,Z=['italiana','francese','tedesca','italia'],ok=function(z){return Z.indexOf(z)>=0};
var pi=fi;try{var p0=JSON.parse(localStorage.getItem('${LS_POS}')||'null');var a0=JSON.parse(localStorage.getItem('${LS_AUTO}')||'null');if(p0&&ok(p0.z))pi=p0.z==='italia';else if(a0&&a0.z==='italia')pi=true}catch(e){}
if(pi)d.setAttribute('data-paese','it');
var z=new URLSearchParams(location.search).get('zona');
if(!ok(z)){try{z=sessionStorage.getItem('${SS_KEY}')}catch(e){}}
if(ok(z)){d.setAttribute('data-zona',z);return}
var ps=null;try{ps=JSON.parse(localStorage.getItem('${LS_POS}')||'null')}catch(e){}if(ps&&ok(ps.z)){d.setAttribute('data-zona',ps.z);return}
var home=/^\\/(de|fr|en)?\\/?$/.test(location.pathname),c=null;
try{c=JSON.parse(localStorage.getItem('${LS_AUTO}')||'null');if(c&&!(Date.now()-c.t<6048e5))c=null}catch(e){}
if(c&&ok(c.z))d.setAttribute('data-zona',c.z);else if(!c&&home)d.setAttribute('data-zona','tedesca');
if(!home)return;
d.setAttribute('data-zona-provvisoria','1');
fetch('${ADMIN}/api/pubblico/geo').then(function(r){return r.ok?r.json():null}).then(function(g){
if(!g){d.removeAttribute('data-zona-provvisoria');return}var p=String(g.country||'').toUpperCase(),n=(p==='IT'||p==='SM'||p==='VA'||(p==='CH'&&fi))?'italia':(p==='CH'&&ok(g.zona))?g.zona:'nessuna';
try{localStorage.setItem('${LS_AUTO}',JSON.stringify({z:n,t:Date.now()}))}catch(e){}
if(n==='italia')d.setAttribute('data-paese','it');else if(!fi)d.removeAttribute('data-paese');
if(!d.getAttribute('data-zona-provvisoria'))return;
d.removeAttribute('data-zona-provvisoria');
if(n==='nessuna')d.removeAttribute('data-zona');else d.setAttribute('data-zona',n);
}).catch(function(){d.removeAttribute('data-zona-provvisoria')});
}catch(e){}})();`
