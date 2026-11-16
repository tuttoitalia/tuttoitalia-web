// Membro collegato gia' nel primo istante della pagina (Cirano, 28.10.2026): il sito e' statico e chi
// e' collegato lo sa solo il browser (localStorage 'membro', lib/membro.ts). Prima React mostrava per un
// attimo «Accedi / Registrati» e poi il nome. Questo script gira nel <head>, prima che la pagina si
// disegni: mette data-membro su <html> e nome, iniziali e foto in variabili CSS; il segnaposto di
// AccountMenu li mostra subito e il bottone di accesso resta nascosto (regole in app/globals.css).
// salvaMembro() tiene allineati attributo e variabili quando si entra o si esce.
export const MEMBRO_HEAD_SCRIPT =
  "(function(){try{var m=JSON.parse(localStorage.getItem('membro')||'null');if(!m||!m.token)return;" +
  "var d=document.documentElement,n=String(m.nome||'').replace(/[\"\\\\\\n]/g,'').trim();" +
  "var p=null;try{p=JSON.parse(localStorage.getItem('profilo-membro')||'null')}catch(e){}" +
  "var i=n.split(/\\s+/).filter(Boolean).slice(0,2).map(function(x){return x.charAt(0).toUpperCase()}).join('')||'?';" +
  "d.setAttribute('data-membro','1');d.style.setProperty('--membro-nome','\"'+(n.split(/\\s+/)[0]||n)+'\"');" +
  "d.style.setProperty('--membro-iniziali','\"'+i+'\"');" +
  "if(p&&p.foto&&/^https:\\/\\//.test(p.foto))d.style.setProperty('--membro-foto','url(\"'+String(p.foto).replace(/[\"\\\\\\n]/g,'')+'\")');" +
  // membership a pagamento ancora valida: niente pubblicita' fin dal primo istante (lib/pagante.ts)
  "var g=null;try{g=JSON.parse(localStorage.getItem('membro-pagante')||'null')}catch(e){}" +
  "if(g&&g.fino>Date.now())d.setAttribute('data-pagante',g.pub?'pub':'1');" +
  "}catch(e){}})();"
