import type { Config } from 'tailwindcss'

const config: Config = {
  // Sul telefono il tocco lascia acceso lo stato hover (titoli rossi): hover solo con mouse (27.11.2026)
  future: { hoverOnlyWhenSupported: true },
  // La variante dark: segue il toggle (data-theme="dark"), non il tema di sistema.
  darkMode: ['selector', '[data-theme="dark"]'],
  // anche lib/: ci sono classi scritte per intero (es. lib/griglia.ts), se no Tailwind non le genera
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Palette come variabili CSS in canali RGB: cambia col tema (chiaro/scuro,
        // vedi globals.css) e supporta l'opacità (bg-primary/5, bg-line/50, ...).
        primary: 'rgb(var(--primary) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        night: 'rgb(var(--night) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        corpo: 'rgb(var(--corpo) / <alpha-value>)',
        adlabel: 'rgb(var(--adlabel) / <alpha-value>)',
        meta: 'rgb(var(--meta) / <alpha-value>)',
        page: 'rgb(var(--bg) / <alpha-value>)',    // sfondo pagina (theme-aware): usa bg-page
        card: 'rgb(var(--card) / <alpha-value>)',  // superfici/box (theme-aware): usa bg-card al posto di bg-white
        // brand storico (badge, accenti secondari)
        brand: {
          green: '#009246',
          red: '#ce2b37',
        },
      },
      fontFamily: {
        sans: ['var(--font-roboto)', 'Roboto', 'ui-sans-serif', 'system-ui', 'Arial', 'sans-serif'],
        cooper: ['"Cooper Hewitt"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        barlow: ['"Barlow Condensed"', '"Arial Narrow"', 'sans-serif'],
      },
      maxWidth: { content: '1320px' },
    },
  },
  plugins: [],
}
export default config
