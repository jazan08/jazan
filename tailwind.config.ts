import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/config/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/design-system/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        arabic: ["var(--font-ibm-arabic)", "sans-serif"],
        arabicDisplay: ["var(--font-readex)", "var(--font-ibm-arabic)", "sans-serif"],
        arabicSerif: ["var(--font-amiri)", "serif"],
        displaySerif: ["var(--font-cormorant)", "var(--font-amiri)", "serif"],
        displaySans: ["var(--font-syne)", "var(--font-readex)", "sans-serif"],
        mono: ["var(--font-space-mono)", "monospace"],
      },
      colors: {
        jazan: {
          obsidian: "#070B0A",
          forest: "#0F241B",
          terrace: "#2D5A3D",
          coffee: "#5C3A21",
          jasmine: "#FAF6EE",
          ochre: "#C89552",
          sand: "#E7D5B8",
          sea: "#0B3B49",
          turquoise: "#12A4B5",
          coral: "#E06D53",
        },
      },
      animation: {
        "float-slow": "floatSlow 7s ease-in-out infinite",
        "float-med": "floatMed 5s ease-in-out infinite",
        "pulse-soft": "pulseSoft 4s ease-in-out infinite",
        "drift": "drift 14s linear infinite",
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-14px)" },
        },
        floatMed: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-9px) rotate(2deg)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.45" },
          "50%": { opacity: "0.9" },
        },
        drift: {
          "0%": { transform: "translateX(-4%)" },
          "50%": { transform: "translateX(4%)" },
          "100%": { transform: "translateX(-4%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
