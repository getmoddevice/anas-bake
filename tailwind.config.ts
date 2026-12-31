import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./context/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: "#FFFDF9",
          warm: "#FFF6EA",
          deep: "#F7EBDA",
        },
        cocoa: {
          DEFAULT: "#3E2723",
          light: "#5D4037",
          muted: "#795548",
          dark: "#271714",
        },
        rosebrand: {
          DEFAULT: "rgb(var(--brand-accent) / <alpha-value>)",
          hover: "rgb(var(--brand-accent-hover) / <alpha-value>)",
          soft: "rgb(var(--brand-accent-soft) / <alpha-value>)",
        },
        goldbrand: {
          DEFAULT: "#D97706",
          light: "#FEF3C7",
          dark: "#B45309",
        },
      },
      fontFamily: {
        sans: [
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "'Noto Sans Bengali'",
          "'Hind Siliguri'",
          "'Segoe UI'",
          "Roboto",
          "sans-serif",
        ],
        display: [
          "Georgia",
          "'Noto Serif Bengali'",
          "'Times New Roman'",
          "serif",
        ],
      },
      boxShadow: {
        bakery: "0 10px 30px -12px rgba(62, 39, 35, 0.14)",
        "bakery-lg": "0 20px 45px -18px rgba(62, 39, 35, 0.22)",
      },
    },
  },
  plugins: [],
};

export default config;
