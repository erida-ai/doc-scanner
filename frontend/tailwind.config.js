/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          green:  "#0797b1",
          dark:   "#0e122a",
          panel:  "#0d1e3a",
          border: "#1a3050",
        },
      },
      animation: {
        "scan-line": "scanLine 1.6s ease-in-out forwards",
        "fade-in":   "fadeIn 0.4s ease-out forwards",
        "slide-up":  "slideUp 0.5s ease-out forwards",
      },
      keyframes: {
        scanLine: {
          "0%":   { top: "0%",   opacity: "1" },
          "90%":  { top: "100%", opacity: "1" },
          "100%": { top: "100%", opacity: "0" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to:   { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
