// Zona del visitatore per la fascia «Dalla tua regione» (components/DallaTuaRegione.tsx).
// File senza 'use client': la costante stringa serve al layout server (script nel <head>).

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
// La scelta fatta a mano dal menu vale solo per la sessione in corso: alla visita
// successiva torna la zona reale del visitatore (chi si collega da Zurigo vede la
// Svizzera tedesca). La vecchia chiave permanente 'zona-scelta' non viene piu' letta.
export const SS_KEY = 'zona-sessione'
// Zona rilevata in automatico (profilo o geo IP), ricordata 7 giorni.
export const LS_AUTO = 'zona-auto'

// Script inline nel <head> (app/layout.tsx): gira PRIMA del paint, senza aspettare
// il JavaScript della pagina. Mette la zona su <html data-zona="..."> e il CSS
// (globals.css, .zona-band) mostra subito la fascia giusta, gia' presente nell'HTML.
// Ordine: (0) ?zona= nell'URL, (1) scelta manuale di questa sessione, (2) zona
// automatica ricordata (7 giorni), (3) prima visita in home: la fascia compare SUBITO
// con la Svizzera tedesca (la zona con piu' lettori) segnata come provvisoria, e il
// geo IP, chiesto in parallelo, la sostituisce sul posto (stesso spazio, niente salti).
// Se il geo dice "fuori Svizzera" la fascia si toglie e la cosa viene ricordata.
export const ZONA_HEAD_SCRIPT = `(function(){try{
var d=document.documentElement,Z=['italiana','francese','tedesca'],ok=function(z){return Z.indexOf(z)>=0};
var z=new URLSearchParams(location.search).get('zona');
if(!ok(z)){try{z=sessionStorage.getItem('${SS_KEY}')}catch(e){}}
var c=null;if(!ok(z)){try{c=JSON.parse(localStorage.getItem('${LS_AUTO}')||'null');if(c&&Date.now()-c.t<6048e5){if(c.z==='nessuna')return;z=c.z}}catch(e){}}
if(ok(z)){d.setAttribute('data-zona',z);return}
if(!/^\\/(de|fr|en)?\\/?$/.test(location.pathname))return;
d.setAttribute('data-zona','tedesca');d.setAttribute('data-zona-provvisoria','1');
fetch('${ADMIN}/api/pubblico/geo').then(function(r){return r.ok?r.json():null}).then(function(g){
if(!g)return;var n=ok(g.zona)?g.zona:'nessuna';
try{localStorage.setItem('${LS_AUTO}',JSON.stringify({z:n,t:Date.now()}))}catch(e){}
if(!d.getAttribute('data-zona-provvisoria'))return;
d.removeAttribute('data-zona-provvisoria');
if(n==='nessuna')d.removeAttribute('data-zona');else d.setAttribute('data-zona',n);
}).catch(function(){});
}catch(e){}})();`
