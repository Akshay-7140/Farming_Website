/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'] },
      colors: {
        paper: '#F5F6FA',
        ink: { DEFAULT: '#171B34', soft: '#4B5273', mute: '#8087A5' },
        brand: {
          50: '#EEF0FF', 100: '#E0E4FF', 200: '#C3C9FF', 300: '#9BA4FF', 400: '#7479F7',
          500: '#5B57EA', 600: '#4B3FD8', 700: '#3F34B8', 800: '#342C93', 900: '#2D2A75',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(23,27,52,.04), 0 4px 16px -6px rgba(23,27,52,.08)',
        pop: '0 20px 50px -12px rgba(23,27,52,.28)',
      },
    },
  },
  plugins: [],
}
