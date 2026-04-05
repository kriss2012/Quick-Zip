/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#FFD600", // Electric Yellow
        charcoal: "#1A1A1A", // Deep Charcoal
        accent: "#FF4B4B", // Hot Coral
      },
      fontFamily: {
        heading: ["Clash Display", "sans-serif"],
        body: ["Satoshi", "sans-serif"],
      },
      backgroundImage: {
        'gradient-premium': 'linear-gradient(135deg, #1A1A1A 0%, #2A2A2A 100%)',
      }
    },
  },
  plugins: [],
}
