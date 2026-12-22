/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        alabaster: '#FAF9F6',
        obsidian: '#1A1A1A',
        stone: '#6E6A65',
        taupe: '#E5E1DC',
        forest: '#2C3E35',
        bronze: '#B89772',
        sage: '#E9EFEA',
        terracotta: '#F4EAE6',
        terracottaText: '#8E4B3A',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      letterSpacing: {
        editorial: '-0.025em',
        wideLabel: '0.14em',
      },
    },
  },
  plugins: [],
}
