import type { Config } from 'tailwindcss'

// Design tokens from the technical spec (Indie Magazine style).
const palette = {
  burgundy: '#501E2B',
  cream: '#F0E9DC',
  dustyRose: '#C68F91',
  charcoal: '#292729',
  olive: '#777B5A',
  warmGray: '#D9D0C5',
}

const category = {
  date: '#B68A79',
  travel: '#69866C',
  tasty: '#B56F70',
  special: '#85739A',
}

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        burgundy: palette.burgundy,
        cream: palette.cream,
        'dusty-rose': palette.dustyRose,
        charcoal: palette.charcoal,
        olive: palette.olive,
        'warm-gray': palette.warmGray,
        category: category,
      },
      fontFamily: {
        display: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'Manrope', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(41, 39, 41, 0.06)',
        pop: '0 12px 32px rgba(41, 39, 41, 0.18)',
      },
      animation: {
        'fade-in': 'fade-in 0.5s ease-out both',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
