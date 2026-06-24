/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          red: "#d84332",
          "red-dark": "#8f241c",
          bg: "#050505",
          surface: "#0d0d0d",
          card: "#121212",
          "card-light": "#1a1a1a",
          text: "#f5f1e8",
          muted: "#9f978e",
        }
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        bebas: ["Bebas Neue", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      }
    },
  },
  plugins: [],
}
