// Regole della pagina /foto senza dipendenze dal server: le usa anche ElencoFoto, che gira nel
// browser. Stavano in lib/foto.ts, che legge i file con fs: importate da un componente client
// facevano fallire la build (02.11.2026).

/** Pagina /foto (02.11.2026, variante C): di base solo le gallerie vere, da 10 foto in su o con la spunta. */
export const FOTO_MINIME = 10
export const galleriaVera = (v: { numero: number; sempre?: boolean }) => v.numero >= FOTO_MINIME || !!v.sempre
