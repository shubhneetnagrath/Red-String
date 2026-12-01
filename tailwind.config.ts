import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        crimson: {
          DEFAULT: "#B51F3A",
          deep: "#8E1730",
        },
        burgundy: {
          DEFAULT: "#74152D",
          dark: "#4E0E1E",
        },
        blush: {
          DEFAULT: "#F5D8E0",
          soft: "#FBEAEF",
        },
        cream: "#FAF7F6",
        paper: "#FFFDFC",
        ink: "#190C12",
      },
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        thread: "0 18px 50px -22px rgba(116, 21, 45, 0.35)",
        glass: "0 8px 32px -12px rgba(25, 12, 18, 0.18)",
        glow: "0 0 0 1px rgba(181, 31, 58, 0.18), 0 14px 40px -18px rgba(181, 31, 58, 0.4)",
      },
      backgroundImage: {
        "thread-gradient":
          "radial-gradient(1200px 600px at 20% -10%, rgba(245, 216, 224, 0.55), transparent), radial-gradient(900px 500px at 100% 0%, rgba(181, 31, 58, 0.12), transparent)",
      },
      keyframes: {
        "thread-draw": {
          "0%": { strokeDashoffset: "1000" },
          "100%": { strokeDashoffset: "0" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
        shimmer: "shimmer 1.6s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
