/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          main: '#0A3D2E',
          light: '#145240',
          dark: '#00291E',
        },
        secondary: {
          main: '#D4AF37',
          light: '#E6C55A',
          dark: '#B39020',
        },
        background: {
          light: '#FAF9F6',
          dark: '#1C1C1E',
        },
        paper: {
          light: '#FFFFFF',
          dark: '#2C2C2E',
        }
      },
    },
  },
  plugins: [],
}
