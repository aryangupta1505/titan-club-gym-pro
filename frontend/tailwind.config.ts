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
        obsidian: "#0A0B0E",
        carbon: "#13161F",
        graphite: "#1D2230",
        gold: "#EAB308",
        goldHover: "#CA8A04",
        crisp: "#F8FAFC",
        ash: "#94A3B8",
      },
    },
  },
  plugins: [],
};

export default config;
