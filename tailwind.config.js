/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#17323D',
          50: '#E6ECEF',
          100: '#C2D0D7',
          200: '#9AB1BB',
          300: '#73929F',
          400: '#557A8A',
          500: '#3D6373',
          600: '#2D4F5C',
          700: '#1F3D49',
          800: '#17323D',
          900: '#0F2128',
        },
        peach: {
          DEFAULT: '#F4D9C1',
          50: '#FEF9F4',
          100: '#FBEEE0',
          200: '#F4D9C1',
          300: '#EBBF9D',
          400: '#E0A578',
          500: '#D38B53',
          600: '#B5713C',
          700: '#8B5630',
          800: '#623C24',
          900: '#3A2317',
        },
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 12px rgba(23, 50, 61, 0.06)',
        elevated: '0 8px 32px rgba(23, 50, 61, 0.10)',
      },
    },
  },
  plugins: [],
};
