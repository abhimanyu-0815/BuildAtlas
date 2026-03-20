/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0a0e27',
        secondary: '#111636',
        tertiary: '#1a1f3a',
      },
    },
  },
  plugins: [],
}
