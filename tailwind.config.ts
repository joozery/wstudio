import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#FAF7F2",
        cream: "#F3ECE1",
        sand: "#E6DACA",
        champagne: "#C5A059",
        goldDark: "#9E7B36",
        espresso: "#2C2623",
        taupe: "#6D635B",
        blush: "#C97B84",
        blushSoft: "#F8ECEE",
        sage: "#557A69",
        sageSoft: "#EAF2EE",
        mauve: "#8D6B94",
        mauveSoft: "#F2ECF4",
        slateBlue: "#567491",
        slateSoft: "#EBF1F6",
        terracotta: "#C2594B",
        terraSoft: "#FBECE9",
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-prompt)", "sans-serif"],
      },
    },
  },
};

export default config;
