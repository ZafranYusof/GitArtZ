/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/renderer/**/*.{js,jsx,ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'gh-bg': 'var(--gh-bg)',
        'gh-surface': 'var(--gh-surface)',
        'gh-border': 'var(--gh-border)',
        'gh-text': 'var(--gh-text)',
        'gh-text-muted': 'var(--gh-text-muted)',
        'gh-green-1': '#0e4429',
        'gh-green-2': '#006d32',
        'gh-green-3': '#26a641',
        'gh-green-4': '#39d353',
        // Terminal theme colors
        'term-bg': '#0a0f0a',
        'term-surface': '#0d1a0d',
        'term-surface-alt': '#111b11',
        'term-green': '#00ff41',
        'term-green-dim': '#00cc33',
        'term-green-bright': '#39ff14',
        'term-green-muted': '#4eff4e',
        'term-amber': '#ffb000',
        'term-red': '#ff3333',
        'term-border': '#1a3a1a',
      },
      fontFamily: {
        'mono': ['"Share Tech Mono"', '"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      boxShadow: {
        'glow-sm': '0 0 5px rgba(0, 255, 65, 0.3)',
        'glow-md': '0 0 10px rgba(0, 255, 65, 0.4), 0 0 20px rgba(0, 255, 65, 0.2)',
        'glow-lg': '0 0 15px rgba(0, 255, 65, 0.5), 0 0 30px rgba(0, 255, 65, 0.3), 0 0 45px rgba(0, 255, 65, 0.1)',
        'glow-amber': '0 0 10px rgba(255, 176, 0, 0.4), 0 0 20px rgba(255, 176, 0, 0.2)',
        'glow-red': '0 0 10px rgba(255, 51, 51, 0.4), 0 0 20px rgba(255, 51, 51, 0.2)',
      },
      animation: {
        'flicker': 'flicker 4s infinite',
        'cursor-blink': 'cursorBlink 1s step-end infinite',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
        'boot-text': 'bootText 0.05s steps(1) forwards',
        'crt-on': 'crtOn 0.5s ease-out forwards',
        'scanline': 'scanlineMove 8s linear infinite',
      },
      keyframes: {
        flicker: {
          '0%, 100%': { opacity: '1' },
          '92%': { opacity: '1' },
          '93%': { opacity: '0.8' },
          '94%': { opacity: '1' },
          '96%': { opacity: '0.9' },
          '97%': { opacity: '1' },
        },
        cursorBlink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(0, 255, 65, 0.2)' },
          '50%': { boxShadow: '0 0 15px rgba(0, 255, 65, 0.5), 0 0 30px rgba(0, 255, 65, 0.2)' },
        },
        bootText: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        crtOn: {
          '0%': { transform: 'scaleY(0.01) scaleX(0.5)', opacity: '0.5', filter: 'brightness(10)' },
          '40%': { transform: 'scaleY(0.01) scaleX(1)', opacity: '0.7', filter: 'brightness(5)' },
          '60%': { transform: 'scaleY(1) scaleX(1)', opacity: '1', filter: 'brightness(2)' },
          '100%': { transform: 'scaleY(1) scaleX(1)', opacity: '1', filter: 'brightness(1)' },
        },
        scanlineMove: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
      },
    },
  },
  plugins: [],
};
