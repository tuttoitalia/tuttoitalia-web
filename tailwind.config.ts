import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Palette come variabili CSS: cambia col tema (chiaro/scuro), vedi globals.css.
        primary: 'var(--primary)',
        ink: 'var(--ink)',
        night: 'var(--night)',
        line: 'var(--line)',
        corpo: 'var(--corpo)',
        adlabel: 'var(--adlabel)',
        meta: 'var(--meta)',
        page: 'var(--bg)',    // sfondo pagina (theme-aware) — usa bg-page
        card: 'var(--card)',  // superfici/box (theme-aware) — usa bg-card al posto di bg-white
        // brand storico (badge, accenti secondari)
        brand: {
          green: '#009246',
          red: '#ce2b37',
        },
      },
      fontFamily: {
        sans: ['var(--font-roboto)', 'Roboto', 'ui-sans-serif', 'system-ui', 'Arial', 'sans-serif'],
        cooper: ['"Cooper Hewitt"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      maxWidth: { content: '1320px' },
    },
  },
  plugins: [],
}
export default config
