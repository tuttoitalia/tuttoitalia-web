// Parametro per l'ad-server (my.tuttoitalia.ch/api/pubblico/banner): '&luogo=it' quando
// il lettore e' in Italia anche se il suo IP e' svizzero (SIM svizzera in roaming,
// posizione italiana scelta a mano). Lo decide lo script nel <head> (lib/zona-head.ts,
// attributo data-paese). Dall'Italia l'ad-server manda solo banner italiani.
export function luogoBanner(): string {
  try { return document.documentElement.getAttribute('data-paese') === 'it' ? '&luogo=it' : '' } catch { return '' }
}
