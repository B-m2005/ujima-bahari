/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0B2B3A', soft: '#2F4F5F' },
        tide: { DEFAULT: '#167C8C', dark: '#0F5F6C', light: '#D7EDF0' },
        foam: '#EEF4F4',
        mist: '#D3E1E4',
        buoy: '#F2B705',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Source Sans 3"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
