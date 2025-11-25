
import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: "class",   // <-- DARK MODE ENABLED ✔️

  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],

  theme: {
    extend: {
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
      },
    },
  },

  plugins: [],
}

export default config
