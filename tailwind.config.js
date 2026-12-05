/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#E96927',
          orangeHover: '#D35819',
          cream: '#FFF5EA',
          peach: '#FFE5CE',
          charcoal: '#292421',
          darkBg: '#12100E',
          darkCard: '#1C1815',
          darkBorder: '#2E2722',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 24px -6px rgba(41, 36, 33, 0.08), 0 2px 6px -1px rgba(41, 36, 33, 0.04)',
        cardHover: '0 18px 34px -8px rgba(233, 105, 39, 0.18), 0 6px 14px -2px rgba(41, 36, 33, 0.08)',
      },
    },
  },
  plugins: [],
};