import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        parchment:    { DEFAULT: '#F5E6C8', dark: '#E8D5A8' },
        ink:          { DEFAULT: '#3E2723', light: '#5D4037' },
        vermilion:    '#C62828',
        'gold-leaf':  '#FFD54F',
        indigo:       '#1A237E',
        forest:       '#1B5E20',
      },
      fontFamily: {
        display: ['MedievalSharp', 'Noto Serif SC', 'serif'],
        body:    ['Noto Serif SC', 'serif'],
        ui:      ['Inter', 'PingFang SC', 'sans-serif'],
      },
      boxShadow: {
        painting: '0 4px 16px rgba(62,39,35,0.25), inset 0 0 30px rgba(62,39,35,0.1)',
        gold:     '0 0 20px rgba(255,213,79,0.4)',
      },
      animation: {
        'cat-escape':   'catEscape 1.2s cubic-bezier(0.34,1.56,0.64,1)',
        'shake':        'shake 0.5s ease-in-out',
        'glow-pulse':   'glowPulse 2s ease-in-out infinite',
        'parchment-in': 'parchmentUnfold 0.6s ease-out',
      },
      keyframes: {
        catEscape: {
          '0%': { transform: 'scale(0.8) translateY(0)', opacity: '0' },
          '50%': { transform: 'scale(1.1) translateY(-20px)', opacity: '1' },
          '100%': { transform: 'scale(1) translateY(0)', opacity: '1' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(255,213,79,0.2)' },
          '50%': { boxShadow: '0 0 20px rgba(255,213,79,0.6)' },
        },
        parchmentUnfold: {
          '0%': { transform: 'scaleY(0)', opacity: '0' },
          '100%': { transform: 'scaleY(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

export default config
