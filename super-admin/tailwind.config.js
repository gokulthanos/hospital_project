/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Noto Sans Tamil', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        royal: {
          DEFAULT: '#1E40AF',
          dark: '#1E3A8A',
          light: '#DBEAFE',
        },
        navy: {
          DEFAULT: '#0F172A',
          dark: '#020617',
          light: '#1E293B',
        },
        tealbrand: {
          DEFAULT: '#0F766E',
          dark: '#115E59',
          light: '#CCFBF1',
        },
        canvas: '#F8FAFC',
        amberbrand: '#D97706',
      },
    },
  },
  plugins: [],
}
