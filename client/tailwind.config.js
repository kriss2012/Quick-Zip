/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#FFD600",
        accent: "#FF4D00",
        'blinkit-green': "#0C831F",
        'blinkit-bg': "#F7F7F7",
        'blinkit-border': "#EBEBEB",
        'blinkit-text': "#1A1A1A",
      },
      fontFamily: {
        heading: ['Clash Display', 'sans-serif'],
        body: ['Satoshi', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
