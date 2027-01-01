import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

/** Tones that differ between pages; the values are CSS variables in globals.css. */
const tone = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#FAF7F2",
        cream: "#F3ECE1",
        sand: "#E6DACA",
        champagne: "#C5A059",
        /** Background of the logo. */
        brand: "#8E7F6E",
        goldDark: tone("gold-dark"),
        espresso: tone("espresso"),
        taupe: tone("taupe"),
        blush: tone("blush"),
        blushSoft: tone("blush-soft"),
        sage: tone("sage"),
        sageSoft: tone("sage-soft"),
        mauve: tone("mauve"),
        mauveSoft: tone("mauve-soft"),
        slateBlue: tone("slate"),
        slateSoft: tone("slate-soft"),
        terracotta: tone("terracotta"),
        terraSoft: tone("terracotta-soft"),
        amberTone: "#B8842E",
        amberSoft: "#FBF3E2",
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-prompt)", "sans-serif"],
      },
    },
  },
  plugins: [
    // @sm: … @xl: work like sm: … xl:, but measure the .studio-page beside the sidebar
    // instead of the whole window.
    plugin(({ addVariant }) => {
      for (const [name, width] of Object.entries({ sm: 640, md: 768, lg: 1024, xl: 1280 })) {
        addVariant(`@${name}`, `@container studio (min-width: ${width}px)`);
      }
    }),
  ],
};

export default config;
