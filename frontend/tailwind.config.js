/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        surface: {
          DEFAULT: '#f8fafc',
          dark: '#0f172a',
        },
      },
      boxShadow: {
        soft: '0 2px 15px -3px rgba(15, 23, 42, 0.08)',
        'soft-lg': '0 10px 40px -10px rgba(15, 23, 42, 0.12)',
      },
    },
  },
  plugins: [],
};
