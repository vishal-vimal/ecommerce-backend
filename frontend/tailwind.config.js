/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
    "./styles/**/*.css",
  ],
  theme: {
    extend: {
      container: {
        center: true,
        padding: "1rem",
        screens: {
          "2xl": "1280px",
        },
      },
      colors: {
        background: "#ffffff",
        secondary: "#fafafa",
        card: "#ffffff",
        border: "#e5e5e5",
        text: {
          primary: "#111111",
          secondary: "#666666",
        },
        accent: "#111111",
        accentHover: "#2a2a2a",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "sans-serif"],
        display: ["var(--font-inter)", "Inter", "sans-serif"],
      },
      boxShadow: {
        premium: "0 18px 50px rgba(17, 17, 17, 0.08)",
        soft: "0 8px 24px rgba(17, 17, 17, 0.06)",
      },
      backgroundImage: {
        sheen:
          "linear-gradient(180deg, rgba(255,255,255,0.85), rgba(250,250,250,0.95))",
      },
    },
  },
  plugins: [],
};
