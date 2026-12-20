/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--c-bg)',
        card: 'var(--c-card)',
        ink: 'var(--c-ink)',
        line: 'var(--c-line)',
        mustard: '#FFD93D',
        coral: '#FF6B6B',
        teal: '#4ECDC4',
        grape: '#A78BFA',
        lime: '#B8F34A',
        pink: '#FF5D8F',
      },
      borderWidth: { 3: '3px' },
      boxShadow: {
        brutal: '4px 4px 0 var(--c-line)',
        'brutal-lg': '6px 6px 0 var(--c-line)',
        'brutal-sm': '1px 1px 0 var(--c-line)',
      },
      fontFamily: {
        hindi: ['"Bakbak One"', 'sans-serif'],
        grotesk: ['"Space Grotesk"', 'sans-serif'],
        mono: ['"Space Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
