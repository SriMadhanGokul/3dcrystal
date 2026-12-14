import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        burgundy: {
          DEFAULT: "#3A322E",
          deep: "#2E2724",
          rich: "#4A403A",
        },
        charcoal: {
          DEFAULT: "#5E524B",
          soft: "#685B53",
        },
        gold: {
          DEFAULT: "#E3DBD3",
          light: "#F1ECE7",
          muted: "#8C7D72",
        },
        crystal: {
          DEFAULT: "#F8F5F2",
        },
        ivory: {
          DEFAULT: "#E4DDD6",
        },
        stonegrey: {
          DEFAULT: "#C9BFB7",
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        editorial: "0.22em",
        luxury: "0.14em",
      },
      transitionTimingFunction: {
        luxury: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
