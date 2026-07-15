import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Palette del sito live (Webflow): rosso primario, neri e grigi editoriali
        primary: '#c30d0d',
        ink: '#131313',
        night: '#1b1b1b',
        line: '#e6e6e6',
        corpo: '#2b2b2b',
        adlabel: '#535353',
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
