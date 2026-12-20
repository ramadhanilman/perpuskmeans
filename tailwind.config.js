/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#0a1122',
          900: '#0f172a',
          800: '#1e3a8a',
          700: '#1d4ed8',
          50: '#eff6ff',
        },
        royal: '#2563eb',
        amberAccent: '#d97706',
        bgLight: '#f8fafc',
      },
    },
  },
  plugins: [],
}
